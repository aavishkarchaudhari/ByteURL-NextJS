"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateProfile, changePassword } from "@/lib/auth/authService";
import { getErrorMessage } from "@/lib/api/errorMessages";
import { PasswordField } from "@/components/auth/password-field";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
});

const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters.")
      .refine(
        (val) => /[a-zA-Z]/.test(val),
        "Password must contain at least one letter."
      )
      .refine(
        (val) => /[0-9]/.test(val),
        "Password must contain at least one number."
      ),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export function ProfileSettingsView({ currentUser }) {
  const [announcement, setAnnouncement] = useState("");

  // Profile form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    setError: setProfileError,
    formState: {
      errors: profileErrors,
      isDirty: isProfileDirty,
      isSubmitting: isProfileSubmitting,
    },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser?.name || "",
    },
  });

  // Password form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    setError: setPasswordError,
    setFocus: setPasswordFocus,
    control: passwordControl,
    formState: {
      errors: passwordErrors,
      isSubmitting: isPasswordSubmitting,
    },
  } = useForm({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const newPasswordValue = useWatch({
    control: passwordControl,
    name: "newPassword",
    defaultValue: "",
  });

  const onProfileSave = async (data) => {
    try {
      await updateProfile({ name: data.name });
      resetProfile({ name: data.name });
      const msg = "Profile updated successfully.";
      toast.success(msg);
      setAnnouncement(msg);
    } catch (err) {
      const msg = getErrorMessage(err);
      setProfileError("name", { message: msg });
      toast.error(msg);
      setAnnouncement(msg);
    }
  };

  const onPasswordSave = async (data) => {
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      resetPassword();
      const msg = "Password updated successfully.";
      toast.success(msg);
      setAnnouncement(msg);
    } catch (err) {
      if (
        err.status === 401 ||
        err.code === "AUTH_INVALID_CREDENTIALS" ||
        err.fieldErrors?.some((f) => f.field === "currentPassword")
      ) {
        setPasswordError("currentPassword", {
          message: "Current password is incorrect.",
        });
        setPasswordFocus("currentPassword");
      } else {
        const msg = getErrorMessage(err);
        setPasswordError("currentPassword", { message: msg });
        toast.error(msg);
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profile settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your personal account details and security credentials.
        </p>
      </header>

      {/* Profile Form */}
      <section
        aria-labelledby="profile-info-heading"
        className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
      >
        <h2
          id="profile-info-heading"
          className="font-heading text-lg font-semibold text-foreground mb-4"
        >
          Profile information
        </h2>

        <form
          onSubmit={handleProfileSubmit(onProfileSave)}
          className="space-y-4 max-w-xl"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="display-name" className="text-xs font-medium">
              Display name
            </Label>
            <Input
              id="display-name"
              {...registerProfile("name")}
              aria-invalid={Boolean(profileErrors.name)}
              aria-describedby={
                profileErrors.name ? "display-name-error" : undefined
              }
              className="h-10 text-sm"
              autoComplete="name"
            />
            {profileErrors.name && (
              <p
                id="display-name-error"
                role="alert"
                className="text-xs text-destructive font-medium mt-1"
              >
                {profileErrors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="account-email" className="text-xs font-medium">
              Email address
            </Label>
            <Input
              id="account-email"
              type="email"
              value={currentUser?.email || "mock.user@example.test"}
              readOnly
              disabled
              className="h-10 text-sm opacity-70 cursor-not-allowed bg-secondary/30"
            />
            <p className="text-xs text-muted-foreground">
              Your email address is managed by your account and cannot be
              changed.
            </p>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={!isProfileDirty || isProfileSubmitting}
              className="min-h-10 px-4 text-xs font-medium"
            >
              {isProfileSubmitting && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Save profile</span>
            </Button>
          </div>
        </form>
      </section>

      {/* Change Password Form */}
      <section
        aria-labelledby="security-heading"
        className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
      >
        <h2
          id="security-heading"
          className="font-heading text-lg font-semibold text-foreground mb-4"
        >
          Change password
        </h2>

        <form
          onSubmit={handlePasswordSubmit(onPasswordSave)}
          className="space-y-4 max-w-xl"
          noValidate
        >
          <PasswordField
            id="current-password"
            label="Current password"
            autoComplete="current-password"
            error={passwordErrors.currentPassword?.message}
            {...registerPassword("currentPassword")}
          />

          <div className="space-y-1">
            <PasswordField
              id="new-password"
              label="New password"
              autoComplete="new-password"
              error={passwordErrors.newPassword?.message}
              {...registerPassword("newPassword")}
            />
            <PasswordStrength password={newPasswordValue} />
          </div>

          <PasswordField
            id="confirm-password"
            label="Confirm new password"
            autoComplete="new-password"
            error={passwordErrors.confirmPassword?.message}
            {...registerPassword("confirmPassword")}
          />

          <div className="pt-2">
            <Button
              type="submit"
              disabled={isPasswordSubmitting}
              className="min-h-10 px-4 text-xs font-medium"
            >
              {isPasswordSubmitting && (
                <Loader2
                  aria-hidden="true"
                  className="mr-2 size-3.5 animate-spin"
                />
              )}
              <span>Update password</span>
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

