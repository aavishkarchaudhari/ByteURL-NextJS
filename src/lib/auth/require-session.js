import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getSession } from "./authService";
import { getSafeRedirect } from "./safeRedirect";

export async function requireSession(currentPath = siteConfig.routes.appHome) {
  const session = await getSession();
  if (!session) {
    const safePath = getSafeRedirect(currentPath, siteConfig.routes.appHome);
    const params = new URLSearchParams();
    params.set("next", safePath);
    redirect(`${siteConfig.routes.login}?${params.toString()}`);
  }
  return session;
}
