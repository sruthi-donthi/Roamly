import React from 'react';
import { AlertCircle, Compass, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function LoadingCardGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-[#E6EAE4] bg-white p-3 shadow-xs"
        >
          <div className="h-52 w-full animate-pulse rounded-xl bg-[#E8EDE9]" />
          <div className="mt-4 space-y-2.5 px-1 pb-2">
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 animate-pulse rounded-md bg-[#E8EDE9]" />
              <div className="h-4 w-12 animate-pulse rounded-md bg-[#E8EDE9]" />
            </div>
            <div className="h-5 w-3/4 animate-pulse rounded-md bg-[#E8EDE9]" />
            <div className="h-4 w-full animate-pulse rounded-md bg-[#F0F3EF]" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D3DCD5] bg-white/80 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DCE9DF] text-[#164E41]">
        {icon || <Compass className="h-7 w-7" />}
      </div>
      <h3 className="font-display text-xl font-semibold text-[#242A27]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5B6560]">{description}</p>
      {actionLabel && onAction && (
        <Button className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this content right now. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-red-50/60 px-6 py-14 text-center"
      role="alert"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="font-display text-lg font-semibold text-[#242A27]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#5B6560]">{description}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}
