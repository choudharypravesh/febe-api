import { z } from 'zod';

const UserId = z.string().uuid();

export const AccountSettings = {
  UserParams: z.object({ userId: UserId }),
  ResourceParams: z.object({
    userId: UserId,
    id: z.string().uuid(),
  }),
  ProfileUpdate: z.object({
    fullName: z.string().trim().min(1).max(120),
    email: z.string().email(),
    username: z
      .string()
      .trim()
      .min(2)
      .max(50)
      .regex(/^[a-z0-9_.-]+$/i),
    avatarUrl: z.string().url().nullable().optional(),
  }),
  NotificationPreferences: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      description: z.string(),
      enabled: z.boolean(),
    })
  ),
  ApiKeyCreate: z.object({
    name: z.string().trim().min(1).max(100),
  }),
  WebhookCreate: z.object({
    name: z.string().trim().min(1).max(100),
    url: z.string().url(),
    events: z.array(z.string().min(1)).min(1),
  }),
};
