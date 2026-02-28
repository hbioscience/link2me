import { z } from 'zod';

export const tipSchema = z.object({
  amount: z
    .number()
    .int()
    .min(100, 'Minimum tip is $1.00')
    .max(50000, 'Maximum tip is $500.00'),
  donorName: z
    .string()
    .max(100, 'Name must be 100 characters or less')
    .optional(),
  donorMessage: z
    .string()
    .max(500, 'Message must be 500 characters or less')
    .optional(),
});

export type TipInput = z.infer<typeof tipSchema>;
