import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { eq } from 'drizzle-orm'
import sharp from 'sharp'
import {
  blockKeys,
  contentDefaults,
  resolveBlock,
  safeUrl,
  validateBlock,
} from '../src/cms/catalog.js'
import { cmsBlocks, cmsRevisions, adminAuditEvents } from '../src/db/schema.js'
import { renderSiteHead } from '../src/cms/site.js'
import { imageFocus, imageFocusStyle, withImageFocus } from '../../frontend/src/lib/media.ts'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost/test'
process.env.ADMIN_EMAIL = ''
process.env.ADMIN_PASSWORD = ''
const { createApp } = await import('../src/app.js')
const { createAdminStore } = await import('../src/admin/store.js')
const { testDatabase } = await import('./database.js')

test('migration retains legacy values/flags/history without silently publishing inactive CMS edits', async () => {
  const client = new PGlite()
  try {
    const dir = new URL('../drizzle/', import.meta.url)
    for (const file of (await readdir(dir))
      .filter((file) => file.endsWith('.sql') && !file.startsWith('0005_'))
      .sort())
      await client.exec(await readFile(new URL(file, dir), 'utf8'))
    const edited = { ...contentDefaults['site.settings'], name: 'Legacy edit that never went live' }
    await client.query(
      'INSERT INTO cms_blocks (key,value,published,updated_by) VALUES ($1,$2,true,$3)',
      ['site.settings', JSON.stringify(edited), 'legacy@example.test'],
    )
    await client.query('INSERT INTO cms_revisions (key,value,updated_by) VALUES ($1,$2,$3)', [
      'site.settings',
      JSON.stringify({ old: true }),
      'legacy@example.test',
    ])
    await client.exec(await readFile(new URL('0005_content_publishing_media.sql', dir), 'utf8'))
    const rows = await client.query<{
      value: unknown
      published: boolean
      published_value: unknown
    }>('SELECT value,published,published_value FROM cms_blocks WHERE key=$1', ['site.settings'])
    assert.deepEqual(rows.rows[0]!.value, edited)
    assert.equal(rows.rows[0]!.published, true)
    assert.equal(rows.rows[0]!.published_value, null)
    assert.deepEqual(
      resolveBlock('site.settings', rows.rows[0]!.published_value),
      contentDefaults['site.settings'],
    )
    const history = await client.query('SELECT value FROM cms_revisions WHERE key=$1', [
      'site.settings',
    ])
    assert.deepEqual(history.rows[0]!.value, { old: true })
  } finally {
    await client.close()
  }
})

test('every registered default validates; missing and invalid content safely falls back', () => {
  for (const key of blockKeys) {
    assert.equal(validateBlock(key, contentDefaults[key]).success, true, key)
    assert.deepEqual(resolveBlock(key, undefined), contentDefaults[key], key)
    assert.deepEqual(resolveBlock(key, { broken: true }), contentDefaults[key], key)
  }
  assert.equal(validateBlock('unknown.block', {}).success, false)
  assert.equal(validateBlock('hero.slides', []).success, false)
  const slides = structuredClone(contentDefaults['hero.slides'])
  slides[0]!.heading = ['only one line']
  assert.equal(validateBlock('hero.slides', slides).success, false)
  const duplicate = structuredClone(contentDefaults['hero.slides'])
  duplicate[1]!.id = duplicate[0]!.id
  assert.equal(validateBlock('hero.slides', duplicate).success, false)
  assert.equal(
    validateBlock('site.settings', { ...contentDefaults['site.settings'], unexpected: 'field' })
      .success,
    false,
  )
})
test('URLs, nested media and numbered message placeholders are validated', () => {
  const focused = withImageFocus('/api/media/example/image.webp', { x: 25, y: 75 })
  assert.deepEqual(imageFocus(focused), { x: 25, y: 75 })
  assert.deepEqual(imageFocusStyle(focused), { objectPosition: '25% 75%' })
  assert.equal(withImageFocus(focused, null), '/api/media/example/image.webp')
  assert.equal(safeUrl(focused, true), true)
  assert.equal(safeUrl('/image.webp?focusX=999&focusY=50', true), false)
  assert.equal(imageFocus('/image.webp?focusX=not-a-number&focusY=50'), null)
  const help = structuredClone(contentDefaults['site.panelDesignerText'])
  help.panelText.en.tour[0]![4] = 'invalid[selector'
  assert.equal(validateBlock('site.panelDesignerText', help).success, false)
  for (const url of [
    'javascript:alert(1)',
    'data:text/html,x',
    'vbscript:x',
    '//evil.test',
    '/\\evil.test',
    ' https://example.test',
    'https://user:password@example.test',
  ])
    assert.equal(safeUrl(url), false, url)
  for (const url of [
    '/contact',
    '/#businesses',
    'https://example.test/file.jpg',
    'mailto:hello@example.test',
    'tel:+917024166025',
  ])
    assert.equal(safeUrl(url), true, url)
  const nav = structuredClone(contentDefaults['navigation.megaMenus'])
  nav[0]!.links[0]!.href = 'javascript:alert(1)'
  assert.equal(validateBlock('navigation.megaMenus', nav).success, false)
  const hero = structuredClone(contentDefaults['hero.slides'])
  hero[0]!.video.poster = 'data:image/svg+xml,<svg onload="alert(1)"/>'
  assert.equal(validateBlock('hero.slides', hero).success, false)
  const template = structuredClone(contentDefaults['home.contact'])
  template.template_Your_enquiry_has_been_saved = 'Saved without reference'
  assert.equal(validateBlock('home.contact', template).success, false)
})
test('server-rendered SEO and bootstrap use published content and escape HTML/script boundaries', () => {
  const title = 'Edited title </title><script>alert(1)</script>'
  const blocks = {
    'seo.contact': { ...contentDefaults['seo.contact'], title, ogTitle: 'Contact us' },
    'site.settings': contentDefaults['site.settings'],
  }
  const shell =
    '<html lang="en"><head><title>Old title</title><meta name="description" content="old" /><link rel="canonical" href="old" /><script type="module" src="/assets/index-hash.js"></script></head><body><div id="root"></div></body></html>'
  const html = renderSiteHead(shell, '/contact', blocks)
  assert.match(html, /<title>Edited title &lt;\/title&gt;&lt;script&gt;/)
  assert.match(html, /property="og:title" content="Contact us"/)
  assert.match(html, /href="https:\/\/solvixgroup.in\/contact"/)
  assert.match(html, /src="\/api\/site-assets\/index-hash.js"/)
  assert.equal(html.includes('</title><script>alert(1)</script>'), false)
  assert.equal((html.match(/name="description"/g) ?? []).length, 1)
  assert.match(html, /\\u003c\/script>/)
})

test('CMS API: draft/live isolation, cache revalidation, role checks, soft delete, restore, media and audit', async (t) => {
  const { db, client } = await testDatabase()
  const store = createAdminStore(db as unknown as Parameters<typeof createAdminStore>[0])
  const server = createApp(undefined, store).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  let cookie = '',
    csrf = ''
  const request = (
    url: string,
    method = 'GET',
    body?: unknown,
    headers: Record<string, string> = {},
  ) =>
    fetch(base + url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        'X-CSRF-Token': csrf,
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
  const login = async (email = 'admin@example.test') => {
    const response = await request('/api/admin/login', 'POST', {
      email,
      password: 'Test-only-password-123!',
    })
    cookie = response.headers.get('set-cookie')!.split(';')[0]!
    csrf = (await response.json()).csrfToken
  }
  const current = async () =>
    (
      (await (await request('/api/admin/content')).json()).items as {
        key: string
        updatedAt: string
        value: unknown
        publishedValue: unknown
        deletedAt: string | null
      }[]
    ).find((b) => b.key === 'site.settings')!
  const live = async () => (await (await request('/api/cms')).json()).blocks
  try {
    await t.test(
      'public responses never include drafts, unknown blocks, metadata or invalid live data',
      async () => {
        await db.insert(cmsBlocks).values([
          { key: 'site.settings', value: contentDefaults['site.settings'], published: false },
          {
            key: 'private.unregistered',
            value: { secret: 'never expose' },
            published: true,
            publishedValue: { secret: 'never expose' },
          },
          {
            key: 'hero.slides',
            value: { broken: true },
            published: true,
            publishedValue: { broken: true },
          },
        ])
        assert.deepEqual(await live(), {})
        const response = await request('/api/cms')
        assert.match(response.headers.get('cache-control')!, /must-revalidate/)
        assert.equal(
          (
            await request('/api/cms', 'GET', undefined, {
              'If-None-Match': response.headers.get('etag')!,
            })
          ).status,
          304,
        )
        assert.equal(
          (await request('/api/admin/content/site.settings/publish', 'POST', {})).status,
          401,
        )
        await login()
      },
    )
    await t.test(
      'publish is live; later draft saves leave the prior publication untouched',
      async () => {
        let block = await current()
        assert.equal(
          (
            await request('/api/admin/content/site.settings/publish', 'POST', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          200,
        )
        assert.deepEqual((await live())['site.settings'], contentDefaults['site.settings'])
        const etag = (await request('/api/cms')).headers.get('etag')!
        block = await current()
        const draft = { ...contentDefaults['site.settings'], name: 'Draft private name' }
        assert.equal(
          (
            await request('/api/admin/content/site.settings', 'PUT', {
              value: draft,
              published: false,
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          200,
        )
        assert.equal((await live())['site.settings'].name, 'Solvix Group')
        assert.equal((await request('/api/cms')).headers.get('etag'), etag)
        assert.equal(
          (
            await request('/api/admin/content/site.settings/publish', 'POST', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          409,
        )
        block = await current()
        assert.equal(
          (
            await request('/api/admin/content/site.settings/publish', 'POST', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          200,
        )
        assert.equal((await live())['site.settings'].name, 'Draft private name')
        assert.notEqual((await request('/api/cms')).headers.get('etag'), etag)
        assert.equal(
          (
            await request('/api/admin/content/site.settings', 'PUT', {
              value: { name: 'bad' },
              published: false,
              expectedUpdatedAt: (await current()).updatedAt,
            })
          ).status,
          400,
        )
        assert.equal(
          (
            await request('/api/admin/content/private.unregistered/publish', 'POST', {
              expectedUpdatedAt: (await current()).updatedAt,
            })
          ).status,
          400,
        )
      },
    )
    await t.test(
      'confirmed deletion is soft, uses optimistic locking, and restores as a draft',
      async () => {
        let block = await current()
        assert.equal(
          (
            await request('/api/admin/content/site.settings', 'DELETE', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          400,
        )
        assert.equal(
          (
            await request('/api/admin/content/site.settings', 'DELETE', {
              expectedUpdatedAt: block.updatedAt,
              confirm: true,
            })
          ).status,
          200,
        )
        assert.equal((await live())['site.settings'], undefined)
        block = await current()
        assert.ok(block.deletedAt)
        assert.equal(
          (
            await request('/api/admin/content/site.settings/publish', 'POST', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          409,
        )
        assert.equal(
          (
            await request('/api/admin/content/site.settings/restore', 'POST', {
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          200,
        )
        assert.equal((await current()).deletedAt, null)
        assert.equal((await live())['site.settings'], undefined)
        const versions = await db
          .select()
          .from(cmsRevisions)
          .where(eq(cmsRevisions.key, 'site.settings'))
        assert.ok(versions.length >= 3)
        const original = versions.find(
          (v) => (v.value as { name: string }).name === 'Solvix Group',
        )!
        block = await current()
        assert.equal(
          (
            await request('/api/admin/content/site.settings/restore', 'POST', {
              expectedUpdatedAt: block.updatedAt,
              revisionId: original.id,
            })
          ).status,
          200,
        )
        assert.equal(((await current()).value as { name: string }).name, 'Solvix Group')
        assert.equal((await live())['site.settings'], undefined)
        const events = await db.select().from(adminAuditEvents)
        for (const action of [
          'content.saved',
          'content.publish',
          'content.delete',
          'content.restore',
        ])
          assert.ok(
            events.some((e) => e.action === action && e.actor === 'admin@example.test'),
            action,
          )
      },
    )
    await t.test(
      'image uploads validate bytes, optimize variants, track usage and retain deleted URLs for restores',
      async () => {
        assert.equal(
          (
            await request('/api/admin/media', 'POST', {
              name: 'bad.svg',
              alt: '',
              mime: 'image/svg+xml',
              data: Buffer.from('<svg/>').toString('base64'),
            })
          ).status,
          400,
        )
        assert.equal(
          (
            await request('/api/admin/media', 'POST', {
              name: 'fake.png',
              alt: '',
              mime: 'image/png',
              data: Buffer.from('not an image').toString('base64'),
            })
          ).status,
          400,
        )
        const png = await sharp({
          create: { width: 16, height: 12, channels: 3, background: '#1265cc' },
        })
          .png()
          .toBuffer()
        const input = {
          name: 'Test image',
          alt: 'Test blue image',
          mime: 'image/png',
          data: png.toString('base64'),
        }
        assert.equal((await request('/api/admin/media', 'POST', input)).status, 200)
        const item = (await (await request('/api/admin/media')).json()).items.find(
          (i: { bundled?: boolean }) => !i.bundled,
        )
        const image = await request(item.url)
        assert.equal(image.headers.get('content-type'), 'image/webp')
        assert.equal((await request(`/api/media/${item.id}/original`)).status, 404)
        assert.equal(
          (await sharp(Buffer.from(await image.arrayBuffer())).metadata()).format,
          'webp',
        )
        const block = await current()
        assert.equal(
          (
            await request('/api/admin/content/site.settings', 'PUT', {
              value: { ...(block.value as object), favicon: item.url },
              published: false,
              expectedUpdatedAt: block.updatedAt,
            })
          ).status,
          200,
        )
        assert.equal(
          (
            await request(`/api/admin/media/${item.id}`, 'DELETE', {
              confirm: true,
              expectedDigest: item.digest,
            })
          ).status,
          409,
        )
        assert.equal(
          (
            await request(`/api/admin/media/${item.id}`, 'PUT', {
              ...input,
              expectedDigest: '0'.repeat(64),
            })
          ).status,
          409,
        )
        assert.equal(
          (
            await request(`/api/admin/media/${item.id}`, 'DELETE', {
              confirm: true,
              expectedDigest: item.digest,
              allowInUse: true,
            })
          ).status,
          200,
        )
        assert.equal((await request(item.url)).status, 200)
        assert.equal(
          (await (await request('/api/admin/media')).json()).items.some(
            (i: { id: string }) => i.id === item.id,
          ),
          false,
        )
      },
    )
    await t.test(
      'editors cannot save, publish, restore, delete or upload, and CSRF still applies',
      async () => {
        await login('editor@example.test')
        const block = await current()
        const body = { value: block.value, published: false, expectedUpdatedAt: block.updatedAt }
        for (const [url, method, data] of [
          ['/api/admin/content/site.settings', 'PUT', body],
          [
            '/api/admin/content/site.settings/publish',
            'POST',
            { expectedUpdatedAt: block.updatedAt },
          ],
          [
            '/api/admin/content/site.settings/restore',
            'POST',
            { expectedUpdatedAt: block.updatedAt },
          ],
          [
            '/api/admin/content/site.settings',
            'DELETE',
            { expectedUpdatedAt: block.updatedAt, confirm: true },
          ],
          ['/api/admin/media', 'POST', {}],
        ] as const)
          assert.equal((await request(url, method, data)).status, 403, url)
        await login()
        assert.equal(
          (await request('/api/admin/content/site.settings', 'PUT', body, { 'X-CSRF-Token': '' }))
            .status,
          403,
        )
      },
    )
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())))
    await client.close()
  }
})
