import { z } from "zod";
import { siteConfig } from "@/config/site";

export const reservedAliases = siteConfig.linkRules.reservedAliases;

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const aliasSchema = z
  .string()
  .trim()
  .min(siteConfig.linkRules.aliasMinLength, "Alias is too short.")
  .max(siteConfig.linkRules.aliasMaxLength, "Alias is too long.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens."
  )
  .refine(
    (value) => !reservedAliases.includes(value),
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
    "Destination URL is too long."
  )
  .refine(isHttpUrl, "Enter a valid http or https URL.");

const titleSchema = z
  .string()
  .trim()
  .max(siteConfig.linkRules.titleMaxLength, "Title is too long.")
  .transform((value) => value || undefined);

const tagsSchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Tag cannot be empty.")
      .max(siteConfig.linkRules.tagMaxLength, "Tag is too long.")
  )
  .max(siteConfig.linkRules.tagsMaxCount, "Too many tags.")
  .default([]);

export const createLinkSchema = z.object({
  destination: destinationSchema,
  alias: optionalAliasSchema,
  title: titleSchema,
  tags: tagsSchema,
});

export const editLinkSchema = z.object({
  destination: destinationSchema,
  title: titleSchema,
  tags: tagsSchema,
  status: z.enum(["active", "archived"]),
});
