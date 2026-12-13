import { z } from 'zod';

export const AUTH_ERRORS = {
  usernameRequired: 'Enter your username.',
  usernameShort: 'Username must be at least 3 characters.',
  usernameFormat: 'Use letters, numbers and underscores only.',
  passwordRequired: 'Enter your password.',
  passwordShort: 'Password must be at least 6 characters.',
  newPasswordShort: 'Use at least 8 characters.',
  newPasswordMix: 'Include at least one letter and one number.',
  nameRequired: 'Enter your name.',
  nameShort: 'Name must be at least 2 characters.',
  emailRequired: 'Enter your email address.',
  emailInvalid: 'Enter a valid email address, like you@example.com.',
  confirmRequired: 'Re-enter your password.',
  confirmMismatch: 'The passwords do not match.',
} as const;

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, AUTH_ERRORS.usernameRequired)
    .min(3, AUTH_ERRORS.usernameShort),
  password: z
    .string()
    .min(1, AUTH_ERRORS.passwordRequired)
    .min(6, AUTH_ERRORS.passwordShort),
});

const name = z
  .string()
  .trim()
  .min(1, AUTH_ERRORS.nameRequired)
  .min(2, AUTH_ERRORS.nameShort);

export const registerSchema = z
  .object({
    firstName: name,
    lastName: name,
    username: z
      .string()
      .trim()
      .min(1, AUTH_ERRORS.usernameRequired)
      .min(3, AUTH_ERRORS.usernameShort)
      .regex(/^[A-Za-z0-9_]+$/, AUTH_ERRORS.usernameFormat),
    email: z
      .string()
      .trim()
      .min(1, AUTH_ERRORS.emailRequired)
      .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, AUTH_ERRORS.emailInvalid),
    password: z
      .string()
      .min(1, AUTH_ERRORS.passwordRequired)
      .min(8, AUTH_ERRORS.newPasswordShort)
      .regex(/[A-Za-z]/, AUTH_ERRORS.newPasswordMix)
      .regex(/[0-9]/, AUTH_ERRORS.newPasswordMix),
    confirmPassword: z.string().min(1, AUTH_ERRORS.confirmRequired),
  })
  .refine(values => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: AUTH_ERRORS.confirmMismatch,
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;

export const DEMO_ACCOUNT: LoginForm = { username: 'emilys', password: 'emilyspass' };
