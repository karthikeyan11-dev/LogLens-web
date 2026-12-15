export type AppTheme = {
  readonly colors: {
    readonly canvas: string;
    readonly surface: string;
    readonly surfaceElevated: string;
    readonly ink: string;
    readonly inkMuted: string;
    readonly inkSubtle: string;
    readonly brand: string;
    readonly brandHover: string;
    readonly brandMuted: string;
    readonly brandInk: string;
    readonly hairline: string;
    readonly lightCanvas: string;
    readonly lightSurface: string;
    readonly lightInk: string;
    readonly lightInkMuted: string;
    readonly lightHairline: string;
    readonly danger: string;
    readonly success: string;
  };
  readonly fonts: {
    readonly body: string;
    readonly code: string;
  };
};

export const APP_THEME: AppTheme = {
  colors: {
    canvas: 'var(--color-bg-canvas)',
    surface: 'var(--color-bg-surface)',
    surfaceElevated: 'var(--color-bg-surface-elevated)',
    ink: 'var(--color-text-primary)',
    inkMuted: 'var(--color-text-secondary)',
    inkSubtle: 'var(--color-text-muted)',
    brand: 'var(--color-accent)',
    brandHover: 'var(--color-accent-hover)',
    brandMuted: 'var(--color-accent-muted)',
    brandInk: 'var(--color-accent-ink)',
    hairline: 'var(--color-border-subtle)',
    lightCanvas: 'var(--color-light-bg)',
    lightSurface: 'var(--color-light-surface)',
    lightInk: 'var(--color-light-text)',
    lightInkMuted: 'var(--color-light-text-muted)',
    lightHairline: 'var(--color-light-border)',
    danger: 'var(--color-status-danger)',
    success: 'var(--color-status-success)',
  },
  fonts: {
    body: 'var(--font-family-sans)',
    code: 'var(--font-family-mono)',
  },
};
