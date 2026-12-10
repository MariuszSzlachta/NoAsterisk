import { z } from 'zod';

export const profileResponseSchema = z
  .strictObject({
    id: z.string(),
    email: z.string(),
    displayName: z.string().optional(),
    role: z.enum(['Superuser', 'Member']),
    workspaceId: z.string(),
    createdAt: z.string(),
    preferences: z.strictObject({
      currency: z.string(),
      dateFormat: z.string(),
      language: z.string(),
      theme: z.string(),
      homePage: z.string(),
    }),
  })
  .transform(
    ({
      id,
      email,
      displayName,
      role,
      workspaceId,
      createdAt,
      preferences,
    }) => ({
      id,
      email,
      displayName,
      role,
      workspaceId,
      createdAt,
      preferences,
    }),
  );
