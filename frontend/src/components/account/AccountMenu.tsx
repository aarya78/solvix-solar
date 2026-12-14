import { cmsValue, cmsTemplate } from "@/lib/cms";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutGrid,
  LogOut,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAccount, useLogout } from "@/hooks/useAccount";
import { canUsePanelDesigner } from "@/lib/access";

export function AccountMenu() {
  const account = useAccount();
  const logout = useLogout();
  const user = account.data?.user;
  if (!user)
    return (
      <Button
        asChild
        variant="outline"
        className="shrink-0 rounded-lg px-3 text-xs sm:px-4 sm:text-sm"
      >
        <Link to={cmsValue("account.accountMenu", "to_login", "/login")}>
          {cmsValue(
            "account.accountMenu",
            "text_Register_Login",
            "Register / Login",
          )}
        </Link>
      </Button>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={cmsTemplate(
            "account.accountMenu",
            "template_Account_menu_for_0",
            "Account menu for {0}",
            [user.displayName],
          )}
          disabled={logout.isPending}
          className="flex max-w-[132px] shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-transparent py-1.5 pr-2 pl-1.5 text-ink transition-colors hover:text-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:max-w-[200px]"
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-blue font-display text-sm font-bold text-white"
          >
            {Array.from(user.displayName.trim())[0]?.toLocaleUpperCase() || "U"}
          </span>
          <span
            className="truncate text-left text-sm font-semibold"
            title={user.displayName}
          >
            {user.displayName}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="hidden size-3.5 shrink-0 sm:block"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-56 rounded-[18px] border border-ink/[0.07] bg-[#f4f4f6]/90 p-2 shadow-[0_24px_48px_-24px_rgba(24,24,27,0.3),0_6px_16px_-10px_rgba(24,24,27,0.16)] backdrop-blur-xl"
      >
        <DropdownMenuItem asChild className="cursor-pointer rounded-[10px] py-2 text-sm font-medium text-ink focus:bg-ink/5 focus:text-ink">
          <Link to={cmsValue("account.accountMenu", "to_account", "/account")}>
            <UserRound aria-hidden="true" />
            {cmsValue("account.accountMenu", "text_My_account", "My account")}
            <ArrowUpRight aria-hidden="true" className="ml-auto" />
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer rounded-[10px] py-2 text-sm font-medium text-ink focus:bg-ink/5 focus:text-ink">
          <Link to={cmsValue("account.accountMenu", "to_tools", "/tools")}>
            <LayoutGrid aria-hidden="true" />
            {cmsValue(
              "account.accountMenu",
              "text_Engineering_tools",
              "Engineering tools",
            )}
            <ArrowUpRight aria-hidden="true" className="ml-auto" />
          </Link>
        </DropdownMenuItem>
        {canUsePanelDesigner(user) && (
          <DropdownMenuItem
            asChild
            className="cursor-pointer rounded-[10px] py-2 text-sm font-medium text-ink focus:bg-ink/5 focus:text-ink"
          >
            <Link
              to={cmsValue(
                "account.accountMenu",
                "to_paneldesigner",
                "/panel-designer",
              )}
            >
              <SlidersHorizontal aria-hidden="true" />
              {cmsValue(
                "account.accountMenu",
                "text_Panel_designer",
                "Panel designer",
              )}
              <ArrowUpRight aria-hidden="true" className="ml-auto" />
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="bg-ink/10" />
        <DropdownMenuItem
          variant="destructive"
          disabled={logout.isPending}
          className="cursor-pointer rounded-[10px] py-2 text-sm font-medium text-ink focus:bg-ink/5 focus:text-ink"
          onSelect={() =>
            logout.mutate(undefined, {
              onError: () =>
                toast.error(
                  cmsValue(
                    "account.accountMenu",
                    "text_Could_not_log_out_Please",
                    "Could not log out. Please try again.",
                  ),
                ),
            })
          }
        >
          <LogOut aria-hidden="true" />
          {cmsValue("account.accountMenu", "text_Logout", "Logout")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
