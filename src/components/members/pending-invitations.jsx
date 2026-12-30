"use client";

import { useEffect, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import { Loader2, RefreshCw, XCircle, Send, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import {
  getErrorMessage,
  getUserFacingReferenceId,
} from "@/lib/api/errorMessages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatSentDate(dateStr) {
  if (!dateStr) return "Recently";
  try {
    return dateFormatter.format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export const PendingInvitations = forwardRef(function PendingInvitations(
  { workspaceId },
  ref
) {
  const [invitations, setInvitations] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId));
  const [error, setError] = useState(null);
  const [resendingId, setResendingId] = useState(null);
  const [invitationToRevoke, setInvitationToRevoke] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const fetchInvitations = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await workspaceService.listInvitations(workspaceId);
      setInvitations(data || []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useImperativeHandle(
    ref,
    () => ({
      refresh: fetchInvitations,
    }),
    [fetchInvitations]
  );

  useEffect(() => {
    let isCurrent = true;
    if (!workspaceId) return undefined;

    workspaceService
      .listInvitations(workspaceId)
      .then((data) => {
        if (!isCurrent) return;
        setInvitations(data || []);
      })
      .catch((err) => {
        if (isCurrent) setError(err);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [workspaceId]);

  const handleResend = async (invitation) => {
    if (!workspaceId || resendingId) return;
    setResendingId(invitation.id);
    try {
      await workspaceService.resendInvitation(workspaceId, invitation.id);
      const msg = `Invitation resent to ${invitation.email}.`;
      toast.success(msg);
      setAnnouncement(msg);
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
      setAnnouncement(msg);
    } finally {
      setResendingId(null);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!workspaceId || !invitationToRevoke) return;
    setIsRevoking(true);
    try {
      await workspaceService.revokeInvitation(workspaceId, invitationToRevoke.id);
      setInvitations((current) =>
        current.filter((inv) => inv.id !== invitationToRevoke.id)
      );
      const msg = `Revoked invitation for ${invitationToRevoke.email}.`;
      toast.success(msg);
      setAnnouncement(msg);
      setInvitationToRevoke(null);
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <div className="mb-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Pending invitations
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Teammates who have been invited but have not yet accepted.
        </p>
      </div>

      {isLoading ? (
        <div
          className="space-y-3 pt-2"
          aria-busy="true"
          aria-label="Loading pending invitations"
        >
          {[1, 2].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-3 border-b border-border/50 last:border-0"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-8 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-xs text-foreground"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              aria-hidden="true"
              size={16}
              className="text-destructive shrink-0 mt-0.5"
            />
            <div className="flex-1">
              <p className="font-semibold text-destructive">
                Failed to load invitations
              </p>
              <p className="mt-1 text-muted-foreground">
                {error.message ||
                  "An unexpected error occurred while fetching invitations."}
              </p>
              {getUserFacingReferenceId(error) && (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  Reference ID: {getUserFacingReferenceId(error)}
                </p>
              )}
              <button
                type="button"
                onClick={fetchInvitations}
                className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </div>
      ) : invitations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 p-6 text-center text-xs text-muted-foreground">
          No pending invitations.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <Table aria-label="Pending invitations">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Email</TableHead>
                  <TableHead className="text-xs">Invited role</TableHead>
                  <TableHead className="text-xs">Sent date</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="text-right text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className="py-3 font-medium text-sm text-foreground">
                      {invitation.email}
                    </TableCell>

                    <TableCell className="py-3">
                      <Badge variant="outline" className="text-xs font-normal">
                        {invitation.role}
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3 text-xs text-muted-foreground">
                      {formatSentDate(invitation.createdAt)}
                    </TableCell>

                    <TableCell className="py-3">
                      <span className="inline-flex items-center rounded-full bg-secondary/80 px-2 py-0.5 text-xs font-medium text-muted-foreground border border-border/60">
                        Pending
                      </span>
                    </TableCell>

                    <TableCell className="py-3 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={resendingId === invitation.id}
                          onClick={() => handleResend(invitation)}
                          className="h-8 text-xs text-foreground hover:bg-secondary px-2.5"
                        >
                          {resendingId === invitation.id ? (
                            <Loader2
                              aria-hidden="true"
                              className="mr-1.5 size-3.5 animate-spin"
                            />
                          ) : (
                            <Send
                              aria-hidden="true"
                              size={13}
                              className="mr-1.5"
                            />
                          )}
                          <span>Resend</span>
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setInvitationToRevoke(invitation)}
                          className="h-8 text-xs text-destructive hover:bg-destructive/10 px-2.5"
                        >
                          <XCircle
                            aria-hidden="true"
                            size={13}
                            className="mr-1.5"
                          />
                          <span>Revoke</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-3 md:hidden">
            {invitations.map((invitation) => (
              <div
                key={invitation.id}
                className="rounded-xl border border-border/70 bg-secondary/10 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-foreground">
                      {invitation.email}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Sent {formatSentDate(invitation.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {invitation.role}
                    </Badge>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground border border-border/60">
                      Pending
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={resendingId === invitation.id}
                    onClick={() => handleResend(invitation)}
                    className="h-8 text-xs px-2.5"
                  >
                    {resendingId === invitation.id ? (
                      <Loader2
                        aria-hidden="true"
                        className="mr-1.5 size-3.5 animate-spin"
                      />
                    ) : (
                      <Send
                        aria-hidden="true"
                        size={13}
                        className="mr-1.5"
                      />
                    )}
                    <span>Resend</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setInvitationToRevoke(invitation)}
                    className="h-8 text-xs text-destructive hover:bg-destructive/10 px-2.5"
                  >
                    <XCircle
                      aria-hidden="true"
                      size={13}
                      className="mr-1.5"
                    />
                    <span>Revoke</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Revoke Confirmation Dialog */}
      <AlertDialog
        open={Boolean(invitationToRevoke)}
        onOpenChange={(open) => {
          if (!open && !isRevoking) setInvitationToRevoke(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke invitation</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to revoke the invitation for{" "}
              <strong className="text-foreground font-semibold">
                {invitationToRevoke?.email}
              </strong>
              ? The invitation link will no longer be valid.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              autoFocus
              disabled={isRevoking}
              className="min-h-10 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={isRevoking}
              onClick={handleConfirmRevoke}
              className="min-h-10 text-xs font-medium"
            >
              {isRevoking && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Revoke invitation</span>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
});

