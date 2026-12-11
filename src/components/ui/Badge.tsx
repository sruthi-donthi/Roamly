import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'sage' | 'primary' | 'accent' | 'neutral' | 'outline';
  className?: string;
}

const BADGE_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  sage: 'bg-[#DCE9DF] text-[#164E41]',
  primary: 'bg-[#164E41] text-white',
  accent: 'bg-[#FEF0E4] text-[#B85D19] border border-[#F49B55]/30',
  neutral: 'bg-[#F2F4F1] text-[#49524D]',
  outline: 'bg-white/90 text-[#242A27] border border-[#DCE1DA]',
};

export function Badge({ children, variant = 'sage', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium tracking-tight ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
