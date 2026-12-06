import { z } from "zod";
import { siteConfig } from "@/config/site";
import { reservedAliases } from "@/config/reservedAliases";

export { reservedAliases };

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const isValidOptionalFutureDate = (value) => {
  if (!value || !String(value).trim()) return true;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
};

export function toIsoUtcOrNull(localDateTimeValue) {
  if (!localDateTimeValue || !String(localDateTimeValue).trim()) {
    return null;
  }
  const parsed = new Date(localDateTimeValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export function toDateTimeLocalValue(isoUtc) {
  if (!isoUtc) return "";
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const destinationSchema = z
  .string()
  .trim()
  .min(1, "Enter a destination URL.")
  .max(
    siteConfig.linkRules.destinationMaxLength,
    "Destination URL cannot exceed 2048 characters."
  )
  .refine(
    isHttpUrl,
    "Destination URL must start with http:// or https:// and be a valid web address."
  );

const expiresAtSchema = z
  .string()
  .optional()
  .refine(isValidOptionalFutureDate, "Expiration date must be in the future.");

export const createLinkSchema = z.object({
  destination: destinationSchema,
  title: z
    .string()
    .trim()
    .max(
      siteConfig.linkRules.titleMaxLength,
      "Title cannot exceed 120 characters."
    )
    .transform((value) => value || undefined)
    .optional(),
  expiresAt: expiresAtSchema,
});

export const editLinkSchema = z.object({
  destination: destinationSchema,
  title: z
    .string()
    .trim()
    .max(
      siteConfig.linkRules.titleMaxLength,
      "Title cannot exceed 120 characters."
    )
    .optional()
    .or(z.literal("")),
  expiresAt: expiresAtSchema,
});
