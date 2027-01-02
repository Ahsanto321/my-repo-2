import type { CSSProperties } from 'react';

export interface CarElevationSvgProps {
  bodyColor?: string;
  glassColor?: string;
  wheelColor?: string;
  accentLine?: string;
  variant?: 'sedan' | 'suv';
  facing?: 'right' | 'left';
  className?: string;
  style?: CSSProperties;
}

/**
 * Precision architectural side-elevation vehicle silhouette.
 * True automotive proportions with recessed wheel wells, A/B/C pillars,
 * door seams, mirrors, and multi-spoke alloy wheels seated cleanly on y = 76.
 */
export function CarElevationSvg({
  bodyColor = '#D7D4CB',
  glassColor = '#14171C',
  wheelColor = '#9AA2AB',
  accentLine = 'rgba(255,255,255,0.28)',
  variant = 'sedan',
  facing = 'right',
  className = '',
  style,
}: CarElevationSvgProps) {
  const isSuv = variant === 'suv';

  return (
    <svg
      viewBox="0 0 220 82"
      className={className}
      style={{
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
        ...style,
      }}
      aria-hidden="true"
    >
      {/* Subtle contact shadow right along ground datum line */}
      <ellipse cx="110" cy="75.5" rx="92" ry="2.2" fill="rgba(0,0,0,0.38)" />

      {isSuv ? (
        <>
          {/* SUV Main Sculpted Body with Real Wheel-Arch Cutouts */}
          <path
            d="
              M 14 57
              L 12 46
              Q 12 39 20 36
              L 30 34
              L 46 13
              Q 51 8 60 8
              L 130 8
              Q 142 9 152 19
              L 168 33
              L 196 36
              Q 208 38 210 47
              L 210 56
              Q 210 61 203 61
              L 191 61
              A 20 20 0 0 0 151 61
              L 69 61
              A 20 20 0 0 0 29 61
              L 18 61
              Q 14 60 14 57
              Z
            "
            fill={bodyColor}
            stroke={accentLine}
            strokeWidth="1.2"
          />

          {/* Lower cladding trim & rocker panel */}
          <path
            d="M 70 57 L 150 57 L 150 61 L 70 61 Z"
            fill="#14171C"
            opacity="0.72"
          />

          {/* Recessed SUV Greenhouse (Windows + Pillars) */}
          <path
            d="M 38 33 L 52 14 Q 56 12 63 12 L 128 12 Q 137 13 145 20 L 159 33 Z"
            fill={glassColor}
          />
          {/* B & C Pillars */}
          <path d="M 88 12 L 94 12 L 93 33 L 87 33 Z" fill={bodyColor} />
          <path d="M 131 12 L 136 12 L 143 33 L 137 33 Z" fill={bodyColor} />
          <path d="M 55 13 L 58 13 L 50 33 L 47 33 Z" fill="#0B0D10" />

          {/* Subtle roof rail */}
          <path
            d="M 56 8.5 L 128 8.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Character beltline crease + door seams */}
          <path
            d="M 22 40 Q 95 37 195 40"
            fill="none"
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="1.1"
          />
          <line x1="90" y1="33" x2="90" y2="57" stroke="rgba(0,0,0,0.25)" strokeWidth="1" />
          <line x1="139" y1="33" x2="136" y2="57" stroke="rgba(0,0,0,0.25)" strokeWidth="1" />

          {/* Side handles & wing mirror */}
          <rect x="73" y="38.5" width="9" height="2" rx="1" fill="rgba(0,0,0,0.42)" />
          <rect x="120" y="38.5" width="9" height="2" rx="1" fill="rgba(0,0,0,0.42)" />
          <path d="M 149 32 L 158 31 L 159 35 L 149 35 Z" fill={bodyColor} stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />

          {/* Rear taillight & front headlamp */}
          <path d="M 13 38 L 24 38 L 22 44 L 13 44 Z" fill="#C9382E" />
          <path d="M 192 40 L 208 42 L 207 47 L 191 45 Z" fill="#FFF3CC" />

          {/* Wheel wells */}
          <circle cx="49" cy="60" r="19" fill="#0B0D10" />
          <circle cx="171" cy="60" r="19" fill="#0B0D10" />
        </>
      ) : (
        <>
          {/* Executive Sedan Main Sculpted Body with Real Wheel-Arch Cutouts */}
          <path
            d="
              M 12 58
              L 12 49
              Q 13 41 21 39
              L 42 36
              L 66 19
              Q 76 13 94 13
              L 128 13
              Q 144 14 159 26
              L 171 36
              L 200 39
              Q 209 41 210 50
              L 210 58
              Q 210 62 203 62
              L 190 62
              A 18.5 18.5 0 0 0 153 62
              L 69 62
              A 18.5 18.5 0 0 0 32 62
              L 18 62
              Q 12 61 12 58
              Z
            "
            fill={bodyColor}
            stroke={accentLine}
            strokeWidth="1.2"
          />

          {/* Rocker skirt */}
          <path d="M 69 59 L 153 59 L 153 62 L 69 62 Z" fill="#14171C" opacity="0.72" />

          {/* Sculpted fastback glasshouse */}
          <path
            d="M 50 35 L 70 20 Q 79 16 95 16 L 126 16 Q 139 17 152 27 L 163 35 Z"
            fill={glassColor}
          />
          {/* Window reflection streak */}
          <path
            d="M 74 18 L 122 18 L 136 28 L 62 28 Z"
            fill="rgba(255,255,255,0.08)"
          />
          {/* Pillars */}
          <path d="M 103 16 L 108 16 L 106 35 L 101 35 Z" fill={bodyColor} />
          <path d="M 67 21 L 70 21 L 63 35 L 60 35 Z" fill="#0B0D10" />

          {/* Beltline shoulder crease & door seams */}
          <path
            d="M 18 42 Q 112 38 202 42"
            fill="none"
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="1.1"
          />
          <line x1="104" y1="35" x2="104" y2="59" stroke="rgba(0,0,0,0.25)" strokeWidth="1" />
          <line x1="149" y1="35" x2="145" y2="59" stroke="rgba(0,0,0,0.25)" strokeWidth="1" />

          {/* Flush door handles & side mirror */}
          <rect x="85" y="40.5" width="9" height="1.8" rx="0.9" fill="rgba(0,0,0,0.42)" />
          <rect x="130" y="40.5" width="9" height="1.8" rx="0.9" fill="rgba(0,0,0,0.42)" />
          <path d="M 152 34 L 161 33 L 162 36.5 L 152 36.5 Z" fill={bodyColor} stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />

          {/* Rear taillamp, trunk lip, front headlamp & intake */}
          <path d="M 12 43 L 26 42 L 24 47 L 12 47 Z" fill="#C9382E" />
          <path d="M 192 43 L 209 45 L 208 49 L 191 47 Z" fill="#FFF3CC" />
          <path d="M 200 54 L 209 54 L 208 59 L 199 59 Z" fill="#14171C" />

          {/* Wheel wells */}
          <circle cx="50.5" cy="60.5" r="18" fill="#0B0D10" />
          <circle cx="171.5" cy="60.5" r="18" fill="#0B0D10" />
        </>
      )}

      {/* Detailed Front & Rear Alloy Wheels */}
      {[isSuv ? 49 : 50.5, isSuv ? 171 : 171.5].map((cx) => {
        const cy = isSuv ? 60 : 60.5;
        const outerR = isSuv ? 15.5 : 14.5;
        const rimR = isSuv ? 9.8 : 9.2;
        return (
          <g key={cx}>
            <circle cx={cx} cy={cy} r={outerR} fill="#141518" stroke="#35383E" strokeWidth="1" />
            <circle cx={cx} cy={cy} r={rimR} fill="#252930" stroke={wheelColor} strokeWidth="1.6" />
            {/* Brake disc hint */}
            <circle cx={cx} cy={cy} r={rimR - 2.6} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" />
            {/* 5 machined spokes */}
            {[0, 72, 144, 216, 288].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={cx}
                  y1={cy}
                  x2={cx + Math.cos(rad) * (rimR - 0.6)}
                  y2={cy + Math.sin(rad) * (rimR - 0.6)}
                  stroke={wheelColor}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              );
            })}
            <circle cx={cx} cy={cy} r="2.3" fill={wheelColor} />
          </g>
        );
      })}
    </svg>
  );
}
