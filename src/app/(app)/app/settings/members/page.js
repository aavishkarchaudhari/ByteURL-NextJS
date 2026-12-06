import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";

export default function MembersSettingsPage() {
  redirect(siteConfig.routes.app);
}
