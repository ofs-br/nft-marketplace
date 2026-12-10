import { z } from "zod";
import { idSchema, isoDateSchema } from "./common";

const avatarUrlSchema = z.url().or(z.string().startsWith("/")).or(z.literal(""));

/**
 * Public collector profile. `name` is the display name, while the extra
 * collector fields mirror the account screens in the Pencil reference:
 * username, phone, ENS name and the wallet nickname shown next to the avatar.
 */
export const profileSchema = z.object({
  userId: idSchema,
  name: z.string().min(1),
  username: z.string().min(1).optional(),
  email: z.email(),
  phone: z.string().max(32).optional(),
  ensName: z.string().min(1).optional(),
  walletNickname: z.string().min(1).optional(),
  avatarUrl: avatarUrlSchema.optional(),
  bio: z.string().max(280).optional(),
  updatedAt: isoDateSchema.optional(),
});

export type Profile = z.infer<typeof profileSchema>;

export const updateProfileRequestSchema = z.object({
  name: z.string().min(1).optional(),
  username: z.string().min(1).optional(),
  email: z.email().optional(),
  phone: z.string().max(32).optional(),
  ensName: z.string().min(1).optional(),
  walletNickname: z.string().min(1).optional(),
  avatarUrl: avatarUrlSchema.optional(),
  bio: z.string().max(280).optional(),
});

export type UpdateProfileRequest = z.infer<typeof updateProfileRequestSchema>;

export const changePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export type ChangePasswordRequest = z.infer<typeof changePasswordRequestSchema>;
