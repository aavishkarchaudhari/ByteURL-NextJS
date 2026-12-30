"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Loader2, Trash2, RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { can } from "@/config/permissions";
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

function formatJoinedDate(dateStr) {
  if (!dateStr) return "Recently";
  try {
    return dateFormatter.format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function MembersTable({ workspaceId, currentUser, currentUserRole }) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(workspaceId));
  const [error, setError] = useState(null);
  const [updatingMemberId, setUpdatingMemberId] = useState(null);
  const [memberToRemove, setMemberToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const canChangeRole = can(currentUserRole, "members.changeRole");
  const canRemove = can(currentUserRole, "members.remove");
  const canManageOwner = can(currentUserRole, "members.manageOwner");

  const ownerCount = useMemo(
    () => members.filter((m) => can(m.role, "workspace.ownership")).length,
    [members]
  );

  const fetchMembers = useCallback(async () => {
    if (!workspaceId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await workspaceService.listMembers(workspaceId);
      setMembers(data || []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    let isCurrent = true;
    if (!workspaceId) return undefined;

    workspaceService
      .listMembers(workspaceId)
      .then((data) => {
        if (!isCurrent) return;
        setMembers(data || []);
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

  const handleRoleChange = async (member, nextRole) => {
    if (!workspaceId || updatingMemberId) return;
    const prevRole = member.role;
    setUpdatingMemberId(member.id);

    // Optimistic update
    setMembers((current) =>
      current.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m))
    );

    try {
      await workspaceService.changeMemberRole(workspaceId, member.id, nextRole);
      const msg = `Updated ${member.name}'s role to ${nextRole}.`;
      toast.success(msg);
      setAnnouncement(msg);
    } catch (err) {
      // Revert on error
      setMembers((current) =>
        current.map((m) => (m.id === member.id ? { ...m, role: prevRole } : m))
      );
      const msg = getErrorMessage(err);
      toast.error(msg);
      setAnnouncement(msg);
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!workspaceId || !memberToRemove) return;
    setIsRemoving(true);
    try {
      await workspaceService.removeMember(workspaceId, memberToRemove.id);
      setMembers((current) =>
        current.filter((m) => m.id !== memberToRemove.id)
      );
      const msg = `Removed ${memberToRemove.name} from workspace.`;
      toast.success(msg);
      setAnnouncement(msg);
      setMemberToRemove(null);
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
    } finally {
      setIsRemoving(false);
    }
  };

  const allowedRolesForEdit = canManageOwner
    ? ["Admin", "Member", "Viewer"]
    : ["Member", "Viewer"];

  return (
    <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <div className="mb-4">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Workspace members
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Teammates who currently have access to this workspace.
        </p>
      </div>

      {isLoading ? (
        <div
          className="space-y-3 pt-2"
          aria-busy="true"
          aria-label="Loading workspace members"
        >
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 py-3 border-b border-border/50 last:border-0"
            >
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-52" />
              </div>
              <Skeleton className="h-8 w-24 rounded-lg" />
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
                Failed to load members
              </p>
              <p className="mt-1 text-muted-foreground">
                {error.message ||
                  "An unexpected error occurred while fetching members."}
              </p>
              {getUserFacingReferenceId(error) && (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  Reference ID: {getUserFacingReferenceId(error)}
                </p>
              )}
              <button
                type="button"
                onClick={fetchMembers}
                className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
              >
                <RefreshCw aria-hidden="true" size={12} strokeWidth={1.5} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 p-8 text-center text-xs text-muted-foreground">
          No members found in this workspace.
        </div>
      ) : (
        <>
          {/* Desktop Table: visible on md and above */}
          <div className="hidden md:block">
            <Table aria-label="Workspace members">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">User</TableHead>
                  <TableHead className="text-xs">Role</TableHead>
                  <TableHead className="text-xs">Joined</TableHead>
                  <TableHead className="text-right text-xs">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => {
                  const isSelf = member.email === currentUser?.email;
                  const isOwnerTarget = can(member.role, "workspace.ownership");
                  const canEditThisRole =
                    canChangeRole && !isOwnerTarget && !isSelf;

                  let removeDisabledReason = null;
                  if (isSelf) {
                    removeDisabledReason = "You cannot remove yourself.";
                  } else if (isOwnerTarget && !canManageOwner) {
                    removeDisabledReason = "Admins cannot remove workspace owners.";
                  } else if (isOwnerTarget && ownerCount <= 1) {
                    removeDisabledReason = "Workspaces must have at least one owner.";
                  }

                  const canRemoveThisMember = canRemove && !removeDisabledReason;

                  return (
                    <TableRow key={member.id}>
                      <TableCell className="py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-foreground">
                            {member.name}
                          </span>
                          {isSelf && (
                            <Badge
                              variant="secondary"
                              className="text-xs px-2 py-0.5"
                            >
                              You
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </TableCell>

                      <TableCell className="py-3">
                        {canEditThisRole ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={member.role}
                              disabled={updatingMemberId === member.id}
                              onChange={(e) =>
                                handleRoleChange(member, e.target.value)
                              }
                              aria-label={`Role for ${member.name}`}
                              className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {allowedRolesForEdit.map((r) => (
                                <option
                                  key={r}
                                  value={r}
                                  className="bg-popover text-foreground"
                                >
                                  {r}
                                </option>
                              ))}
                            </select>
                            {updatingMemberId === member.id && (
                              <Loader2
                                aria-hidden="true"
                                className="size-3.5 animate-spin text-muted-foreground"
                              />
                            )}
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <Badge
                              variant="outline"
                              className="text-xs font-normal"
                            >
                              {member.role}
                            </Badge>
                            {isSelf && canChangeRole && (
                              <p className="text-xs text-muted-foreground">
                                Cannot edit own role
                              </p>
                            )}
                            {isOwnerTarget && !canManageOwner && canChangeRole && (
                              <p className="text-xs text-muted-foreground">
                                Owner managed
                              </p>
                            )}
                          </div>
                        )}
                      </TableCell>

                      <TableCell className="py-3 text-xs text-muted-foreground">
                        {formatJoinedDate(member.joinedAt)}
                      </TableCell>

                      <TableCell className="py-3 text-right">
                        {canRemove && (
                          <div className="inline-flex items-center justify-end">
                            {canRemoveThisMember ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setMemberToRemove(member)}
                                aria-label={`Remove ${member.name}`}
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 aria-hidden="true" size={15} />
                              </Button>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {removeDisabledReason}
                              </span>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Cards: visible below md */}
          <div className="space-y-3 md:hidden">
            {members.map((member) => {
              const isSelf = member.email === currentUser?.email;
              const isOwnerTarget = can(member.role, "workspace.ownership");
              const canEditThisRole = canChangeRole && !isOwnerTarget && !isSelf;

              let removeDisabledReason = null;
              if (isSelf) {
                removeDisabledReason = "You cannot remove yourself.";
              } else if (isOwnerTarget && !canManageOwner) {
                removeDisabledReason = "Admins cannot remove workspace owners.";
              } else if (isOwnerTarget && ownerCount <= 1) {
                removeDisabledReason = "Workspaces must have at least one owner.";
              }

              const canRemoveThisMember = canRemove && !removeDisabledReason;

              return (
                <div
                  key={member.id}
                  className="rounded-xl border border-border/70 bg-secondary/10 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground">
                          {member.name}
                        </span>
                        {isSelf && (
                          <Badge
                            variant="secondary"
                            className="text-xs px-2 py-0.5"
                          >
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {member.email}
                      </p>
                    </div>

                    <div>
                      {canEditThisRole ? (
                        <div className="flex items-center gap-1.5">
                          <select
                            value={member.role}
                            disabled={updatingMemberId === member.id}
                            onChange={(e) =>
                              handleRoleChange(member, e.target.value)
                            }
                            aria-label={`Role for ${member.name}`}
                            className="h-8 rounded-lg border border-input bg-transparent px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {allowedRolesForEdit.map((r) => (
                              <option
                                key={r}
                                value={r}
                                className="bg-popover text-foreground"
                              >
                                {r}
                              </option>
                            ))}
                          </select>
                          {updatingMemberId === member.id && (
                            <Loader2
                              aria-hidden="true"
                              className="size-3.5 animate-spin text-muted-foreground"
                            />
                          )}
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-xs">
                          {member.role}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-border/40">
                    <span className="text-muted-foreground">
                      Joined {formatJoinedDate(member.joinedAt)}
                    </span>

                    {canRemove && (
                      <div>
                        {canRemoveThisMember ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setMemberToRemove(member)}
                            className="h-8 text-xs text-destructive hover:bg-destructive/10 px-2"
                          >
                            <Trash2 aria-hidden="true" size={13} className="mr-1" />
                            <span>Remove</span>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {removeDisabledReason}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Remove Member Confirmation Dialog */}
      <AlertDialog
        open={Boolean(memberToRemove)}
        onOpenChange={(open) => {
          if (!open && !isRemoving) setMemberToRemove(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong className="text-foreground font-semibold">
                {memberToRemove?.name}
              </strong>{" "}
              ({memberToRemove?.email}) from this workspace? They will
              immediately lose access to all shortened links and workspace
              settings.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              autoFocus
              disabled={isRemoving}
              className="min-h-10 text-xs"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={isRemoving}
              onClick={handleConfirmRemove}
              className="min-h-10 text-xs font-medium"
            >
              {isRemoving && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Remove member</span>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

