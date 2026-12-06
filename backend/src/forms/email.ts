/**
 * Key used to group requests from the same person. Stored raw email is never changed.
 * Lowercase and trimmed; Gmail ignores dots and "+tags", so those are folded for grouping only.
 */
export function normalizeEmail(value: string | null | undefined): string | null {
  const email = value?.trim().toLowerCase()
  if (!email) return null
  const at = email.lastIndexOf('@')
  if (at < 1) return email
  const domain = email.slice(at + 1)
  const local = email.slice(0, at)
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return `${local.split('+')[0]!.replace(/\./g, '')}@gmail.com`
  }
  return `${local}@${domain}`
}
