import type { Customer } from '@/hooks/useAccount'

/**
 * Who gets to see which tool in the account menu.
 *
 * One place decides this, because the rule is repeated in the desktop
 * dropdown and in the mobile drawer and the two must never disagree.
 */

/** Solvix staff accounts. Everything is open to them, at no charge. */
const STAFF_DOMAIN = '@solvix.in'

export function isStaff(user: Pick<Customer, 'email'>) {
  return user.email.trim().toLowerCase().endsWith(STAFF_DOMAIN)
}

/**
 * Premium is a paid subscription. The session only carries the flag once the
 * account has one, so an account without it is treated as not premium.
 */
export function isPremium(user: Pick<Customer, 'email' | 'premium'>) {
  return user.premium === true || isStaff(user)
}

/**
 * The panel designer is a Premium tool, and free for Solvix staff. The tools
 * page itself needs no check: it is open to every signed-in account.
 */
export function canUsePanelDesigner(user: Pick<Customer, 'email' | 'premium'>) {
  return isPremium(user)
}
