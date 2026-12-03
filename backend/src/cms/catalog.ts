import { z } from 'zod'
import { contentDefaults, type BlockKey, type ContentBlocks } from './defaults.js'
import {toolSchemas,toolContentDefaults} from '../tools/config.js'

export { contentDefaults, type BlockKey, type ContentBlocks }
export const blockKeys = Object.keys(contentDefaults) as BlockKey[]
export const isBlockKey = (key: string): key is BlockKey => Object.hasOwn(contentDefaults, key)
export const isPublicBlock = (key:string) => key !== 'panel.settings'
export function safeUrl(value: string, media = false, allowBase = media): boolean {
  if (!value) return true
  if (media && /[?&]focus[XY]=/.test(value)) {
    try {
      const url = new URL(value, 'https://media.invalid')
      if (
        !['focusX', 'focusY'].every((key) => {
          const value = url.searchParams.get(key)
          return (
            value !== null &&
            !!value.trim() &&
            Number.isFinite(Number(value)) &&
            Number(value) >= 0 &&
            Number(value) <= 100
          )
        })
      )
        return false
    } catch {
      return false
    }
  }
  if (/[\u0000-\u0020\u007f\\]/.test(value) || value.startsWith('//')) return false
  if (/^\/(?!\/)/.test(value) || (!media && /^#[a-zA-Z0-9_-]*$/.test(value))) return true
  if (media && allowBase && /^[a-zA-Z0-9_-]+$/.test(value)) return true
  try {
    const url = new URL(value)
    return (
      ['https:', 'http:', ...(media ? [] : ['mailto:', 'tel:'])].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

export type FieldSchema = {
  kind: 'text' | 'url' | 'image' | 'number' | 'boolean' | 'object' | 'list'
  label: string
  fields?: Record<string, FieldSchema>
  item?: FieldSchema
  initial: unknown
  optional?: boolean
  min?: number
  max?: number
  choices?: string[]
  origin?: boolean
  media?: boolean
  allowBase?: boolean
  allowedLast?: string[]
  help?:string
  unit?:string
  table?:boolean
}
export const friendly = (value: string) => {
  if (/^src_/.test(value)) return value.includes('logo') ? 'Logo image' : 'Image'
  if (/^alt_/.test(value)) return 'Alternative text (blank for decorative images)'
  if (/^(href|to)_/.test(value)) return `Link · ${value.replace(/^[a-z]+_/, '')}`
  return value
    .replace(/^[a-z]+_/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .replace(/^./, (c) => c.toUpperCase())
}

// One descriptor drives server validation and admin fields; the generated defaults
// carry a concrete TypeScript type for every registered block.
function describe(samples: unknown[], name: string): FieldSchema {
  const first = samples.find((v) => v !== undefined)
  const label = friendly(name)
  if (Array.isArray(first)) {
    const values = samples.flatMap((v) => (Array.isArray(v) ? v : []))
    const fixed = /^(heading|title|address|welcome|nav|paragraphs|premiumPlans)$/.test(name)
    return {
      kind: 'list',
      label,
      initial: first,
      item: describe(values.length ? values : [''], 'Item'),
      min: fixed ? first.length : 1,
      max: fixed ? first.length : 100,
    }
  }
  if (first !== null && typeof first === 'object') {
    const objects = samples.filter((v) => v !== null && typeof v === 'object') as Record<
      string,
      unknown
    >[]
    const keys = [...new Set(objects.flatMap(Object.keys))]
    return {
      kind: 'object',
      label,
      initial: first,
      fields: Object.fromEntries(
        keys.map((key) => [
          key,
          {
            ...describe(
              objects.map((v) => v[key]),
              key,
            ),
            optional: objects.some((v) => v[key] === undefined),
          },
        ]),
      ),
    }
  }
  if (typeof first === 'boolean') return { kind: 'boolean', label, initial: first }
  if (typeof first === 'number') return { kind: 'number', label, initial: first }
  const video = /^(mp4|webm|clip|film)$/.test(name)
  const image = /^(image|photo|poster|src|favicon|logo)$|Image$|^(src|poster|image|photo)_/.test(
    name,
  )
  const url = /^(href|to|url|origin|whatsappUrl)$|^(href|to)_/.test(name)
  return {
    kind: image ? 'image' : url || video ? 'url' : 'text',
    label,
    initial: first ?? '',
    ...(name === 'origin' ? { origin: true } : {}),
    ...(video ? { media: true } : {}),
    ...((image || video) && typeof first === 'string'
      ? { allowBase: /^[a-zA-Z0-9_-]+$/.test(first) }
      : {}),
  }
}
function schemaFor(field: FieldSchema): z.ZodType {
  let schema: z.ZodType
  switch (field.kind) {
    case 'boolean':
      schema = z.boolean()
      break
    case 'number':
      schema = z.number().finite().min(0).max(1e12)
      break
    case 'url':
    case 'image':
      schema = z
        .string()
        .max(2048)
        .refine(
          (v) => safeUrl(v, field.kind === 'image' || field.media, field.allowBase ?? false),
          'Use a safe site path or HTTP(S) URL.',
        )
      break
    case 'list':
      schema = z
        .array(schemaFor(field.item!))
        .min(field.min ?? 1)
        .max(field.max ?? 100)
        .refine((items) => {
          const ids = items.flatMap((item) =>
            item && typeof item === 'object' && 'id' in item ? [item.id] : [],
          )
          return new Set(ids).size === ids.length
        }, 'List item IDs must be unique.')
        .refine(
          (items) => !field.allowedLast || field.allowedLast.includes(String(items.at(-1))),
          'Keep the supported tour anchor in the last slot.',
        )
      break
    case 'object':
      schema = z
        .object(
          Object.fromEntries(
            Object.entries(field.fields!).map(([key, child]) => [key, schemaFor(child)]),
          ),
        )
        .strict()
      break
    default: {
      const tokens: string[] =
        typeof field.initial === 'string' ? [...(field.initial.match(/\{\d+\}/g) ?? [])] : []
      schema = z
        .string()
        .max(12000)
        .refine((v) => !/^\s*(?:javascript|data|vbscript):/i.test(v), 'Unsafe URL scheme.')
        .refine(
          (v) =>
            tokens.every((t) => v.includes(t)) &&
            (v.match(/\{\d+\}/g) ?? []).every((t) => tokens.includes(t)),
          'Keep the numbered placeholders unchanged.',
        )
      break
    }
  }
  if (field.choices)
    schema = schema.refine(
      (value) => field.choices!.includes(String(value)),
      'Choose one of the supported values.',
    )
  if (field.origin)
    schema = schema.refine((value) => {
      try {
        const url = new URL(String(value))
        return /^https?:$/.test(url.protocol) && url.origin === String(value)
      } catch {
        return false
      }
    }, 'Enter an HTTP(S) site origin without a trailing slash or path.')
  return field.optional ? schema.optional() : schema
}
export const blockFields = Object.fromEntries(
  blockKeys.map((key) => [key, describe([contentDefaults[key]], key)]),
) as Record<BlockKey, FieldSchema>
const pricing = blockFields['site.pricing'].fields!.premiumPlans!.item!.fields!
pricing.id!.choices = ['monthly', 'yearly']
pricing.period!.choices = ['month', 'year']
const help = blockFields['site.panelDesignerText'].fields!.panelText!.fields!
for (const language of Object.values(help)) {
  const fields = language.fields!
  for (const tip of Object.values(fields.tips!.fields!)) {
    tip.min = 3
    tip.max = 3
  }
  fields.tour!.item!.min = 5
  fields.tour!.item!.max = 5
  fields.tour!.item!.allowedLast = ['pd-step-1', 'pd-step-2', 'pd-step-3', 'pd-step-4', 'pd-step-5']
}
export const blockSchemas = Object.fromEntries(
  blockKeys.map((key) => [key, schemaFor(blockFields[key])]),
) as Record<BlockKey, z.ZodType>
for(const[key,schema]of Object.entries(toolSchemas))blockSchemas[key as BlockKey]=schema
for(const key of Object.keys(toolContentDefaults)){
  const root=blockFields[key as BlockKey]
  const annotate=(field:FieldSchema,name:string)=>{
    if(field.kind==='number'){
      field.min=0;field.max=1e9
      field.unit=/Pct|percent|Margin|profit|gst/i.test(name)?'%':/Mm$|^H$|^W$|^D$|^t$/.test(name)?'mm':/Kwh|Battery|Storage|Module/.test(name)?'kWh':/Kw|Incomer|power/i.test(name)?'kW':/rate|cost|cap|perKw/i.test(name)?'INR':/density|factor|fraction|eff|dod|coefficient/i.test(name)?'coefficient':'value'
      field.help=`${field.label} (${field.unit}). Changes take effect only after this settings block is published.`
    }
    if(field.kind==='list'&&field.item?.kind==='object'&&Object.values(field.item.fields!).every(child=>!['object','list'].includes(child.kind)))field.table=true
    if(field.fields)for(const[k,v]of Object.entries(field.fields))annotate(v,k)
    if(field.item)annotate(field.item,name)
  }
  annotate(root,key)
  if(key==='calculator.panel.config'){
    const rows=describe([[{type:'MCB',poles:'TPN',rating:32,qty:1}]],'feeders');rows.min=0;rows.max=100;rows.table=true
    root.fields!.defaults!.fields!.feeders=rows
  }
}
export function validateBlock(key: string, value: unknown) {
  return isBlockKey(key)
    ? blockSchemas[key].safeParse(value)
    : {
        success: false as const,
        error: {
          issues: [
            { message: 'Unknown block. Register a schema before publishing a new section.' },
          ],
        },
      }
}
export function resolveBlock<K extends BlockKey>(key: K, value: unknown): ContentBlocks[K] {
  const result = validateBlock(key, value)
  return (result.success ? result.data : contentDefaults[key]) as ContentBlocks[K]
}
export function blockPage(key: string): string {
  if(key.startsWith('calculator.')||key==='panel.settings')return key.includes('panelAdvanced')?'/panel-designer':'/tools'
  if (key.startsWith('contact.') || key === 'home.contact') return '/contact'
  if (key.startsWith('seo.'))
    return (
      (
        {
          home: '/',
          contact: '/contact',
          login: '/login',
          account: '/account',
          subscription: '/subscription',
          tools: '/tools',
          panelDesigner: '/panel-designer',
          notFound: '/not-found',
        } as Record<string, string>
      )[key.slice(4)] ?? '/'
    )
  for (const page of ['login', 'account', 'subscription', 'tools', 'panelDesigner', 'notFound'])
    if (key.startsWith(`${page}.`))
      return (
        ({ panelDesigner: '/panel-designer', notFound: '/not-found' } as Record<string, string>)[
          page
        ] ?? `/${page}`
      )
  if (/^(tools|designer)\.|^home\.(calculator|panelDesigner)/.test(key)) return '/tools'
  if (key.startsWith('home.'))
    return `/#${({ serviceRequest: 'service-request', pricing: 'pricing' } as Record<string, string>)[key.slice(5)] ?? key.slice(5)}`
  return '/'
}
export const blockName = (key: string) =>
  key
    .split('.')
    .map((part) => (part === 'seo' ? 'SEO' : friendly(part)))
    .join(' · ')
export function blockGroup(key: string) {
  if(key.startsWith('calculator.')||key==='panel.settings')return 'Calculator & panel settings'
  if (key === 'businesses.verticals' || key === 'home.businesses') return 'Businesses'
  if (key === 'home.about') return 'About'
  if (key === 'home.contact') return 'Contact'
  if (['home.calculator', 'home.panelDesigner', 'site.panelDesignerText'].includes(key))
    return 'Tools'
  if (key === 'hero.slides' || key.startsWith('home.')) return 'Home'
  return (
    (
      {
        contact: 'Contact',
        navigation: 'Navigation',
        footer: 'Footer',
        seo: 'SEO',
        site: 'Site settings',
        tools: 'Tools',
        designer: 'Tools',
        account: 'Account',
        login: 'Account',
        subscription: 'Account',
      } as Record<string, string>
    )[key.split('.')[0]!] ?? 'Site settings'
  )
}
