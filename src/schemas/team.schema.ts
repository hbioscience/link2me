import { z } from 'zod/v4';

export const createTeamSchema = z.object({
  name: z
    .string()
    .min(2, 'Team name must be at least 2 characters')
    .max(50, 'Team name must be at most 50 characters'),
});

export const inviteMemberSchema = z.object({
  email: z.email('Please enter a valid email address'),
  role: z.enum(['admin', 'editor', 'viewer']),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
