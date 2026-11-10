import { requireSession } from "@/lib/auth/require-session";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import { siteConfig } from "@/config/site";
import { OverviewChecklist } from "@/components/app/overview-checklist";
import { OverviewUsage } from "@/components/app/overview-usage";
import { OverviewRecentLinks } from "@/components/app/overview-recent-links";

export const metadata = {
  title: `Overview · ${siteConfig.brand.name}`,
  description: "Workspace overview, link quota and recent activity.",
};

export default async function AppOverviewPage() {
  const session = await requireSession(siteConfig.routes.app);
  const workspace = await workspaceService
    .getCurrentWorkspace()
    .catch(() => null);
  const workspaceId = workspace?.id || "mock-workspace-1";
  const displayName = session?.user?.name || "there";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Welcome back, {displayName}
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your links, review workspace quotas, and invite teammates.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OverviewChecklist workspaceId={workspaceId} />
        <OverviewUsage workspaceId={workspaceId} />
      </div>

      <div>
        <OverviewRecentLinks workspaceId={workspaceId} />
      </div>
    </div>
  );
}

