"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { can } from "@/config/permissions";
import { workspaceService } from "@/lib/workspaces/workspaceService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const inviteSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  role: z.enum(["Admin", "Member", "Viewer"], {
    required_error: "Please select a role.",
  }),
});

export function InviteMemberDialog({
  workspaceId,
  currentUserRole,
  onInviteSuccess,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const canManageOwner = can(currentUserRole, "members.manageOwner");

  const allowedRoles = canManageOwner
    ? ["Admin", "Member", "Viewer"]
    : ["Member", "Viewer"];

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
      role: "Member",
    },
  });

  const onSubmit = async (data) => {
    if (!workspaceId) return;
    try {
      await workspaceService.inviteMember(workspaceId, {
        email: data.email,
        role: data.role,
      });
      toast.success(`Invitation sent to ${data.email}.`);
      reset();
      setIsOpen(false);
      onInviteSuccess?.();
    } catch (err) {
      if (err.status === 409 || err.code === "CONFLICT") {
        setError("email", {
          message:
            "This email is already a member or has a pending invitation.",
        });
        setFocus("email");
      } else {
        const msg = getErrorMessage(err);
        setError("email", { message: msg });
        toast.error(msg);
      }
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          reset();
        }
      }}
    >
      <DialogTrigger
        render={
          <Button className="inline-flex min-h-10 items-center gap-2 text-xs font-medium">
            <UserPlus aria-hidden="true" size={15} strokeWidth={1.5} />
            <span>Invite member</span>
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite teammate</DialogTitle>
          <DialogDescription>
            Send an email invitation to collaborate on your links in this
            workspace.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="invite-email" className="text-xs font-medium">
              Email address
            </Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="colleague@example.com"
              {...register("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "invite-email-error" : undefined}
              className="h-10 text-sm"
              autoComplete="off"
            />
            {errors.email && (
              <p
                id="invite-email-error"
                role="alert"
                className="text-xs text-destructive font-medium mt-1"
              >
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="invite-role" className="text-xs font-medium">
              Role
            </Label>
            <Controller
              name="role"
              control={control}
              render={({ field }) => (
                <select
                  id="invite-role"
                  {...field}
                  className="h-10 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {allowedRoles.map((role) => (
                    <option key={role} value={role} className="bg-popover text-foreground">
                      {role}
                    </option>
                  ))}
                </select>
              )}
            />
            {errors.role && (
              <p role="alert" className="text-xs text-destructive font-medium mt-1">
                {errors.role.message}
              </p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
              className="min-h-10 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="min-h-10 text-xs font-medium"
            >
              {isSubmitting && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Send invitation</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

