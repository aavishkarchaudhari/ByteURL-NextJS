import { siteConfig } from "@/config/site";

export default function robots() {
  const isProduction = process.env.VERCEL_ENV === "production";

  return {
    rules: [
      {
        userAgent: "*",
        ...(isProduction
          ? {
              allow: "/",
              disallow: [
                "/app",
                "/invite",
                "/login",
                "/signup",
                "/forgot-password",
                "/reset-password",
              ],
            }
          : { disallow: "/" }),
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
