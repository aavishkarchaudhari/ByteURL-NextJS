import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
        {siteConfig.brand.name}
      </h1>
      <p className="text-muted-foreground mt-4 max-w-xl text-lg">
        {siteConfig.brand.tagline}
      </p>
    </div>
  );
}
