export type UserRole = 'USER' | 'SUPER_ADMIN';

export type UserProfile = {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: UserRole;
  readonly isActive: boolean;
  readonly lastLoginAt: string | null;
  readonly createdAt: string;
};

export type AuthResponse = {
  readonly token: string;
  readonly user: UserProfile;
};

export type LoginPayload = {
  readonly email: string;
  readonly password: string;
};

export type RegisterPayload = {
  readonly email: string;
  readonly name: string;
  readonly password: string;
};

export type CheckEmailPayload = {
  readonly email: string;
};

export type ForgotPasswordPayload = {
  readonly email: string;
};

export type VerifyOtpPayload = {
  readonly email: string;
  readonly otp: string;
};

export type ResetPasswordPayload = {
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
};

export type MessageResponse = {
  readonly message: string;
};
