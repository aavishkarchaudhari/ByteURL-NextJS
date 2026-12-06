import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";

export default function WorkspaceSettingsPage() {
  redirect(siteConfig.routes.app);
}
