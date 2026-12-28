interface RegistrationMotifProps {
  className?: string;
  strokeColor?: string;
  accentColor?: string;
  variant?: 'hero' | 'stage' | 'corner';
}

/**
 * Ownable coded drafting motif for Built by Jacky:
 * calibrated registration crosshairs, partial orbital arc, and hairline sightlines.
 * Generated purely in inline SVG so it scales crisply on any background.
 */
export function RegistrationMotif({
  className = '',
  strokeColor = 'rgba(242, 239, 233, 0.2)',
  accentColor = 'var(--signal)',
  variant = 'hero',
}: RegistrationMotifProps) {
  if (variant === 'corner') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={`pointer-events-none h-5 w-5 ${className}`}
      >
        <path d="M12 2v20M2 12h20" stroke={strokeColor} strokeWidth="1" />
        <circle cx="12" cy="12" r="2.2" fill={accentColor} />
      </svg>
    );
  }

  if (variant === 'stage') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 700"
        preserveAspectRatio="none"
        fill="none"
        className={`pointer-events-none ${className}`}
      >
        {/* Outer architectural crop marks */}
        <path d="M22 44V22H44" stroke={strokeColor} strokeWidth="1.2" />
        <path d="M1178 44V22H1156" stroke={strokeColor} strokeWidth="1.2" />
        <path d="M22 656V678H44" stroke={strokeColor} strokeWidth="1.2" />
        <path d="M1178 656V678H1156" stroke={strokeColor} strokeWidth="1.2" />
        {/* Hairline cross calibration axis */}
        <line x1="0" y1="350" x2="18" y2="350" stroke={accentColor} strokeWidth="1.2" />
        <line x1="1182" y1="350" x2="1200" y2="350" stroke={accentColor} strokeWidth="1.2" />
      </svg>
    );
  }

  // Hero monumental sightline reticle intersecting the overlapping display type
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={`pointer-events-none ${className}`}
    >
      {/* Sweeping calibrated drafting arc */}
      <circle
        cx="1090"
        cy="390"
        r="340"
        stroke={strokeColor}
        strokeWidth="1"
        strokeDasharray="6 10"
      />
      <circle
        cx="1090"
        cy="390"
        r="210"
        stroke={strokeColor}
        strokeWidth="0.9"
      />
      {/* Sightline datum intersecting headline */}
      <line x1="0" y1="560" x2="1440" y2="560" stroke={strokeColor} strokeWidth="0.9" />
      <line x1="1090" y1="0" x2="1090" y2="900" stroke={strokeColor} strokeWidth="0.8" />
      {/* Precision registration ticks */}
      <g stroke={accentColor} strokeWidth="1.4">
        <path d="M1080 560h20M1090 550v20" />
        <circle cx="1090" cy="390" r="3.5" fill={accentColor} stroke="none" />
      </g>
      {/* Edge corner ticks */}
      <path d="M44 106V88H62" stroke={strokeColor} strokeWidth="1.1" />
      <path d="M1396 812V830H1378" stroke={strokeColor} strokeWidth="1.1" />
    </svg>
  );
}
