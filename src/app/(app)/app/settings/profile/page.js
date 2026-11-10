import { requireSession } from "@/lib/auth/require-session";
import { siteConfig } from "@/config/site";
import { ProfileSettingsView } from "@/components/profile/profile-settings-view";

export const metadata = {
  title: `Profile · ${siteConfig.brand.name}`,
  description: "Manage your personal profile details and security credentials.",
};

export default async function ProfileSettingsPage() {
  const session = await requireSession(siteConfig.routes.profileSettings);

  return <ProfileSettingsView currentUser={session.user} />;
}

