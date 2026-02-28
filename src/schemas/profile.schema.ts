import { z } from 'zod/v4';

export const slugSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(
    /^[a-z0-9]([a-z0-9-]{0,28}[a-z0-9])?$/,
    'Username can only contain lowercase letters, numbers, and hyphens'
  );

export const profileSchema = z.object({
  title: z.string().max(100, 'Title must be at most 100 characters'),
  bio: z.string().max(500, 'Bio must be at most 500 characters'),
  slug: slugSchema,
});

export type ProfileInput = z.infer<typeof profileSchema>;
