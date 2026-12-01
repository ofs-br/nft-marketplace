import { z } from "zod";
import { idSchema, isoDateSchema } from "./common";

export const userSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  email: z.email(),
  avatarUrl: z.url().or(z.string().startsWith("/")).optional(),
  createdAt: isoDateSchema,
});

export type User = z.infer<typeof userSchema>;

export const sessionSchema = z.object({
  token: z.string().min(1),
  userId: idSchema,
  expiresAt: isoDateSchema,
});

export type Session = z.infer<typeof sessionSchema>;

export const sessionResponseSchema = z.object({
  user: userSchema,
  expiresAt: isoDateSchema,
});

export type SessionResponse = z.infer<typeof sessionResponseSchema>;

export const signupRequestSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
});

export type SignupRequest = z.infer<typeof signupRequestSchema>;

export const loginRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const authResponseSchema = z.object({
  user: userSchema,
  session: sessionSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const logoutResponseSchema = z.object({ ok: z.literal(true) });
export type LogoutResponse = z.infer<typeof logoutResponseSchema>;
