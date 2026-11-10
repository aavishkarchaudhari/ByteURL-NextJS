import { requireSession } from "@/lib/auth/require-session";
import { siteConfig } from "@/config/site";
import { MembersSettingsView } from "@/components/members/members-settings-view";

export const metadata = {
  title: `Members · ${siteConfig.brand.name}`,
  description: "Manage workspace team members and invitations.",
};

export default async function MembersSettingsPage() {
  const session = await requireSession(siteConfig.routes.memberSettings);

  return <MembersSettingsView currentUser={session.user} />;
}

