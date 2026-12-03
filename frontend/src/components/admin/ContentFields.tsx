import { useId, useState } from 'react'
import { type FieldSchema, blockKeys, blockName, blockPage } from '@/lib/cms'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { MediaLibrary } from './MediaLibrary'
import { imageFocus, withImageFocus } from '@/lib/media'

export function ContentFields({
  schema,
  value,
  onChange,
  disabled = false,
}: {
  schema: FieldSchema
  value: unknown
  onChange: (value: unknown) => void
  disabled?: boolean
}) {
  const id = useId(),
    [picker, setPicker] = useState(false),
    [focusOpen, setFocusOpen] = useState(false)
  if (value === undefined)
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => onChange(structuredClone(schema.initial))}
      >
        Add {schema.label}
      </Button>
    )
  if (schema.kind === 'object') {
    const object = value as Record<string, unknown>
    return (
      <div className="space-y-4">
        {Object.entries(schema.fields!).map(([key, child]) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>{child.label}</Label>
              {child.optional && object[key] !== undefined && (
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    const next = { ...object }
                    delete next[key]
                    onChange(next)
                  }}
                >
                  Remove
                </Button>
              )}
            </div>
            <ContentFields
              schema={child}
              value={object[key]}
              disabled={disabled}
              onChange={(next) => onChange({ ...object, [key]: next })}
            />
          </div>
        ))}
      </div>
    )
  }
  if (schema.kind === 'list') {
    const list = value as unknown[]
    return (
      <div className="space-y-3">
        {list.map((item, index) => (
          <div key={index} className="space-y-3 rounded-lg border bg-soft/30 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold">
                {schema.item?.label ?? 'Item'} {index + 1}
              </span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Move item ${index + 1} up`}
                  disabled={
                    disabled || index === 0 || (!!schema.allowedLast && index === list.length - 1)
                  }
                  onClick={() => {
                    const next = [...list]
                    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
                    onChange(next)
                  }}
                >
                  ↑
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Move item ${index + 1} down`}
                  disabled={
                    disabled ||
                    index === list.length - 1 ||
                    (!!schema.allowedLast && index === list.length - 2)
                  }
                  onClick={() => {
                    const next = [...list]
                    ;[next[index + 1], next[index]] = [next[index], next[index + 1]]
                    onChange(next)
                  }}
                >
                  ↓
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled || list.length <= (schema.min ?? 1)}
                  onClick={() => onChange(list.filter((_, i) => i !== index))}
                >
                  Remove
                </Button>
              </div>
            </div>
            <ContentFields
              schema={schema.item!}
              value={item}
              disabled={disabled || (!!schema.allowedLast && index === list.length - 1)}
              onChange={(next) => onChange(list.map((v, i) => (i === index ? next : v)))}
            />
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled || list.length >= (schema.max ?? 100)}
          onClick={() => onChange([...list, structuredClone(schema.item!.initial)])}
        >
          Add item
        </Button>
      </div>
    )
  }
  if (schema.kind === 'boolean')
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        {schema.label}
      </label>
    )
  const text = String(value ?? '')
  if (schema.choices)
    return (
      <select
        aria-label={schema.label}
        className="w-full rounded-md border bg-white p-2 text-sm"
        value={text}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        {schema.choices.map((choice) => (
          <option key={choice}>{choice}</option>
        ))}
      </select>
    )
  if (schema.kind === 'number')
    return (
      <Input
        aria-label={schema.label}
        type="number"
        step="any"
        min={0}
        disabled={disabled}
        value={text}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    )
  if (schema.kind === 'image') {
    const focus = imageFocus(text) ?? { x: 50, y: 50 }
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <Input
            aria-label={schema.label}
            value={text}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => setPicker(true)}
          >
            Choose media
          </Button>
        </div>
        <p className="text-xs text-sub">
          Use an existing asset basename, a site path, or an HTTPS URL. Edit the associated alt text
          in this group.
        </p>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled || !/^(?:\/|https?:\/\/)/.test(text)}
          onClick={() => setFocusOpen(!focusOpen)}
        >
          Crop focus (optional)
        </Button>
        {focusOpen && (
          <div className="space-y-2 rounded border p-3">
            <p className="text-xs text-sub">
              Choose which part stays visible in cropped photos/hero media. 0 = left/top, 100 =
              right/bottom. The original file is unchanged; uncropped logos are unaffected.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor={`${id}-focus-x`}>Horizontal focus (%)</Label>
                <Input
                  id={`${id}-focus-x`}
                  type="number"
                  min={0}
                  max={100}
                  value={focus.x}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange(withImageFocus(text, { ...focus, x: Number(e.target.value) }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`${id}-focus-y`}>Vertical focus (%)</Label>
                <Input
                  id={`${id}-focus-y`}
                  type="number"
                  min={0}
                  max={100}
                  value={focus.y}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange(withImageFocus(text, { ...focus, y: Number(e.target.value) }))
                  }
                />
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => onChange(withImageFocus(text, null))}
            >
              Reset to centre
            </Button>
          </div>
        )}
        {picker && (
          <Dialog open onOpenChange={setPicker}>
            <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-4xl">
              <DialogHeader>
                <DialogTitle>Choose media</DialogTitle>
                <DialogDescription>Select an image or upload a new one.</DialogDescription>
              </DialogHeader>
              <MediaLibrary
                onPick={(item) => {
                  onChange(item.url)
                  setPicker(false)
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>
    )
  }
  if (schema.kind === 'url')
    return (
      <div className="space-y-2">
        <Input
          aria-label={schema.label}
          value={text}
          disabled={disabled}
          list={id}
          onChange={(e) => onChange(e.target.value)}
        />
        <datalist id={id}>
          {[...new Set(blockKeys.map(blockPage))].map((url) => (
            <option key={url} value={url}>
              {blockName(blockKeys.find((key) => blockPage(key) === url)!)}
            </option>
          ))}
        </datalist>
        <p className="text-xs text-sub">
          Choose a page/section, or enter a safe URL, email (mailto:) or telephone (tel:) link.
        </p>
      </div>
    )
  return (
    <div className="space-y-1">
      {text.length > 100 || text.includes('\n') ? (
        <Textarea
          aria-label={schema.label}
          disabled={disabled}
          rows={4}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input
          aria-label={schema.label}
          disabled={disabled}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {/\{\d+\}/.test(text) && (
        <p className="text-xs text-sub">
          Keep numbered placeholders such as {'{0}'} intact; the site fills in live values.
        </p>
      )}
    </div>
  )
}
