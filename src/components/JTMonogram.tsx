interface JTMonogramProps {
  className?: string;
  size?: number;
  variant?: 'dark' | 'light';
}

/**
 * Crisp geometric JT monogram for Built by Jacky.
 * Matches the slate-navy, powder/ice blue, and warm off-white palette.
 */
export function JTMonogram({
  className = '',
  size = 36,
  variant = 'dark',
}: JTMonogramProps) {
  const frameBg = variant === 'dark' ? '#0b1016' : '#f7f4ee';
  const frameStroke = variant === 'dark' ? 'rgba(159, 216, 255, 0.35)' : 'rgba(17, 19, 17, 0.16)';
  const jStroke = variant === 'dark' ? '#f2efe9' : '#0b1016';
  const tStroke = variant === 'dark' ? '#9fd8ff' : '#234e75';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        fill={frameBg}
        stroke={frameStroke}
        strokeWidth="1.25"
      />
      {/* Geometric J */}
      <path
        d="M16 12v11.5c0 2.6-1.8 4.5-4.3 4.5-1.4 0-2.7-.5-3.4-1.3"
        stroke={jStroke}
        strokeWidth="2.6"
        strokeLinecap="square"
      />
      {/* Geometric T */}
      <path
        d="M21.5 12H32M26.75 12v16"
        stroke={tStroke}
        strokeWidth="2.6"
        strokeLinecap="square"
      />
    </svg>
  );
}
