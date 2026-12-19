import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().min(3, "Identifier must be at least 3 characters long."),
  password: z.string().min(3, "Password must be at least 6 characters long."),
});

export type LoginRequest = z.infer<typeof loginSchema>;

export const signupSchema = z.object({
  verificationCode: z.string().length(6, "Verification code must be 6 characters long."),
  name: z.string().min(3, "Name must be at least 3 characters long."),
  username: z.string().min(3, "Username must be at least 3 characters long."),
  email: z.email("Invalid email address."),
  password: z.string().min(3, "Password must be at least 3 characters long."),
});

export type SignupRequest = z.infer<typeof signupSchema>;

export const emailSchema = z.object({
  email: z.email("Invalid email address."),
});

export type EmailRequest = z.infer<typeof emailSchema>;

export const NoteModifySchema = z.object({
  content: z.string(),
  preview: z.string(),
});

export type NoteModifyRequest = z.infer<typeof NoteModifySchema>;

export const passwordResetSendSchema = z.object({
  email: z.email("Invalid email address."),
});

export type PasswordResetSendRequest = z.infer<typeof passwordResetSendSchema>;

export const passwordResetCheckSchema = z.object({
  email: z.email("Invalid email address."),
  verificationCode: z.string().length(6, "Verification code must be 6 characters long."),
});

export type PasswordResetCheckRequest = z.infer<typeof passwordResetCheckSchema>;

export const passwordResetSchema = z.object({
  email: z.email("Invalid email address."),
  verificationCode: z.string().length(6, "Verification code must be 6 characters long."),
  newPassword: z.string().min(6, "Password must be at least 6 characters long."),
});

export type PasswordResetRequest = z.infer<typeof passwordResetSchema>;

export const EventModifySchema = z.object({
  title: z.string().min(1, "Title is required."),
  description: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  start: z.string().datetime("Invalid start date format."),
  end: z.string().datetime("Invalid end date format."),
  eventType: z.enum(["EVENT", "BIRTHDAY", "MEETING", "TASK", "OTHER"]),
  eventRepeat: z.enum(["NONE", "YEARLY", "MONTHLY", "WEEKLY"]),
});

export type EventModifyRequest = z.infer<typeof EventModifySchema>;
