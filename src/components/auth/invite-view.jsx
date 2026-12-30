"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Loader2,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function InviteView({
  token,
  initialInvitation,
  initialError,
}) {
  const [invitation, setInvitation] = useState(initialInvitation);
  const [status, setStatus] = useState(() => {
    if (initialError) {
      if (initialError.status === 404 || initialError.code === "NOT_FOUND") {
        return "not-found";
      }
      return "error";
    }
    if (initialInvitation?.status === "expired") return "expired";
    if (initialInvitation?.status === "revoked") return "revoked";
    if (initialInvitation?.status === "accepted") return "accepted";
    return "pending";
  });

  const [error, setError] = useState(initialError);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await workspaceService.acceptInvitation(token);
      setStatus("accepted");
      toast.success("Invitation accepted.");
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
      setError(err);
    } finally {
      setIsAccepting(false);
    }
  };

  const handleConfirmDecline = async () => {
    setIsDeclining(true);
    try {
      await workspaceService.declineInvitation(token);
      setIsDeclineDialogOpen(false);
      setStatus("declined");
      toast.info("Invitation declined.");
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
    } finally {
      setIsDeclining(false);
    }
  };

  const handleRetry = async () => {
    setError(null);
    try {
      const data = await workspaceService.getInvitation(token);
      setInvitation(data);
      if (data?.status === "expired") setStatus("expired");
      else if (data?.status === "revoked") setStatus("revoked");
      else if (data?.status === "accepted") setStatus("accepted");
      else setStatus("pending");
    } catch (err) {
      setError(err);
      if (err.status === 404 || err.code === "NOT_FOUND") {
        setStatus("not-found");
      } else {
        setStatus("error");
      }
    }
  };

  // 1. Accepted State
  if (status === "accepted") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-success-tint text-success-text border border-success/20">
          <CheckCircle2 aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Invitation accepted
          </h1>
          <p className="text-sm text-muted-foreground">
            You are now a member of{" "}
            <span className="font-semibold text-foreground">
              {invitation?.workspaceName || "the workspace"}
            </span>
            .
          </p>
        </div>
        <div className="pt-4">
          <Link
            href={siteConfig.routes.appHome}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <span>Go to workspace</span>
            <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    );
  }

  // 2. Declined State
  if (status === "declined") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <XCircle aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Invitation declined
          </h1>
          <p className="text-sm text-muted-foreground">
            You declined the invitation to join{" "}
            <span className="font-semibold text-foreground">
              {invitation?.workspaceName || "the workspace"}
            </span>
            .
          </p>
        </div>
        <div className="pt-4">
          <Link
            href={siteConfig.routes.home}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  // 3. Expired State
  if (status === "expired") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-tint text-amber-text border border-amber/20">
          <Clock aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Invitation expired
          </h1>
          <p className="text-sm text-muted-foreground">
            This invitation link has expired. Please ask the workspace owner to
            send a new invitation.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href={siteConfig.routes.appHome}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
          >
            Back to overview
          </Link>
        </div>
      </div>
    );
  }

  // 4. Revoked State
  if (status === "revoked") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive border border-destructive/20">
          <AlertTriangle aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Invitation revoked
          </h1>
          <p className="text-sm text-muted-foreground">
            This invitation has been revoked by a workspace administrator.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href={siteConfig.routes.home}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  // 5. Not Found State
  if (status === "not-found") {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm text-center space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <XCircle aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Invitation not found
          </h1>
          <p className="text-sm text-muted-foreground">
            We could not find an invitation associated with this link. It may
            have been removed.
          </p>
        </div>
        <div className="pt-4">
          <Link
            href={siteConfig.routes.home}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  // 6. Server Error State
  if (status === "error") {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-destructive/20 bg-card p-8 shadow-sm text-center space-y-4"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle aria-hidden="true" size={24} />
        </div>
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Unable to load invitation
          </h1>
          <p className="text-sm text-muted-foreground">
            {error?.message || "An unexpected error occurred while loading this invitation."}
          </p>
          {getUserFacingReferenceId(error) && (
            <p className="font-mono text-xs text-muted-foreground mt-1">
              Reference ID: {getUserFacingReferenceId(error)}
            </p>
          )}
        </div>
        <div className="pt-4 flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            onClick={handleRetry}
            className="min-h-11 flex-1 gap-2 text-xs font-medium"
          >
            <RefreshCw aria-hidden="true" size={14} />
            <span>Retry</span>
          </Button>
          <Link
            href={siteConfig.routes.home}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Return home
          </Link>
        </div>
      </div>
    );
  }

  // 7. Pending Active State
  return (
    <div className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="outline" className="text-xs px-2.5 py-0.5">
          Workspace Invitation
        </Badge>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Join {invitation?.workspaceName || "Workspace"}
        </h1>
        <p className="text-sm text-muted-foreground">
          You have been invited to collaborate as{" "}
          <strong className="text-foreground font-semibold">
            {invitation?.role || "Member"}
          </strong>
          .
        </p>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <Button
          type="button"
          disabled={isAccepting || isDeclining}
          onClick={handleAccept}
          className="min-h-11 w-full text-xs font-medium"
        >
          {isAccepting && (
            <Loader2
              aria-hidden="true"
              className="mr-2 size-3.5 animate-spin"
            />
          )}
          <span>Accept invitation</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isAccepting || isDeclining}
          onClick={() => setIsDeclineDialogOpen(true)}
          className="min-h-11 w-full text-xs"
        >
          <span>Decline</span>
        </Button>
      </div>

      {/* Decline Confirmation Dialog */}
      <AlertDialog
        open={isDeclineDialogOpen}
        onOpenChange={(open) => {
          if (!open && !isDeclining) setIsDeclineDialogOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Decline invitation?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to decline the invitation to join{" "}
              <strong className="text-foreground font-semibold">
                {invitation?.workspaceName}
              </strong>
              ? You will need a new invite link if you change your mind later.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              autoFocus
              disabled={isDeclining}
              className="min-h-10 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={isDeclining}
              onClick={handleConfirmDecline}
              className="min-h-10 text-xs font-medium"
            >
              {isDeclining && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Decline invitation</span>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

