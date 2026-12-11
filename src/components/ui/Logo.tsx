import { Link } from 'react-router-dom';

interface LogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ variant = 'dark', showTagline = false, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#164E41]';
  const subColor = variant === 'light' ? 'text-white/75' : 'text-[#5B6560]';

  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#164E41] rounded-xl"
      aria-label="Roamly Home"
    >
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl bg-[#164E41] text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M14 3.5C9.305 3.5 5.5 7.305 5.5 12C5.5 18.1 14 24.5 14 24.5C14 24.5 22.5 18.1 22.5 12C22.5 7.305 18.695 3.5 14 3.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="11.75" r="2.8" fill="#F49B55" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className={`font-display font-bold tracking-tight leading-none ${textSize} ${textColor}`}>
          Roamly
        </span>
        {showTagline && (
          <span className={`mt-1 text-[11px] font-medium tracking-wide ${subColor}`}>
            Discover places. Create memories.
          </span>
        )}
      </div>
    </Link>
  );
}
