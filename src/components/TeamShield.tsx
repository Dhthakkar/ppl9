import React from 'react';
import { Team } from '../types';

interface Props {
  team: Team;
  size?: number;
}

export const TeamShield: React.FC<Props> = ({ team, size = 40 }) => {
  const [c1, c2] = team.colors;
  const gradId = `shield-${team.id}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 drop-shadow-md" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <path d="M32 4 L56 14 V32 C56 46 45 56 32 60 C19 56 8 46 8 32 V14 Z" fill={`url(#${gradId})`} stroke="#FBBF24" strokeWidth="2.5" />
      <path d="M32 10 L50 18 V32 C50 42 42 50 32 54 C22 50 14 42 14 32 V18 Z" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
      <text x="32" y="37" textAnchor="middle" fill="#FFFFFF" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="16" letterSpacing="0.5">
        {team.short}
      </text>
    </svg>
  );
};
