import type { ReactElement } from 'react';

export type BrandLogoProps = {
  readonly className?: string;
  readonly ariaLabel?: string;
};

export function BrandLogo({ className = 'h-8 w-8', ariaLabel }: BrandLogoProps): ReactElement {
  return (
    <img
      src="/logo.png"
      alt={ariaLabel ?? ''}
      aria-hidden={ariaLabel ? undefined : true}
      className={`object-contain select-none ${className}`}
    />
  );
}
