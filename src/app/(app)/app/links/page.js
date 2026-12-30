import { Suspense } from "react";
import { LinksList } from "@/components/links/links-list";

export const instant = false;

export default function LinksPage() {
  return (
    <Suspense fallback={<div className="bg-secondary/40 h-80 rounded-xl" />}>
      <LinksList />
    </Suspense>
  );
}
