import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { adminApi, type MediaItem } from '@/lib/admin-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ErrorState, LoadingRows } from './shared'

export function MediaLibrary({
  onPick,
  canEdit = true,
}: {
  onPick?: (item: MediaItem) => void
  canEdit?: boolean
}) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['admin', 'media'], queryFn: adminApi.media })
  const [search, setSearch] = useState('')
  const [upload, setUpload] = useState<{ file: File; replace?: MediaItem } | null>(null)
  const [name, setName] = useState(''),
    [alt, setAlt] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<MediaItem | undefined>(undefined)
  const save = useMutation({
    mutationFn: async () => {
      if (!upload) return
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error('Could not read image.'))
        reader.onload = () => resolve(String(reader.result).split(',')[1]!)
        reader.readAsDataURL(upload.file)
      })
      await adminApi.uploadMedia(
        {
          name,
          alt,
          mime: upload.file.type,
          data,
          ...(upload.replace ? { expectedDigest: upload.replace.digest } : {}),
        },
        upload.replace?.id,
      )
    },
    onSuccess: async () => {
      setUpload(null)
      await client.invalidateQueries({ queryKey: ['admin', 'media'] })
      toast.success('Image saved')
    },
    onError: (e) => toast.error(e.message),
  })
  const remove = useMutation({
    mutationFn: async (item: MediaItem) => {
      const usage = item.references.length ? ` Used by: ${item.references.join(', ')}.` : ''
      if (
        !window.confirm(
          `Delete “${item.name}” from the media library?${usage} Existing image URLs and historical versions remain available to prevent broken pages.`,
        )
      )
        return
      await adminApi.deleteMedia(item, item.references.length > 0)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['admin', 'media'] }),
    onError: (e) => toast.error(e.message),
  })
  const items =
    query.data?.items.filter(
      (i) =>
        (!onPick || i.mime.startsWith('image/')) &&
        `${i.name} ${i.alt} ${i.url}`.toLowerCase().includes(search.toLowerCase()),
    ) ?? []
  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Input
          aria-label="Search media"
          placeholder="Search images and assets…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {canEdit && (
          <Button
            type="button"
            onClick={() => {
              replaceRef.current = undefined
              fileRef.current?.click()
            }}
          >
            Upload image
          </Button>
        )}
      </div>
      <p className="text-xs text-sub">
        JPEG, PNG, WebP or AVIF · up to 8 MB / 40 megapixels. Optimized display and thumbnail
        variants are generated automatically. Bundled assets stay read-only; upload a replacement
        and choose it in a content field.
      </p>
      <input
        ref={fileRef}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          if (
            file.size > 8 * 1024 * 1024 ||
            !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)
          ) {
            toast.error('Choose a supported image up to 8 MB.')
            return
          }
          setName(replaceRef.current?.name ?? file.name)
          setAlt(replaceRef.current?.alt ?? '')
          setUpload({ file, replace: replaceRef.current })
        }}
      />
      {query.isPending ? (
        <LoadingRows />
      ) : query.isError ? (
        <ErrorState error={query.error} retry={() => void query.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="space-y-2 overflow-hidden rounded-lg border bg-white p-3"
            >
              {item.mime.startsWith('image/') ? (
                <img
                  src={item.thumbnail}
                  alt={item.alt}
                  loading="lazy"
                  className="h-28 w-full rounded object-contain"
                />
              ) : (
                <div className="grid h-28 place-items-center bg-soft text-xs">Media / document</div>
              )}
              <p className="truncate text-sm font-medium" title={item.name}>
                {item.name}
              </p>
              <p className="text-xs text-sub">
                {Math.ceil(item.bytes / 1024)} KB{' '}
                {item.bundled ? '· Bundled' : `· ${item.width} × ${item.height}`}
              </p>
              {item.alt && <p className="text-xs text-sub">{item.alt}</p>}
              {!!item.references.length && (
                <p className="text-xs text-amber-800" title={item.references.join(', ')}>
                  Used in {item.references.length} blocks / histories
                </p>
              )}
              <div className="flex flex-wrap gap-1">
                {onPick && (
                  <Button size="sm" type="button" onClick={() => onPick(item)}>
                    Choose
                  </Button>
                )}
                <Button size="sm" variant="outline" type="button" asChild>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    View
                  </a>
                </Button>
                {canEdit && !item.bundled && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            'Replacing this image changes all live pages and historical versions using its URL. Continue?',
                          )
                        ) {
                          replaceRef.current = item
                          fileRef.current?.click()
                        }
                      }}
                    >
                      Replace
                    </Button>
                    <Button
                      size="sm"
                      type="button"
                      variant="outline"
                      disabled={remove.isPending}
                      onClick={() => remove.mutate(item)}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
          {!items.length && (
            <p className="col-span-full p-6 text-sm text-sub">
              No matching media. Upload an image to get started.
            </p>
          )}
        </div>
      )}
      {upload && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !save.isPending) setUpload(null)
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{upload.replace ? 'Replace image' : 'Upload image'}</DialogTitle>
              <DialogDescription>
                {upload.file.name} · {Math.ceil(upload.file.size / 1024)} KB. Add a descriptive name
                and alternative text.
              </DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault()
                save.mutate()
              }}
            >
              <Label htmlFor="media-name">Name</Label>
              <Input
                id="media-name"
                required
                maxLength={200}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Label htmlFor="media-alt">Alternative text</Label>
              <Input
                id="media-alt"
                maxLength={500}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Describe the image, or leave blank if decorative"
              />
              <p className="text-xs text-sub">
                Choosing an image does not replace its page-specific alt text. Review the adjacent
                alt field in the content form.
              </p>
              <Button disabled={save.isPending}>
                {save.isPending ? 'Processing…' : 'Save image'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
