import { Suspense } from "react";
import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getSession } from "@/lib/auth/authService";
import { getSafeRedirect } from "@/lib/auth/safeRedirect";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import { InviteView } from "@/components/auth/invite-view";

export const metadata = {
  title: `Workspace Invitation · ${siteConfig.brand.name}`,
  description: "Accept or decline an invitation to join a workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

async function InviteContent({ params }) {
  const { token } = await params;

  const session = await getSession();
  if (!session) {
    const invitePath = `/invite/${encodeURIComponent(token)}`;
    const safeNext = getSafeRedirect(invitePath, siteConfig.routes.appHome);
    const searchParams = new URLSearchParams();
    searchParams.set("next", safeNext);
    redirect(`${siteConfig.routes.login}?${searchParams.toString()}`);
  }

  let invitation = null;
  let initialError = null;

  try {
    invitation = await workspaceService.getInvitation(token);
  } catch (err) {
    initialError = {
      status: err.status || 500,
      code: err.code || "INTERNAL_ERROR",
      message: err.message || "Failed to load invitation",
      correlationId: err.correlationId || null,
    };
  }

  return (
    <InviteView
      token={token}
      initialInvitation={invitation}
      initialError={initialError}
    />
  );
}

export default function InvitePage({ params }) {
  return (
    <Suspense
      fallback={
        <div
          className="rounded-2xl border border-border/80 bg-card p-8 shadow-sm space-y-4 animate-pulse"
          aria-busy="true"
          aria-label="Loading invitation"
        >
          <div className="h-6 w-32 bg-secondary rounded mx-auto" />
          <div className="h-8 w-48 bg-secondary rounded mx-auto" />
          <div className="h-4 w-64 bg-secondary rounded mx-auto" />
        </div>
      }
    >
      <InviteContent params={params} />
    </Suspense>
  );
}
