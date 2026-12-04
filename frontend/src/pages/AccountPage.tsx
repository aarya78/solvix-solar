import { cmsValue } from '@/lib/cms'
import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { AccountMenu } from "@/components/account/AccountMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  accountKey,
  accountRequest,
  trialEnded,
  useAccount,
  type Customer,
  type CustomerSession,
} from "@/hooks/useAccount";
import { ApiError } from "@/lib/api";

const date = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function AccountPage() {
  const account = useAccount();
  const client = useQueryClient();
  const [reauthenticate, setReauthenticate] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!account.data) return;
    const session = account.data;
    const form = event.currentTarget;
    const data = new FormData(form);
    const newPassword = String(data.get("newPassword"));
    setError("");
    setSaved(false);
    if (newPassword !== String(data.get("confirmPassword"))) {
      setError(cmsValue("account.page", "text_New_passwords_do_not_match", "New passwords do not match."));
      return;
    }
    setBusy(true);
    try {
      const result = await accountRequest<{
        user: Customer;
        reauthenticate: boolean;
      }>(
        "/profile",
        {
          name: String(data.get("name")),
          email: String(data.get("email")),
          mobile: String(data.get("mobile")),
          currentPassword: String(data.get("currentPassword")),
          ...(newPassword ? { newPassword } : {}),
        },
        session.csrfToken,
      );
      await client.cancelQueries({ queryKey: accountKey });
      const latest = client.getQueryData<CustomerSession | null>(accountKey);
      if (latest && latest.csrfToken !== session.csrfToken) return;
      if (result.reauthenticate) {
        setReauthenticate(true);
        client.setQueryData(accountKey, null);
      } else {
        if (!latest) return;
        client.setQueryData<CustomerSession>(accountKey, {
          ...session,
          user: result.user,
        });
        form.reset();
        setSaved(true);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : cmsValue("account.page", "saveError", "Could not save your details. Please try again."),
      );
      if (error instanceof ApiError && error.status === 401)
        void account.refetch();
    } finally {
      setBusy(false);
    }
  }

  if (reauthenticate) return <Navigate to={cmsValue("account.page", "to_loginupdated1", "/login?updated=1")} replace />;
  if (!busy && !account.isPending && !account.isError && !account.data)
    return <Navigate to={cmsValue("account.page", "to_login", "/login")} replace />;
  const user = account.data?.user;
  const ended = user
    ? trialEnded(user) ||
      !!(user.trialEndsAt && Date.parse(user.trialEndsAt) <= now)
    : false;
  const days = user?.trialEndsAt
    ? Math.max(0, Math.ceil((Date.parse(user.trialEndsAt) - now) / 86400000))
    : null;
  return (
    <div className="min-h-screen bg-soft text-ink">
      <header className="border-b border-line bg-white">
        <nav
          aria-label={cmsValue("account.page", "aria_label_Account", "Account")}
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8"
        >
          <Link
            to={cmsValue("account.page", "to_copy", "/")}
            className="flex items-center gap-3 font-display text-lg font-bold"
          >
            <img
              src={cmsValue("site.logo", "markImage", "/assets/logo.png")}
              alt={cmsValue("account.page", "alt_copy", "")}
              className="h-10 w-10 object-contain"
            />
            <span>{cmsValue("account.page", "text_Solvix", "Solvix")}</span>
          </Link>
          <AccountMenu />
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <Button variant="ghost" asChild className="mb-5 -ml-3">
          <Link to={cmsValue("account.page", "to_copy", "/")}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {cmsValue("account.page", "text_Back_to_Solvix", "Back to Solvix")}</Link>
        </Button>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              {cmsValue("account.page", "text_My_account", "My account")}</h1>
            <p className="mt-2 text-sub">
              {cmsValue("account.page", "text_Your_profile_account_security_and", "Your profile, account security and Solvix trial.")}</p>
          </div>
          <Button asChild variant="outline" className="bg-white">
            <Link to={cmsValue("account.page", "to_tools", "/tools")}>{cmsValue("account.page", "text_Open_engineering_tools", "Open engineering tools")}</Link>
          </Button>
        </div>
        {account.isPending ? (
          <p role="status">{cmsValue("account.page", "text_Loading_your_account", "Loading your account…")}</p>
        ) : account.isError ? (
          <div>
            <p role="alert">{cmsValue("account.page", "text_Unable_to_load_your_account", "Unable to load your account.")}</p>
            <Button onClick={() => void account.refetch()} className="mt-3">
              {cmsValue("account.page", "text_Retry", "Retry")}</Button>
          </div>
        ) : (
          user &&
          account.data && (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
              <Card className="min-w-0 border-line shadow-none">
                <CardHeader className="border-b border-line">
                  <CardTitle className="font-display text-xl">
                    {cmsValue("account.page", "text_Profile_details", "Profile details")}</CardTitle>
                  <CardDescription>
                    {cmsValue("account.page", "text_Keep_your_contact_details_up", "Keep your contact details up to date. Confirm changes with your current password.")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    key={`${user.id}:${user.displayName}:${user.email}:${user.mobile}`}
                    onSubmit={save}
                    className="space-y-5"
                    aria-busy={busy}
                  >
                    <fieldset disabled={busy} className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="profile-name">{cmsValue("account.page", "text_Name", "Name")}</Label>
                        <Input
                          id="profile-name"
                          name="name"
                          autoComplete="name"
                          defaultValue={user.displayName}
                          maxLength={160}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-email">{cmsValue("account.page", "text_Email", "Email")}</Label>
                        <Input
                          id="profile-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          defaultValue={user.email}
                          maxLength={254}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-mobile">{cmsValue("account.page", "text_Mobile_number", "Mobile number")}</Label>
                        <Input
                          id="profile-mobile"
                          name="mobile"
                          type="tel"
                          autoComplete="tel"
                          defaultValue={user.mobile ?? ""}
                          placeholder={cmsValue("account.page", "placeholder_91_98765_43210", "+91 98765 43210")}
                          maxLength={32}
                          required
                        />
                      </div>
                      <div className="border-t border-line pt-5">
                        <h2 className="flex items-center gap-2 font-display font-semibold">
                          <LockKeyhole
                            className="size-4 text-blue"
                            aria-hidden="true"
                          />
                          {cmsValue("account.page", "text_Account_security", "Account security")}</h2>
                        <p className="mt-2 text-sm text-sub">
                          {cmsValue("account.page", "text_Your_existing_password_is_never", "Your existing password is never displayed. Leave the new password fields blank to keep it.")}</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-password">{cmsValue("account.page", "text_New_password", "New password")}</Label>
                        <Input
                          id="profile-password"
                          name="newPassword"
                          type="password"
                          autoComplete="new-password"
                          minLength={12}
                          maxLength={256}
                        />
                        <p className="text-xs text-sub">
                          {cmsValue("account.page", "text_At_least_12_characters", "At least 12 characters.")}</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-confirm">
                          {cmsValue("account.page", "text_Confirm_new_password", "Confirm new password")}</Label>
                        <Input
                          id="profile-confirm"
                          name="confirmPassword"
                          type="password"
                          autoComplete="new-password"
                          maxLength={256}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="profile-current">
                          {cmsValue("account.page", "text_Current_password", "Current password")}</Label>
                        <Input
                          id="profile-current"
                          name="currentPassword"
                          type="password"
                          autoComplete="current-password"
                          maxLength={256}
                          required
                        />
                      </div>
                      <p className="text-sm text-sub">
                        {cmsValue("account.page", "text_Changing_your_email_or_password", "Changing your email or password logs out all devices. Log in again with your updated details.")}</p>
                      {error && (
                        <p role="alert" className="text-sm text-destructive">
                          {error}
                        </p>
                      )}
                      {saved && (
                        <p role="status" className="text-sm text-blue">
                          {cmsValue("account.page", "text_Your_profile_has_been_updated", "Your profile has been updated.")}</p>
                      )}
                      <Button type="submit" className="w-full sm:w-auto">
                        {busy ? cmsValue("account.page", "text_Saving", "Saving…") : cmsValue("account.page", "text_Save_changes", "Save changes")}
                      </Button>
                    </fieldset>
                  </form>
                </CardContent>
              </Card>
              <div className="grid min-w-0 gap-6">
                <Card className="border-line shadow-none">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="font-display text-xl">
                        {cmsValue("account.page", "text_Your_plan", "Your plan")}</CardTitle>
                      <Badge variant="secondary">
                        {ended ? cmsValue("account.page", "text_Trial_ended", "Trial ended") : cmsValue("account.page", "text_Free_trial", "Free trial")}
                      </Badge>
                    </div>
                    <CardDescription>
                      {cmsValue("account.page", "text_Shared_across_your_engineering_tools", "Shared across your engineering tools.")}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div>
                      <p className="font-display text-3xl font-bold">
                        {user.credits}
                        <span className="ml-2 text-sm font-normal text-sub">
                          {cmsValue("account.page", "text_trial_credits_left", "trial credits left")}</span>
                      </p>
                      <p className="mt-2 text-sm text-sub">
                        {cmsValue("account.page", "text_5_credits_per_submitted_calculation", "5 credits per submitted calculation.")}</p>
                    </div>
                    <dl className="grid gap-4 border-y border-line py-5 text-sm">
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-sub">{cmsValue("account.page", "text_Account_created", "Account created")}</dt>
                        <dd>{date(user.createdAt)}</dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-sub">{cmsValue("account.page", "text_Trial_ends", "Trial ends")}</dt>
                        <dd>
                          {user.trialEndsAt
                            ? date(user.trialEndsAt)
                            : cmsValue("account.page", "text_On_credit_exhaustion", "On credit exhaustion")}
                        </dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-sub">{cmsValue("account.page", "text_Days_remaining", "Days remaining")}</dt>
                        <dd>
                          {ended
                            ? cmsValue("account.page", "text_0_trial_ended", "0 — trial ended")
                            : days === null
                              ? cmsValue("account.page", "text_No_time_limit", "No time limit")
                              : `${days} ${days === 1 ? "day" : "days"}`}
                        </dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-sub">{cmsValue("account.page", "text_Last_payment_status", "Last payment status")}</dt>
                        <dd>{cmsValue("account.page", "text_No_payments_yet", "No payments yet")}</dd>
                      </div>
                      <div className="flex flex-wrap justify-between gap-2">
                        <dt className="text-sub">{cmsValue("account.page", "text_Paid_plan_days_remaining", "Paid plan days remaining")}</dt>
                        <dd>{cmsValue("account.page", "text_No_paid_plan", "No paid plan")}</dd>
                      </div>
                    </dl>
                    <p className="text-sm text-sub">
                      {ended
                        ? cmsValue("account.page", "text_Your_free_trial_has_ended", "Your free trial has ended. ")
                        : user.trialEndsAt
                          ? cmsValue("account.page", "text_Your_trial_ends_on_the", "Your trial ends on the date above or when credits run out. ")
                          : cmsValue("account.page", "text_Your_trial_is_creditlimited_with", "Your trial is credit-limited, with no calendar expiry. ")}
                      {cmsValue("account.page", "text_Paid_checkout_is_not_enabled", "Paid checkout is not enabled yet.")}</p>
                    <Button asChild variant="outline" className="w-full">
                      <Link to={cmsValue("account.page", "to_subscription", "/subscription")}>{cmsValue("account.page", "text_View_subscription_plans", "View subscription plans")}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
