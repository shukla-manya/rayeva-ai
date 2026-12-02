import { z } from "zod";

export const PRIMARY_CATEGORIES = [
  "Food & Beverage",
  "Personal Care",
  "Home & Kitchen",
  "Packaging",
  "Office & Stationery",
  "Fashion & Textiles",
  "Cleaning & Hygiene",
  "Other",
] as const;

export const categoryTagInputSchema = z.object({
  name: z.string().min(1, "Product name is required").max(200),
  description: z.string().max(2000).optional(),
});

export const categoryTagOutputSchema = z.object({
  primaryCategory: z.enum(PRIMARY_CATEGORIES),
  subCategory: z.string().min(1).max(100),
  seoTags: z.array(z.string().max(80)).min(5).max(10),
  sustainabilityFilters: z.array(z.string().max(50)).min(1).max(15),
});

export const proposalInputSchema = z.object({
  budgetLimit: z.number().positive("Budget must be positive"),
  preferences: z.string().max(1000).optional(),
  useCase: z.string().max(500).optional(),
});

export const proposalProductItemSchema = z.object({
  productName: z.string(),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
  totalPrice: z.number().min(0),
  sustainabilityNotes: z.string().optional(),
});

export const proposalOutputSchema = z.object({
  suggestedMix: z.array(proposalProductItemSchema).min(1),
  budgetAllocation: z.record(z.number().min(0)),
  totalEstimatedCost: z.number().min(0),
  impactSummary: z.object({
    headline: z.string(),
    bullets: z.array(z.string()).min(1).max(8),
  }),
});

export type CategoryTagInput = z.infer<typeof categoryTagInputSchema>;
export type CategoryTagOutput = z.infer<typeof categoryTagOutputSchema>;
export type ProposalInput = z.infer<typeof proposalInputSchema>;
export type ProposalOutput = z.infer<typeof proposalOutputSchema>;
