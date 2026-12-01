import { z } from "zod";
import { idSchema, isoDateSchema } from "./common";

export const profileSchema = z.object({
  userId: idSchema,
  name: z.string().min(1),
  email: z.email(),
  avatarUrl: z.url().or(z.string().startsWith("/")).optional(),
  bio: z.string().max(280).optional(),
  updatedAt: isoDateSchema.optional(),
});

export type Profile = z.infer<typeof profileSchema>;

export const updateProfileRequestSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  avatarUrl: z.url().or(z.string().startsWith("/")).optional(),
  bio: z.string().max(280).optional(),
});

export type UpdateProfileRequest = z.infer<typeof updateProfileRequestSchema>;

export const changePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
