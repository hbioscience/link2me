import { z } from 'zod';

export const seoSchema = z.object({
  seoTitle: z
    .string()
    .max(60, 'SEO title must be 60 characters or fewer'),
  seoDescription: z
    .string()
    .max(160, 'Meta description must be 160 characters or fewer'),
  ogImageUrl: z
    .string()
    .url('Must be a valid URL')
    .or(z.literal('')),
});

export type SEOInput = z.infer<typeof seoSchema>;
