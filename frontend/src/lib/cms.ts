import { contentDefaults, isBlockKey, resolveBlock, type BlockKey } from '../../../backend/src/cms/catalog'
export { blockFields, blockKeys, blockName, blockPage, blockGroup, contentDefaults, type BlockKey, type FieldSchema } from '../../../backend/src/cms/catalog'

let blocks: Partial<Record<BlockKey, unknown>> = {}
let version = 0
const listeners = new Set<() => void>()
export const subscribeCms = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } }
export const cmsVersion = () => version
export function setCmsBlocks(input: Record<string, unknown>) {
  const next: typeof blocks = {}
  for (const [key, value] of Object.entries(input)) if (isBlockKey(key)) next[key] = resolveBlock(key, value)
  blocks = next
  version++
  listeners.forEach(listener => listener())
}
export function cmsBlock<T>(key: BlockKey, fallback: T): T {
  return (blocks[key] ?? fallback ?? contentDefaults[key]) as T
}
export function cmsValue<T>(key: BlockKey, field: string, fallback: T): T {
  const block = blocks[key]
  return (block && typeof block === 'object' && !Array.isArray(block) && field in block ? (block as Record<string, unknown>)[field] : fallback) as T
}
export function cmsTemplate(key: BlockKey, field: string, fallback: string, values: unknown[]): string {
  const template = cmsValue(key, field, fallback)
  return template.replace(/\{(\d+)\}/g, (_match, index: string) => String(values[Number(index)] ?? ''))
}
export function publicMessage(message: string): string {
  const messages = cmsValue<Record<string,string>>('site.messages','responses',{})
  return Object.hasOwn(messages,message) ? messages[message]! : message
}
