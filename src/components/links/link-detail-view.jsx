"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  RotateCcw,
  BarChart2,
  QrCode,
  Sliders,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildShortUrl } from "@/lib/links/shortUrl";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { useWorkspace } from "@/lib/workspaces/workspace-context";
import { useLink } from "@/hooks/use-link";
import { CopyButton } from "./copy-button";
import { StatusBadge } from "./status-badge";
import { EditLinkForm } from "./edit-link-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function LinkDetailView({ linkId }) {
  const router = useRouter();
  const { currentWorkspace, role } = useWorkspace();
  const { data, error, isLoading, refetch } = useLink(
    currentWorkspace?.id,
    linkId
  );

  const [isDirty, setIsDirty] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [discardAction, setDiscardAction] = useState(null);

  const handleDiscardRequest = useCallback((action) => {
    setDiscardAction(() => action);
    setDiscardOpen(true);
  }, []);

  const handleBackClick = (event) => {
    if (isDirty) {
      event.preventDefault();
      handleDiscardRequest(() => router.push(siteConfig.routes.links));
    }
  };

  if (isLoading) {
    return <LinkDetailSkeleton />;
  }

  if (error) {
    const isNotFound = error.status === 404 || error.code === "NOT_FOUND";
    const isForbidden = error.status === 403 || error.code === "FORBIDDEN";
    const message = getErrorMessage(error.code, error.correlationId);

    if (isNotFound) {
      return (
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            href={siteConfig.routes.links}
            className="text-olive hover:underline inline-flex min-h-11 items-center gap-2 text-sm font-medium"
          >
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} />
            Back to links
          </Link>
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <h1 className="font-heading text-2xl text-foreground">
              Link not found
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">{message}</p>
            <div className="mt-6">
              <Button asChild variant="outline">
                <Link href={siteConfig.routes.links}>Return to links</Link>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    if (isForbidden) {
      return (
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            href={siteConfig.routes.links}
            className="text-olive hover:underline inline-flex min-h-11 items-center gap-2 text-sm font-medium"
          >
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} />
            Back to links
          </Link>
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <h1 className="font-heading text-2xl text-foreground">
              Access restricted
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">{message}</p>
            <div className="mt-6">
              <Button asChild variant="outline">
                <Link href={siteConfig.routes.links}>Return to links</Link>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href={siteConfig.routes.links}
          className="text-olive hover:underline inline-flex min-h-11 items-center gap-2 text-sm font-medium"
        >
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} />
          Back to links
        </Link>
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <h1 className="font-heading text-2xl text-foreground">
            Could not load link
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">{message}</p>
          {error.correlationId && (
            <p className="text-muted-foreground mt-1 text-xs font-mono">
              Reference: {error.correlationId}
            </p>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <Button
              onClick={refetch}
              variant="outline"
              className="inline-flex min-h-11 items-center gap-2"
            >
              <RotateCcw aria-hidden="true" size={16} strokeWidth={1.5} />
              Retry
            </Button>
            <Button asChild variant="ghost">
              <Link href={siteConfig.routes.links}>Back to links</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const createdDate = data.createdAt ? new Date(data.createdAt) : null;
  const formattedDate = createdDate ? dateFormatter.format(createdDate) : "";
  const shortUrl = buildShortUrl(data.alias);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Navigation and Top Bar */}
      <div>
        <Link
          href={siteConfig.routes.links}
          onClick={handleBackClick}
          className="text-olive hover:underline inline-flex min-h-11 items-center gap-2 text-sm font-medium"
        >
          <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} />
          Back to links
        </Link>
      </div>

      {/* Header */}
      <header className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-normal text-foreground truncate sm:text-3xl">
                {shortUrl}
              </h1>
              <CopyButton alias={data.alias} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <StatusBadge status={data.status} />
              {formattedDate && (
                <span className="text-muted-foreground text-xs">
                  Created on <time dateTime={data.createdAt}>{formattedDate}</time>
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="border-border/60 mt-4 border-t pt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Destination
          </p>
          <a
            href={data.destination}
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={`Open destination for ${data.alias} in a new tab`}
            title={data.destination}
            className="text-olive hover:underline mt-1 inline-flex max-w-full items-center gap-1.5 text-sm font-medium truncate"
          >
            <span className="truncate">{data.destination}</span>
            <ExternalLink
              aria-hidden="true"
              size={14}
              strokeWidth={1.5}
              className="shrink-0"
            />
          </a>
        </div>
      </header>

      {/* Edit Link Form or View-Only Details */}
      <EditLinkForm
        link={data}
        workspaceId={currentWorkspace?.id}
        role={role}
        onSuccess={refetch}
        onDirtyChange={setIsDirty}
        onDiscardRequest={handleDiscardRequest}
      />

      {/* Locked Feature Panels */}
      <section aria-labelledby="features-heading">
        <h2
          id="features-heading"
          className="font-heading text-lg font-medium text-foreground mb-4"
        >
          Link Features
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Analytics */}
          {siteConfig.features.analytics ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Not built yet</p>
            </div>
          ) : (
            <LockedFeatureCard
              icon={BarChart2}
              title="Analytics"
              description="Detailed click tracking and geographic visitor metrics will appear here once analytics is enabled."
            />
          )}

          {/* QR Code */}
          {siteConfig.features.qrCodes ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Not built yet</p>
            </div>
          ) : (
            <LockedFeatureCard
              icon={QrCode}
              title="QR code"
              description="Downloadable SVG and PNG QR codes for touchless scanning will appear here once enabled."
            />
          )}

          {/* Link Controls */}
          {siteConfig.features.linkControls ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Not built yet</p>
            </div>
          ) : (
            <LockedFeatureCard
              icon={Sliders}
              title="Link controls"
              description="Password protection, link expiration dates, and click limits will appear here once enabled."
            />
          )}

          {/* Safety Status */}
          {siteConfig.features.linkSafety ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Not built yet</p>
            </div>
          ) : (
            <LockedFeatureCard
              icon={ShieldCheck}
              title="Safety status"
              description="Automated malware and destination safety scan results will appear here once enabled."
            />
          )}
        </div>
      </section>

      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to discard them and
              leave?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus>Keep editing</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setDiscardOpen(false);
                discardAction?.();
              }}
            >
              Discard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function LockedFeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon
            aria-hidden="true"
            size={18}
            strokeWidth={1.5}
            className="text-olive"
          />
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
        </div>
        <Badge variant="secondary" className="text-xs">
          Coming soon
        </Badge>
      </div>
      <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
        {description}
      </p>
    </div>
  );
}

function LinkDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-4xl space-y-8"
      aria-label="Loading link details"
      role="status"
    >
      <div className="h-6 w-28 rounded-md bg-secondary/50 animate-pulse" />
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="h-8 w-64 rounded-md bg-secondary/50 animate-pulse" />
        <div className="flex gap-3">
          <div className="h-5 w-16 rounded-full bg-secondary/50 animate-pulse" />
          <div className="h-5 w-32 rounded-md bg-secondary/50 animate-pulse" />
        </div>
        <div className="h-5 w-96 rounded-md bg-secondary/40 animate-pulse pt-2" />
      </div>
      <div className="rounded-xl border border-border bg-card p-6 space-y-6">
        <div className="h-6 w-32 rounded-md bg-secondary/50 animate-pulse" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="h-10 rounded-md bg-secondary/30 animate-pulse" />
          <div className="h-10 rounded-md bg-secondary/30 animate-pulse" />
          <div className="sm:col-span-2 h-10 rounded-md bg-secondary/30 animate-pulse" />
          <div className="h-10 rounded-md bg-secondary/30 animate-pulse" />
          <div className="h-10 rounded-md bg-secondary/30 animate-pulse" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-28 rounded-xl border border-border bg-card p-5 animate-pulse" />
        <div className="h-28 rounded-xl border border-border bg-card p-5 animate-pulse" />
        <div className="h-28 rounded-xl border border-border bg-card p-5 animate-pulse" />
        <div className="h-28 rounded-xl border border-border bg-card p-5 animate-pulse" />
      </div>
      <span className="sr-only">Loading link details</span>
    </div>
  );
}

