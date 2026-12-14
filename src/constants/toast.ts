export const TOAST_CONFIG = {
  defaultDurationMs: 4500,
  maxVisible: 4,
  swipeDismissThresholdPx: 72,
} as const;

export const TOAST_COPY = {
  regionAriaLabel: 'Notifications',
  dismissAriaLabel: 'Dismiss notification',
} as const;

export const TOAST_MESSAGES = {
  signInSuccess: 'Signed in successfully.',
  signUpSuccess: 'Account created successfully.',
  otpVerifiedSuccess: 'Verification code verified.',
  passwordResetSuccess: 'Password reset successfully. Please sign in.',
  signedOutSuccess: 'Signed out successfully.',
  userActivatedSuccess: 'User account activated.',
  userDeactivatedSuccess: 'User account deactivated.',
} as const;
