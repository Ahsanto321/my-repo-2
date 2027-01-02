import { useId } from 'react';

interface TangentLogoProps {
  /** 'light' = crisp white/ivory wordmark for dark backgrounds; 'dark' = charcoal ink for light/gold backgrounds */
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Crisp transparent vector Tangent Multiparking mark + wordmark.
 * Zero baked-in white background box; adapts text and tangent lines cleanly to dark or light grounds.
 */
export function TangentLogo({ tone = 'light', className = 'h-8 w-auto' }: TangentLogoProps) {
  const uid = useId().replace(/:/g, '');
  const primaryText = tone === 'light' ? '#F2EFE9' : '#0B121E';
  const secondaryText = tone === 'light' ? '#A9AFB8' : '#263347';
  const greyWedge = tone === 'light' ? '#7D848F' : '#4A5568';
  const accentWedge = tone === 'light' ? '#FCCC00' : '#0B121E';
  const tangentStroke = tone === 'light' ? '#B9C0CB' : '#0B121E';
  const clipId = `tangent-clip-${uid}`;

  return (
    <svg
      viewBox="0 0 218 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Tangent Multiparking"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="30" cy="31" r="19" />
        </clipPath>
      </defs>

      {/* Emblem: divided dual-tone circle with crisp circular cutout (truly transparent!) */}
      <g>
        <mask id={`tangent-cut-${uid}`}>
          <rect x="0" y="0" width="62" height="60" fill="white" />
          <circle cx="23.5" cy="24.5" r="7.2" fill="black" />
        </mask>

        <g mask={`url(#tangent-cut-${uid})`} clipPath={`url(#${clipId})`}>
          {/* Lower-left architectural grey wedge */}
          <polygon points="8,8 8,54 54,54" fill={greyWedge} />
          {/* Upper-right signature wedge (gold on dark, midnight navy on yellow) */}
          <polygon points="8,8 54,8 54,54" fill={accentWedge} />
        </g>

        {/* Signature architectural tangent lines crossing upper-left */}
        <line
          x1="12"
          y1="13"
          x2="49"
          y2="50"
          stroke={tangentStroke}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <line
          x1="4.5"
          y1="28.5"
          x2="28.5"
          y2="4.5"
          stroke={tangentStroke}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </g>

      {/* Wordmark: adapts cleanly to background contrast */}
      <text
        x="63"
        y="33"
        fill={primaryText}
        style={{
          fontFamily: '"Nunito Sans", system-ui, -apple-system, sans-serif',
          fontSize: '31px',
          fontWeight: 600,
          letterSpacing: '-0.025em',
        }}
      >
        tangent
      </text>
      <text
        x="65"
        y="48.5"
        fill={secondaryText}
        style={{
          fontFamily: '"Nunito Sans", system-ui, -apple-system, sans-serif',
          fontSize: '12.5px',
          fontWeight: 500,
          letterSpacing: '0.2em',
        }}
      >
        multiparking
      </text>
    </svg>
  );
}
