interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  tone?: 'dark' | 'light';
}

export function Logo({ size = 'md', showText = true, tone = 'dark' }: LogoProps) {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
  };
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const shieldFill = tone === 'light' ? '#FFFFFF' : '#166534';
  const leafFill = tone === 'light' ? '#166534' : '#22C55E';
  const veinStroke = tone === 'light' ? '#22C55E' : '#F0FDF4';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M18 3L6 7.8V16.8C6 24.4 11.1 30.8 18 33C24.9 30.8 30 24.4 30 16.8V7.8L18 3Z"
          fill={shieldFill}
        />
        <path
          d="M18 25.5C22.4 24.2 24.8 19.9 24.2 12.6C17.4 12.5 13 15.8 12.6 20.6C12.4 23.1 14.3 25 18 25.5Z"
          fill={leafFill}
        />
        <path
          d="M14.2 24.8C16.1 21.4 18.6 18.4 22.1 15.3"
          stroke={veinStroke}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span
          className={`${textSizes[size]} font-semibold tracking-tight ${
            tone === 'light' ? 'text-white' : 'text-slate-900'
          }`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SafeZam
        </span>
      )}
    </span>
  );
}
