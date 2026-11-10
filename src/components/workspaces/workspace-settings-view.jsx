"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";
import { can } from "@/config/permissions";
import { useWorkspace } from "@/lib/workspaces/workspace-context";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import { logout } from "@/lib/auth/authService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const renameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Workspace name must be at least 2 characters.")
    .max(60, "Workspace name must be 60 characters or fewer."),
});

export function WorkspaceSettingsView() {
  const router = useRouter();
  const { currentWorkspace, role, refreshWorkspaces, isLoading } =
    useWorkspace();

  const [announcement, setAnnouncement] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const canRename = can(role, "workspace.rename");
  const canDelete = can(role, "workspace.delete");

  const freePlan = siteConfig.plans?.list?.find((p) => p.id === "free");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    resolver: zodResolver(renameSchema),
    defaultValues: {
      name: currentWorkspace?.name || "",
    },
  });

  useEffect(() => {
    if (currentWorkspace?.name) {
      reset({ name: currentWorkspace.name });
    }
  }, [currentWorkspace?.name, reset]);

  const onRenameSubmit = async (data) => {
    if (!currentWorkspace?.id) return;
    try {
      await workspaceService.updateWorkspace(currentWorkspace.id, {
        name: data.name,
      });
      await refreshWorkspaces();
      reset({ name: data.name });
      const successMessage = "Workspace renamed successfully.";
      toast.success(successMessage);
      setAnnouncement(successMessage);
    } catch (err) {
      const msg = getErrorMessage(err);
      setError("name", { message: msg });
      toast.error(msg);
      setAnnouncement(msg);
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!currentWorkspace?.id) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await workspaceService.deleteWorkspace(currentWorkspace.id, {
        confirmation: deleteConfirmationInput,
      });
      toast.success("Workspace deleted.");
      setIsDeleteDialogOpen(false);
      await logout();
      router.push(siteConfig.routes.login);
    } catch (err) {
      const msg = getErrorMessage(err);
      setDeleteError(msg);
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div
        className="mx-auto w-full max-w-4xl space-y-6"
        aria-busy="true"
        aria-label="Loading workspace settings"
      >
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Workspace settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your workspace identity and subscription details.
        </p>
      </header>

      {!canRename && (
        <div className="rounded-xl border border-border/80 bg-secondary/40 p-4 text-xs text-muted-foreground">
          You have view-only access.
        </div>
      )}

      <section
        aria-labelledby="general-settings-heading"
        className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
      >
        <h2
          id="general-settings-heading"
          className="font-heading text-lg font-semibold text-foreground mb-4"
        >
          General
        </h2>

        {canRename ? (
          <form
            onSubmit={handleSubmit(onRenameSubmit)}
            className="space-y-4 max-w-xl"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="workspace-name" className="text-xs font-medium">
                Workspace name
              </Label>
              <Input
                id="workspace-name"
                {...register("name")}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "workspace-name-error" : undefined
                }
                className="h-10 text-sm"
              />
              {errors.name && (
                <p
                  id="workspace-name-error"
                  role="alert"
                  className="text-xs text-destructive mt-1 font-medium"
                >
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={!isDirty || isSubmitting}
                className="min-h-10 px-4 text-xs font-medium"
              >
                {isSubmitting && (
                  <Loader2
                    aria-hidden="true"
                    className="mr-2 size-3.5 animate-spin"
                  />
                )}
                <span>Save changes</span>
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Workspace name
            </span>
            <p className="text-sm font-medium text-foreground">
              {currentWorkspace?.name || "Sample workspace"}
            </p>
          </div>
        )}
      </section>

      <section
        aria-labelledby="workspace-details-heading"
        className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
      >
        <h2
          id="workspace-details-heading"
          className="font-heading text-lg font-semibold text-foreground mb-4"
        >
          Workspace details
        </h2>

        <div className="divide-y divide-border/60">
          <div className="py-3.5 first:pt-0">
            <span className="text-xs font-medium text-muted-foreground">
              Workspace slug
            </span>
            <p className="font-mono text-sm font-semibold text-foreground mt-0.5">
              {currentWorkspace?.slug || "sample-workspace"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              The slug is managed by the server.
            </p>
          </div>

          <div className="py-3.5">
            <span className="text-xs font-medium text-muted-foreground">
              Plan
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-sm font-medium text-foreground">
                {freePlan?.name || "Free"}
              </p>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground border border-border/60">
                Active
              </span>
            </div>
          </div>

          <div className="py-3.5 last:pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              Plan limits
            </span>
            <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border/60 bg-secondary/20 p-2.5">
                <dt className="text-muted-foreground">Active links</dt>
                <dd className="font-semibold text-foreground mt-0.5">
                  {freePlan?.activeLinks || 50} links
                </dd>
              </div>
              <div className="rounded-lg border border-border/60 bg-secondary/20 p-2.5">
                <dt className="text-muted-foreground">Custom domains</dt>
                <dd className="font-semibold text-foreground mt-0.5">
                  Roadmap
                </dd>
              </div>
              <div className="rounded-lg border border-border/60 bg-secondary/20 p-2.5">
                <dt className="text-muted-foreground">Team collaboration</dt>
                <dd className="font-semibold text-foreground mt-0.5">
                  Full team access
                </dd>
              </div>
              <div className="rounded-lg border border-border/60 bg-secondary/20 p-2.5">
                <dt className="text-muted-foreground">Detailed analytics</dt>
                <dd className="font-semibold text-foreground mt-0.5">
                  Roadmap
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {canDelete && (
        <section
          aria-labelledby="danger-zone-heading"
          className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              aria-hidden="true"
              size={20}
              className="text-destructive shrink-0 mt-0.5"
            />
            <div className="flex-1 space-y-1">
              <h2
                id="danger-zone-heading"
                className="font-heading text-lg font-semibold text-destructive"
              >
                Danger zone
              </h2>
              <p className="text-xs text-muted-foreground">
                Permanently delete this workspace and all associated links. This
                action cannot be undone.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-destructive/20 flex justify-end">
            <AlertDialog
              open={isDeleteDialogOpen}
              onOpenChange={(open) => {
                setIsDeleteDialogOpen(open);
                if (!open) {
                  setDeleteConfirmationInput("");
                  setDeleteError(null);
                }
              }}
            >
              <AlertDialogTrigger
                render={
                  <Button
                    variant="destructive"
                    className="min-h-10 text-xs font-medium"
                  >
                    Delete workspace
                  </Button>
                }
              />
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete workspace</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action is permanent and cannot be undone. All shortened
                    links will stop routing. To confirm, please type{" "}
                    <strong className="text-foreground font-semibold">
                      {currentWorkspace?.name}
                    </strong>{" "}
                    below:
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="space-y-2 py-2">
                  <Label
                    htmlFor="confirm-workspace-name"
                    className="text-xs font-medium"
                  >
                    Workspace name confirmation
                  </Label>
                  <Input
                    id="confirm-workspace-name"
                    value={deleteConfirmationInput}
                    onChange={(e) => setDeleteConfirmationInput(e.target.value)}
                    placeholder={currentWorkspace?.name}
                    className="h-10 text-sm"
                    autoComplete="off"
                  />
                  {deleteError && (
                    <p
                      role="alert"
                      className="text-xs text-destructive font-medium mt-1"
                    >
                      {deleteError}
                    </p>
                  )}
                </div>

                <AlertDialogFooter>
                  <AlertDialogCancel
                    autoFocus
                    disabled={isDeleting}
                    className="min-h-10 text-xs"
                  >
                    Cancel
                  </AlertDialogCancel>
                  <Button
                    variant="destructive"
                    disabled={
                      deleteConfirmationInput !== currentWorkspace?.name ||
                      isDeleting
                    }
                    onClick={handleDeleteWorkspace}
                    className="min-h-10 text-xs font-medium"
                  >
                    {isDeleting && (
                      <Loader2
                        aria-hidden="true"
                        className="mr-2 size-3.5 animate-spin"
                      />
                    )}
                    <span>Delete workspace</span>
                  </Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      )}
    </div>
  );
}

