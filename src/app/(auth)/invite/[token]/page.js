import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";

export default function InvitePage() {
  redirect(siteConfig.routes.login);
}
