import { z } from "zod";
import { PollStatus } from "../types";

// Auth validation schemas
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  username: z
    .string()
    .min(1, "Username is required")
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Poll validation schemas
export const createPollSchema = z.object({
  title: z
    .string()
    .min(1, "Poll title is required")
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be less than 200 characters"),
  description: z
    .string()
    .max(1000, "Description must be less than 1000 characters")
    .optional(),
  options: z
    .array(
      z.string()
        .min(1, "Option cannot be empty")
        .max(100, "Option must be less than 100 characters")
    )
    .min(2, "Poll must have at least 2 options")
    .max(10, "Poll can have at most 10 options")
    .refine((options) => {
      const uniqueOptions = new Set(options.map(opt => opt.trim().toLowerCase()));
      return uniqueOptions.size === options.length;
    }, "All options must be unique"),
  isPublic: z.boolean().default(true),
  allowMultipleVotes: z.boolean().default(false),
  expiresAt: z
    .date()
    .min(new Date(), "Expiration date must be in the future")
    .optional(),
});

export const updatePollSchema = z.object({
  title: z
    .string()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be less than 200 characters")
    .optional(),
  description: z
    .string()
    .max(1000, "Description must be less than 1000 characters")
    .optional(),
  isPublic: z.boolean().optional(),
  expiresAt: z
    .date()
    .min(new Date(), "Expiration date must be in the future")
    .nullable()
    .optional(),
  status: z.nativeEnum(PollStatus).optional(),
});

export const voteSchema = z.object({
  optionIds: z
    .array(z.string().min(1, "Option ID is required"))
    .min(1, "At least one option must be selected"),
});

// User profile validation schemas
export const updateProfileSchema = z.object({
  firstName: z
    .string()
    .max(50, "First name must be less than 50 characters")
    .optional(),
  lastName: z
    .string()
    .max(50, "Last name must be less than 50 characters")
    .optional(),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be less than 20 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(1, "New password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
  confirmNewPassword: z.string().min(1, "Please confirm your new password"),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords don't match",
  path: ["confirmNewPassword"],
});

// Search and filter schemas
export const pollSearchSchema = z.object({
  search: z.string().optional(),
  status: z.nativeEnum(PollStatus).optional(),
  isPublic: z.boolean().optional(),
  creatorId: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.enum(["createdAt", "updatedAt", "totalVotes", "title"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// Type inference
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type CreatePollFormData = z.infer<typeof createPollSchema>;
export type UpdatePollFormData = z.infer<typeof updatePollSchema>;
export type VoteFormData = z.infer<typeof voteSchema>;
export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
export type PollSearchFormData = z.infer<typeof pollSearchSchema>;
