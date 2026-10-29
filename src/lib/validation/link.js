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

export function getAliasRules() {
  return [
    "Between 3 and 32 characters",
    "Letters, numbers, hyphens, and underscores only",
    "Cannot start or end with a hyphen or underscore",
    "Cannot be a reserved word",
  ];
}

export function getAliasRuleStatus(alias) {
  const value = typeof alias === "string" ? alias.trim() : "";
  const lower = value.toLowerCase();

  return [
    {
      text: "Between 3 and 32 characters",
      met:
        value.length >= siteConfig.linkRules.aliasMinLength &&
        value.length <= siteConfig.linkRules.aliasMaxLength,
    },
    {
      text: "Letters, numbers, hyphens, and underscores only",
      met: value.length > 0 && /^[a-zA-Z0-9_-]+$/.test(value),
    },
    {
      text: "Cannot start or end with a hyphen or underscore",
      met: value.length > 0 && !/^[_-]/.test(value) && !/[_-]$/.test(value),
    },
    {
      text: "Cannot be a reserved word",
      met: value.length > 0 && !reservedAliases.includes(lower),
    },
  ];
}

const aliasSchema = z
  .string()
  .trim()
  .min(
    siteConfig.linkRules.aliasMinLength,
    "Alias must be at least 3 characters."
  )
  .max(
    siteConfig.linkRules.aliasMaxLength,
    "Alias cannot exceed 32 characters."
  )
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "Alias can only contain letters, numbers, hyphens, and underscores."
  )
  .refine(
    (value) => !/^[_-]/.test(value),
    "Alias cannot start with a hyphen or underscore."
  )
  .refine(
    (value) => !/[_-]$/.test(value),
    "Alias cannot end with a hyphen or underscore."
  )
  .refine(
    (value) => !reservedAliases.includes(value.toLowerCase()),
    "This alias is reserved."
  );

const optionalAliasSchema = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(aliasSchema.optional());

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

const titleSchema = z
  .string()
  .trim()
  .max(siteConfig.linkRules.titleMaxLength, "Title cannot exceed 120 characters.")
  .transform((value) => value || undefined)
  .optional();

export const createLinkSchema = z.object({
  destination: destinationSchema,
  alias: optionalAliasSchema,
  title: titleSchema,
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
});
