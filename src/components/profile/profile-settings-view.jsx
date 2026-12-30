"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, LogOut, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/lib/auth/auth-context";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function formatMemberSince(isoDate) {
  if (!isoDate) return "Unavailable";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Unavailable";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function ProfileSettingsView() {
  const router = useRouter();
  const { user, logout, logoutAll } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const [confirmLogoutAllOpen, setConfirmLogoutAllOpen] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out of this device");
      router.replace(siteConfig.routes.login);
    } finally {
      setIsLoggingOut(false);
    }
  }

  async function handleLogoutAll(event) {
    event.preventDefault();
    if (isLoggingOutAll) return;
    setIsLoggingOutAll(true);
    try {
      await logoutAll();
      toast.success("Signed out of all devices");
      setConfirmLogoutAllOpen(false);
      router.replace(siteConfig.routes.login);
    } catch (err) {
      toast.error(getErrorMessage(err));
      setIsLoggingOutAll(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#8cc600]/35 bg-[#e7eece]/85 px-3 py-1 text-xs font-medium text-[#1f2414] backdrop-blur-sm">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#8cc600]" />
          Account
        </span>
        <h1 className="font-display text-4xl font-medium tracking-[-0.035em] text-[#171815]">
          Account <em className="italic font-normal text-[#72a300]">settings.</em>
        </h1>
        <p className="text-sm text-[#4a4d44]">
          Review your account status, password recovery, and active sessions.
        </p>
      </header>

      {/* Account Details */}
      <section
        aria-labelledby="account-info-heading"
        className="rounded-[24px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-6 shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)] space-y-5"
      >
        <h2
          id="account-info-heading"
          className="font-heading text-lg font-semibold text-foreground"
        >
          Account details
        </h2>

        <div className="grid grid-cols-1 gap-4 max-w-xl sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="account-email" className="text-xs font-medium">
              Email address
            </Label>
            <Input
              id="account-email"
              type="email"
              value={user?.email || ""}
              readOnly
              disabled
              className="h-10 text-sm opacity-80 cursor-not-allowed bg-secondary/30"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-status" className="text-xs font-medium">
              Status
            </Label>
            <Input
              id="account-status"
              type="text"
              value={user?.status || "ACTIVE"}
              readOnly
              disabled
              className="h-10 text-sm opacity-80 cursor-not-allowed bg-secondary/30"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-created" className="text-xs font-medium">
              Member since
            </Label>
            <Input
              id="account-created"
              type="text"
              value={formatMemberSince(user?.created_at)}
              readOnly
              disabled
              className="h-10 text-sm opacity-80 cursor-not-allowed bg-secondary/30"
            />
          </div>

          {user?.id && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="account-id" className="text-xs font-medium">
                Account ID
              </Label>
              <Input
                id="account-id"
                type="text"
                value={user.id}
                readOnly
                disabled
                className="h-10 font-mono text-xs opacity-80 cursor-not-allowed bg-secondary/30"
              />
            </div>
          )}
        </div>
      </section>

      {/* Security & Sessions */}
      <section
        aria-labelledby="security-heading"
        className="rounded-[24px] border border-white/85 bg-[#fcfaf6]/76 backdrop-blur-xl p-6 shadow-[0_18px_45px_-20px_rgba(23,24,21,0.14)] space-y-5"
      >
        <div>
          <h2
            id="security-heading"
            className="font-heading text-lg font-semibold text-foreground"
          >
            Security &amp; sessions
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {siteConfig.features.auth.forgotPassword
              ? "Reset your password by email or revoke your active refresh sessions."
              : "Revoke your active refresh sessions."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {siteConfig.features.auth.forgotPassword && (
            <Button asChild variant="outline" className="min-h-11 gap-2">
              <Link href={siteConfig.routes.forgotPassword}>
                <KeyRound aria-hidden="true" size={16} strokeWidth={1.5} />
                <span>Reset password via email</span>
              </Link>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="min-h-11 gap-2"
          >
            {isLoggingOut ? (
              <Loader2
                aria-hidden="true"
                size={16}
                strokeWidth={1.5}
                className="animate-spin"
              />
            ) : (
              <LogOut aria-hidden="true" size={16} strokeWidth={1.5} />
            )}
            <span>{isLoggingOut ? "Signing out..." : "Sign out"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmLogoutAllOpen(true)}
            disabled={isLoggingOutAll}
            className="min-h-11 gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
          >
            <ShieldAlert aria-hidden="true" size={16} strokeWidth={1.5} />
            <span>Sign out of all devices</span>
          </Button>
        </div>
      </section>

      <AlertDialog
        open={confirmLogoutAllOpen}
        onOpenChange={setConfirmLogoutAllOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of all devices?</AlertDialogTitle>
            <AlertDialogDescription>
              This revokes all active refresh tokens for your account across
              every browser and device. You will need to log in again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={isLoggingOutAll}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isLoggingOutAll}
              onClick={handleLogoutAll}
            >
              {isLoggingOutAll ? "Signing out..." : "Sign out everywhere"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
