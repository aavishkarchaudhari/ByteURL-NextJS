import { siteConfig } from "@/config/site";
import { ProfileSettingsView } from "@/components/profile/profile-settings-view";

export const instant = false;

export const metadata = {
  title: `Account · ${siteConfig.brand.name}`,
  description: "View your ByteURL account details and manage active sessions.",
};

export default function ProfileSettingsPage() {
  return <ProfileSettingsView />;
}
