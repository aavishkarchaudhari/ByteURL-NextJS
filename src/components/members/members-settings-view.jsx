"use client";

import { useRef } from "react";
import { can } from "@/config/permissions";
import { useWorkspace } from "@/lib/workspaces/workspace-context";
import { MembersTable } from "./members-table";
import { PendingInvitations } from "./pending-invitations";
import { InviteMemberDialog } from "./invite-member-dialog";
import { Skeleton } from "@/components/ui/skeleton";

export function MembersSettingsView({ currentUser }) {
  const { currentWorkspace, role, isLoading } = useWorkspace();
  const pendingInvitationsRef = useRef(null);

  const canInvite = can(role, "members.invite");
  const workspaceId = currentWorkspace?.id || "mock-workspace-1";

  if (isLoading) {
    return (
      <div
        className="mx-auto w-full max-w-4xl space-y-6"
        aria-busy="true"
        aria-label="Loading members settings"
      >
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Members
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage team access, assign roles, and invite collaborators.
          </p>
        </div>

        {canInvite && (
          <div>
            <InviteMemberDialog
              workspaceId={workspaceId}
              currentUserRole={role}
              onInviteSuccess={() => {
                pendingInvitationsRef.current?.refresh();
              }}
            />
          </div>
        )}
      </header>

      <MembersTable
        workspaceId={workspaceId}
        currentUser={currentUser}
        currentUserRole={role}
      />

      {canInvite && (
        <PendingInvitations
          ref={pendingInvitationsRef}
          workspaceId={workspaceId}
        />
      )}
    </div>
  );
}

