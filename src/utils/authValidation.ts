import { z } from 'zod';

import { AUTH_VALIDATION_ERRORS } from '@/constants/auth';

export const AUTH_VALIDATION_RULES = {
  minNameLength: 2,
  maxNameLength: 120,
  minPasswordLength: 8,
  maxPasswordBytes: 72,
  otpLength: 6,
  otpPattern: /^\d{6}$/,
} as const;

const utf8ByteLength = (value: string): number => new TextEncoder().encode(value).length;

export const emailSchema = z.string().trim().email(AUTH_VALIDATION_ERRORS.invalidEmail);

export const fullNameSchema = z
  .string()
  .transform((val) => val.trim())
  .refine((val) => val.length > 0, { message: AUTH_VALIDATION_ERRORS.emptyName })
  .refine(
    (val) =>
      val.length >= AUTH_VALIDATION_RULES.minNameLength &&
      val.length <= AUTH_VALIDATION_RULES.maxNameLength,
    { message: AUTH_VALIDATION_ERRORS.nameLength },
  );

export const loginPasswordSchema = z
  .string()
  .min(1, AUTH_VALIDATION_ERRORS.passwordRequired)
  .refine((val) => utf8ByteLength(val) <= AUTH_VALIDATION_RULES.maxPasswordBytes, {
    message: AUTH_VALIDATION_ERRORS.passwordMaxBytes,
  });

export const newPasswordSchema = z
  .string()
  .min(AUTH_VALIDATION_RULES.minPasswordLength, AUTH_VALIDATION_ERRORS.passwordMinLength)
  .refine((val) => utf8ByteLength(val) <= AUTH_VALIDATION_RULES.maxPasswordBytes, {
    message: AUTH_VALIDATION_ERRORS.passwordMaxBytes,
  });

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(AUTH_VALIDATION_RULES.otpPattern, AUTH_VALIDATION_ERRORS.invalidOtp);

export const signInSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export const signUpStep1Schema = z.object({
  name: fullNameSchema,
  email: emailSchema,
});

export const signUpStep2Schema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: AUTH_VALIDATION_ERRORS.passwordMismatch,
    path: ['confirmPassword'],
  });

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: otpCodeSchema,
});

const parseFirstError = <T>(schema: z.ZodType<T>, value: unknown): string | null => {
  const result = schema.safeParse(value);
  if (result.success) {
    return null;
  }
  return result.error.issues[0]?.message ?? AUTH_VALIDATION_ERRORS.genericRequestFailed;
};

export const validateEmail = (email: string): string | null => parseFirstError(emailSchema, email);

export const validateFullName = (name: string): string | null =>
  parseFirstError(fullNameSchema, name);

export const validateLoginPassword = (password: string): string | null =>
  parseFirstError(loginPasswordSchema, password);

export const validateNewPassword = (password: string): string | null =>
  parseFirstError(newPasswordSchema, password);

export const validatePasswordMatch = (password: string, confirmPassword: string): string | null =>
  parseFirstError(signUpStep2Schema, { password, confirmPassword });

export const validateOtpCode = (code: string): string | null =>
  parseFirstError(otpCodeSchema, code);
