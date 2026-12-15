import { Eye, EyeOff } from 'lucide-react';
import type { ChangeEvent, ReactElement, ReactNode } from 'react';

import { AppButton } from '@/components/common/AppButton';

export type AuthUnderlineInputProps = {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly required?: boolean;
  readonly type: 'text' | 'email' | 'password';
  readonly value: string;
  readonly placeholder: string;
  readonly autoComplete?: string;
  readonly disabled?: boolean;
  readonly maxLength?: number;
  readonly leadingIcon?: ReactNode;
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly showToggle?: boolean;
  readonly isPasswordVisible?: boolean;
  readonly toggleLabel?: string;
  readonly onToggleVisibility?: () => void;
};

export function AuthUnderlineInput({
  id,
  name,
  label,
  required = false,
  type,
  value,
  placeholder,
  autoComplete,
  disabled = false,
  maxLength,
  leadingIcon,
  onChange,
  showToggle = false,
  isPasswordVisible = false,
  toggleLabel,
  onToggleVisibility,
}: AuthUnderlineInputProps): ReactElement {
  const resolvedType = showToggle && isPasswordVisible ? 'text' : type;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-light-ink block text-base font-semibold">
        {label}
        {required ? <span className="text-danger ml-0.5">*</span> : null}
      </label>
      <div className="border-light-hairline focus-within:border-light-ink focus-within:bg-light-surface/60 relative flex items-center rounded-t-md border-b-[1.5px] transition-colors">
        {leadingIcon ? (
          <span className="text-light-ink-muted pointer-events-none pl-1.5">{leadingIcon}</span>
        ) : null}
        <input
          id={id}
          name={name}
          type={resolvedType}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          maxLength={maxLength}
          onChange={onChange}
          className={`text-light-ink caret-light-ink placeholder:text-light-ink-muted h-14 w-full bg-transparent text-base outline-none [color-scheme:light] disabled:opacity-60 ${
            leadingIcon ? 'pl-3' : 'pl-1.5'
          } ${showToggle ? 'pr-10' : 'pr-1.5'}`}
        />
        {showToggle && onToggleVisibility ? (
          <AppButton
            variant="icon"
            ariaLabel={toggleLabel}
            onClick={onToggleVisibility}
            className="absolute right-2 p-1.5"
          >
            {isPasswordVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </AppButton>
        ) : null}
      </div>
    </div>
  );
}
