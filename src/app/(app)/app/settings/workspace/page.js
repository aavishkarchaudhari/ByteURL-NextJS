import { requireSession } from "@/lib/auth/require-session";
import { siteConfig } from "@/config/site";
import { WorkspaceSettingsView } from "@/components/workspaces/workspace-settings-view";

export const metadata = {
  title: `Workspace Settings · ${siteConfig.brand.name}`,
  description: "Manage your workspace name, slug, and subscription limits.",
};

export default async function WorkspaceSettingsPage() {
  await requireSession(siteConfig.routes.workspaceSettings);

  return <WorkspaceSettingsView />;
}

