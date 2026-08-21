import { z } from "zod";

const controlChars = /[\u0000-\u001F\u007F]/;

function cleanName(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

export const namingProposalInputSchema = z.object({
  commonName: z
    .string()
    .transform(cleanName)
    .pipe(z.string().min(2, "Common name must be at least 2 characters.").max(80))
    .refine((v) => !controlChars.test(v), "Common name contains invalid control characters.")
    .refine((v) => !/[<>]/.test(v), "Common name cannot contain markup."),
  scientificName: z
    .string()
    .optional()
    .transform((v) => (v ? cleanName(v) : undefined))
    .pipe(z.string().min(2).max(120).optional())
    .refine((v) => !v || !controlChars.test(v), "Scientific-style name contains invalid characters.")
    .refine((v) => !v || !/[<>]/.test(v), "Scientific-style name cannot contain markup."),
  pronunciation: z
    .string()
    .optional()
    .transform((v) => (v ? cleanName(v) : undefined))
    .pipe(z.string().max(160).optional()),
  proposalNote: z
    .string()
    .optional()
    .transform((v) => (v ? v.trim() : undefined))
    .pipe(z.string().max(1000).optional()),
});

export type NamingProposalInput = z.infer<typeof namingProposalInputSchema>;

export const namingRejectionInputSchema = z.object({
  rejectionReason: z.enum([
    "inappropriate_content",
    "misleading_or_impersonating",
    "reserved_terminology",
    "confusing_duplicate",
    "formatting_or_quality",
    "rights_concern",
    "lore_conflict",
    "other",
  ]),
  rejectionFeedback: z.string().trim().min(1).max(1000),
  internalModeratorNote: z.string().trim().max(2000).optional(),
});

export const nameReportInputSchema = z.object({
  category: z.enum([
    "offensive_or_hateful",
    "harassment_or_impersonation",
    "confusing_duplicate",
    "lore_or_reserved_term",
    "rights_concern",
    "explicit_content",
    "other",
  ]),
  details: z.string().trim().min(10).max(2000),
});
