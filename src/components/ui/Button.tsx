import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#164E41] text-white hover:bg-[#0F3A30] shadow-sm hover:shadow-md border border-transparent',
  secondary:
    'bg-[#DCE9DF] text-[#164E41] hover:bg-[#CEE0D2] border border-transparent',
  accent:
    'bg-[#F49B55] text-[#242A27] hover:bg-[#E2863F] shadow-sm hover:shadow-md border border-transparent font-semibold',
  outline:
    'bg-white text-[#242A27] border border-[#DCE1DA] hover:border-[#164E41] hover:text-[#164E41] shadow-2xs',
  ghost:
    'bg-transparent text-[#242A27] hover:bg-[#DCE9DF]/50 border border-transparent',
  danger:
    'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-6 text-base rounded-2xl gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer active:scale-[0.98] disabled:opacity-55 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#164E41] focus-visible:ring-offset-2 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : leftIcon}
        <span>{children}</span>
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
