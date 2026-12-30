import { Suspense } from "react";
import { LinkDetailView } from "@/components/links/link-detail-view";

export const instant = false;

export const metadata = {
  title: "Link Details",
  description: "View link details and configuration.",
};

async function LinkDetailContent({ params }) {
  const { id } = await params;
  return <LinkDetailView linkId={id} />;
}

export default function LinkDetailPage({ params }) {
  return (
    <Suspense fallback={<div className="bg-secondary/40 h-80 rounded-xl" />}>
      <LinkDetailContent params={params} />
    </Suspense>
  );
}
