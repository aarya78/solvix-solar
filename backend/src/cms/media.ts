import { createHash } from 'node:crypto'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { Router } from 'express'
import sharp from 'sharp'
import { z } from 'zod'
import { db as productionDb } from '../db/index.js'
import { adminAuditEvents, cmsBlocks, cmsMedia, cmsRevisions } from '../db/schema.js'
import { bundledMedia } from './bundled-media.js'

const mediaInput = z
  .object({
    name: z.string().trim().min(1).max(200),
    alt: z.string().max(500),
    mime: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
    data: z
      .string()
      .min(4)
      .max(11_184_812)
      .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
    expectedDigest: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .strict()
const metadata = {
  id: cmsMedia.id,
  name: cmsMedia.name,
  alt: cmsMedia.alt,
  mime: cmsMedia.mime,
  width: cmsMedia.width,
  height: cmsMedia.height,
  bytes: cmsMedia.bytes,
  digest: cmsMedia.digest,
  updatedAt: cmsMedia.updatedAt,
  updatedBy: cmsMedia.updatedBy,
}
export function createMediaStore(db: typeof productionDb = productionDb) {
  async function references(id: string) {
    const marker = `/api/media/${id}/`
    const [blocks, revisions] = await Promise.all([
      db
        .select({ key: cmsBlocks.key, draft: cmsBlocks.value, live: cmsBlocks.publishedValue })
        .from(cmsBlocks),
      db.select({ key: cmsRevisions.key, value: cmsRevisions.value }).from(cmsRevisions),
    ])
    return [
      ...new Set([
        ...blocks
          .filter(
            (b) =>
              JSON.stringify(b.draft).includes(marker) || JSON.stringify(b.live)?.includes(marker),
          )
          .map((b) => b.key),
        ...revisions
          .filter((r) => JSON.stringify(r.value).includes(marker))
          .map((r) => `${r.key} (history)`),
      ]),
    ]
  }
  return {
    references,
    async list() {
      const rows = await db
        .select(metadata)
        .from(cmsMedia)
        .where(isNull(cmsMedia.deletedAt))
        .orderBy(desc(cmsMedia.updatedAt))
      return Promise.all(
        rows.map(async (row) => ({
          ...row,
          url: `/api/media/${row.id}/image.webp`,
          thumbnail: `/api/media/${row.id}/thumbnail.webp`,
          references: await references(row.id),
        })),
      )
    },
    async read(id: string, variant: 'image' | 'thumbnail') {
      const [row] = await db
        .select({ data: cmsMedia[variant], digest: cmsMedia.digest, mime: cmsMedia.mime })
        .from(cmsMedia)
        .where(eq(cmsMedia.id, id))
      return row
    },
    async save(id: string | null, raw: z.infer<typeof mediaInput>, actor: string) {
      const original = Buffer.from(raw.data, 'base64')
      if (original.length > 8 * 1024 * 1024) throw new Error('Images must be 8 MB or smaller.')
      const source = sharp(original, {
        limitInputPixels: 40_000_000,
        animated: false,
        failOn: 'warning',
      })
      const info = await source.metadata()
      const expected = {
        'image/jpeg': 'jpeg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/avif': 'heif',
      }[raw.mime]
      if (info.format !== expected || (info.pages ?? 1) > 1 || !info.width || !info.height)
        throw new Error('File contents do not match a supported, non-animated image.')
      const [image, thumbnail] = await Promise.all([
        source
          .clone()
          .rotate()
          .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 85 })
          .toBuffer(),
        source
          .clone()
          .rotate()
          .resize({ width: 320, height: 240, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 75 })
          .toBuffer(),
      ])
      const digest = createHash('sha256')
        .update(original)
        .update(JSON.stringify({ name: raw.name, alt: raw.alt }))
        .digest('hex')
      return db.transaction(async (tx) => {
        const data = {
          name: raw.name,
          alt: raw.alt,
          mime: raw.mime,
          width: info.width!,
          height: info.height!,
          bytes: original.length,
          original,
          image,
          thumbnail,
          digest,
          updatedBy: actor,
          updatedAt: new Date(),
        }
        const rows = id
          ? await tx
              .update(cmsMedia)
              .set(data)
              .where(
                and(
                  eq(cmsMedia.id, id),
                  eq(cmsMedia.digest, raw.expectedDigest ?? ''),
                  isNull(cmsMedia.deletedAt),
                ),
              )
              .returning({ id: cmsMedia.id })
          : await tx.insert(cmsMedia).values(data).returning({ id: cmsMedia.id })
        if (!rows[0]) return false
        await tx
          .insert(adminAuditEvents)
          .values({
            actor,
            action: id ? 'media.replaced' : 'media.uploaded',
            entity: rows[0].id,
            data: { name: raw.name },
          })
        return true
      })
    },
    async remove(id: string, digest: string, actor: string) {
      return db.transaction(async (tx) => {
        const rows = await tx
          .update(cmsMedia)
          .set({ deletedAt: new Date() })
          .where(and(eq(cmsMedia.id, id), eq(cmsMedia.digest, digest), isNull(cmsMedia.deletedAt)))
          .returning({ id: cmsMedia.id })
        if (!rows[0]) return false
        // Keep bytes recoverable: JSON references can race with deletion and old revisions must still render.
        await tx
          .insert(adminAuditEvents)
          .values({ actor, action: 'media.deleted', entity: id, data: {} })
        return true
      })
    },
  }
}
export type MediaStore = ReturnType<typeof createMediaStore>
export function createAdminMediaRouter(store: MediaStore) {
  const router = Router()
  router.get('/', async (_req, res) => {
    res.json({ items: [...(await store.list()), ...bundledMedia] })
  })
  router.get('/:id/usage', async (req, res) => {
    if (!z.uuid().safeParse(req.params.id).success) {
      res.status(400).json({ error: 'Invalid media ID.' })
      return
    }
    res.json({ references: await store.references(String(req.params.id)) })
  })
  router.use((_req, res, next) => {
    if (res.locals.session.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can change media.' })
      return
    }
    next()
  })
  const save = async (req: import('express').Request, res: import('express').Response) => {
    const body = mediaInput.safeParse(req.body)
    const id = req.params.id ? z.uuid().safeParse(req.params.id) : null
    if (!body.success || (id && !id.success)) {
      res
        .status(400)
        .json({
          error:
            'Enter a name, alt text and a supported image (JPEG, PNG, WebP or AVIF), up to 8 MB.',
        })
      return
    }
    try {
      const ok = await store.save(
        id?.success ? id.data : null,
        body.data,
        res.locals.session.user.email,
      )
      res
        .status(ok ? 200 : 409)
        .json(ok ? { ok: true } : { error: 'Image changed. Refresh before replacing.' })
    } catch {
      res
        .status(400)
        .json({
          error:
            'Image could not be decoded. Use a non-animated JPEG, PNG, WebP or AVIF up to 8 MB and 40 megapixels.',
        })
    }
  }
  router.post('/', save)
  router.put('/:id', save)
  router.delete('/:id', async (req, res) => {
    const body = z
      .object({
        confirm: z.literal(true),
        expectedDigest: z.string().regex(/^[a-f0-9]{64}$/),
        allowInUse: z.boolean().default(false),
      })
      .strict()
      .safeParse(req.body)
    const id = z.uuid().safeParse(req.params.id)
    if (!body.success || !id.success) {
      res.status(400).json({ error: 'Confirm media deletion.' })
      return
    }
    const references = await store.references(id.data)
    if (references.length && !body.data.allowInUse) {
      res
        .status(409)
        .json({
          error: `This image is used by ${references.join(', ')}. Confirm hiding it from the library; existing URLs will remain available.`,
        })
      return
    }
    const ok = await store.remove(id.data, body.data.expectedDigest, res.locals.session.user.email)
    res
      .status(ok ? 200 : 409)
      .json(ok ? { ok: true } : { error: 'Image changed or is already deleted.' })
  })
  return router
}
export function createPublicMediaRouter(store: MediaStore) {
  const router = Router()
  router.get('/:id/:file', async (req, res) => {
    const id = z.uuid().safeParse(req.params.id)
    const variant = ({ 'image.webp': 'image', 'thumbnail.webp': 'thumbnail' } as const)[
      String(req.params.file) as 'image.webp' | 'thumbnail.webp'
    ]
    if (!id.success || !variant) {
      res.status(404).end()
      return
    }
    const row = await store.read(id.data, variant)
    if (!row) {
      res.status(404).end()
      return
    }
    res.set({
      'Cache-Control': 'public, max-age=0, must-revalidate',
      ETag: `"${row.digest}-${variant}"`,
      'X-Content-Type-Options': 'nosniff',
    })
    res.type('image/webp').send(row.data)
  })
  return router
}
