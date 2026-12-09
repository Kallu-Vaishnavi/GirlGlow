import React from 'react';
import { Loader2, Check } from 'lucide-react';
import './Button.css';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'text'
  | 'icon'
  | 'floating'
  | 'destructive';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  success?: boolean;
  successLabel?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  loading = false,
  success = false,
  successLabel = 'Done',
  disabled,
  className = '',
  children,
  ...props
}) => {
  const variantClass = success ? 'gg-btn--success' : `gg-btn--${variant}`;

  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`gg-btn ${variantClass} ${className}`.trim()}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="gg-btn__spinner" aria-hidden="true" />
          <span>Processing...</span>
        </>
      ) : success ? (
        <>
          <Check size={16} aria-hidden="true" />
          <span>{successLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
};
