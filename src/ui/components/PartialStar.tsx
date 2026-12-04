import React, { useId } from 'react';

interface PartialStarProps {
  fillPercent: number; // 0..100
  className?: string;
}

export const PartialStar: React.FC<PartialStarProps> = ({
  fillPercent,
  className = 'w-7 h-7',
}) => {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, fillPercent));
  const gradId = `star-fill-${uid}`;
  const isFull = clamped >= 99.9;

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} ${
        isFull ? 'drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]' : ''
      }`}
      aria-label={`Bintang ${Math.round(clamped)}% terisi`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset={`${clamped}%`} stopColor="#fbbf24" />
          <stop offset={`${clamped}%`} stopColor="rgba(15, 23, 42, 0.25)" />
        </linearGradient>
      </defs>
      <polygon
        points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
        fill={`url(#${gradId})`}
        stroke={clamped > 0 ? '#fbbf24' : '#e2e8f0'}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const RedPushPin: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* Drop shadow on corkboard */}
    <ellipse cx="26" cy="40" rx="8" ry="4" fill="rgba(0,0,0,0.48)" />
    {/* Metallic pin needle */}
    <path
      d="M23 28 L25 39 L26.5 28 Z"
      fill="#cbd5e1"
      stroke="#475569"
      strokeWidth="0.8"
    />
    {/* Lower red collar */}
    <ellipse cx="24" cy="24" rx="11.5" ry="7.5" fill="#991b1b" />
    <ellipse cx="24" cy="22.5" rx="11.5" ry="7.2" fill="#dc2626" />
    {/* Pin neck */}
    <path d="M18 14 L30 14 L28 22 L20 22 Z" fill="#b91c1c" />
    {/* Upper red cap */}
    <ellipse cx="24" cy="12.5" rx="9" ry="6.2" fill="#ef4444" />
    <ellipse cx="21.5" cy="10.8" rx="4.2" ry="2.2" fill="#fca5a5" opacity="0.65" />
  </svg>
);
