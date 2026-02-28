import { z } from 'zod/v4';

export const linkSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  url: z.url('Please enter a valid URL').max(2000).optional(),
  link_type: z.enum(['url', 'social', 'email', 'phone', 'location', 'file', 'header']),
  icon: z.string().optional(),
});

export type LinkInput = z.infer<typeof linkSchema>;
