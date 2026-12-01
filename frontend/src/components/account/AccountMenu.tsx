import { ChevronDown, LayoutGrid, LogOut, SlidersHorizontal, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useAccount, useLogout } from '@/hooks/useAccount'
import { canUsePanelDesigner } from '@/lib/access'

export function AccountMenu() {
  const account = useAccount()
  const logout = useLogout()
  const user = account.data?.user
  if (!user) return <Button asChild variant="outline" className="shrink-0 rounded-full px-3 text-xs sm:px-4 sm:text-sm"><Link to="/login">Register / Login</Link></Button>
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label={`Account menu for ${user.displayName}`} disabled={logout.isPending}
        className="flex max-w-[132px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-white py-1.5 pr-2 pl-1.5 text-ink transition-colors hover:border-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:max-w-[200px]">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-blue font-display text-sm font-bold text-white">{Array.from(user.displayName.trim())[0]?.toLocaleUpperCase() || 'U'}</span>
        <span className="truncate text-left text-sm font-semibold" title={user.displayName}>{user.displayName}</span>
        <ChevronDown aria-hidden="true" className="hidden size-3.5 shrink-0 sm:block" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" sideOffset={10} className="w-48 rounded-xl border-line p-2">
      <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5"><Link to="/account"><UserRound aria-hidden="true" />My account</Link></DropdownMenuItem>
      <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5"><Link to="/tools"><LayoutGrid aria-hidden="true" />Engineering tools</Link></DropdownMenuItem>
      {canUsePanelDesigner(user) && <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5"><Link to="/panel-designer"><SlidersHorizontal aria-hidden="true" />Panel designer</Link></DropdownMenuItem>}
      <DropdownMenuSeparator className="bg-line" />
      <DropdownMenuItem variant="destructive" disabled={logout.isPending} className="cursor-pointer rounded-lg py-2.5" onSelect={() => logout.mutate(undefined, { onError: () => toast.error('Could not log out. Please try again.') })}><LogOut aria-hidden="true" />Logout</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
}
