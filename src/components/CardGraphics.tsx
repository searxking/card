import React from 'react';
import { MetaIconType, PatternType, VehicleIconType } from '../types/card';

export function SecurityPatternOverlay({
  pattern,
  opacity,
  color,
  width,
  height,
}: {
  pattern: PatternType;
  opacity: number;
  color: string;
  width: number;
  height: number;
}) {
  if (pattern === 'none' || opacity <= 0) return null;

  if (pattern === 'guilloche-map') {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 pointer-events-none select-none"
        style={{ opacity }}
      >
        <defs>
          <pattern id="dotted-map-dots" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill={color} fillOpacity="0.32" />
          </pattern>
        </defs>
        {/* Subtle dotted continent clusters */}
        <g fill="url(#dotted-map-dots)">
          <ellipse cx={width * 0.22} cy={height * 0.25} rx={width * 0.24} ry={height * 0.14} />
          <ellipse cx={width * 0.68} cy={height * 0.22} rx={width * 0.26} ry={height * 0.12} />
          <ellipse cx={width * 0.54} cy={height * 0.56} rx={width * 0.28} ry={height * 0.16} />
          <ellipse cx={width * 0.8} cy={height * 0.72} rx={width * 0.14} ry={height * 0.1} />
        </g>
        {/* Guilloche concentric security waves */}
        <g fill="none" stroke={color} strokeWidth="0.6" strokeOpacity="0.38">
          {Array.from({ length: 14 }).map((_, i) => {
            const offset = i * 11;
            return (
              <path
                key={i}
                d={`M -40 ${height * 0.12 + offset} Q ${width * 0.35} ${height * 0.02 + offset * 1.15}, ${width * 0.65} ${height * 0.22 + offset * 0.9} T ${width + 40} ${height * 0.15 + offset}`}
              />
            );
          })}
          {Array.from({ length: 12 }).map((_, i) => {
            const offset = i * 9;
            return (
              <path
                key={`b-${i}`}
                d={`M -30 ${height * 0.72 + offset * 0.7} Q ${width * 0.3} ${height * 0.88 - offset * 0.5}, ${width * 0.7} ${height * 0.74 + offset * 0.6} T ${width + 30} ${height * 0.85 - offset * 0.4}`}
              />
            );
          })}
          <circle cx={width * 0.5} cy={height * 0.5} r={width * 0.42} strokeDasharray="3 3" strokeOpacity="0.24" />
          <circle cx={width * 0.5} cy={height * 0.5} r={width * 0.35} strokeOpacity="0.2" />
        </g>
      </svg>
    );
  }

  if (pattern === 'grid') {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 pointer-events-none select-none"
        style={{ opacity }}
      >
        <defs>
          <pattern id="card-fine-grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke={color} strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#card-fine-grid)" />
      </svg>
    );
  }

  if (pattern === 'waves') {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="absolute inset-0 pointer-events-none select-none"
        style={{ opacity }}
      >
        <g fill="none" stroke={color} strokeWidth="0.8" strokeOpacity="0.4">
          {Array.from({ length: 18 }).map((_, i) => (
            <path
              key={i}
              d={`M -20 ${i * 28} C ${width * 0.33} ${i * 28 - 22}, ${width * 0.66} ${i * 28 + 22}, ${width + 20} ${i * 28}`}
            />
          ))}
        </g>
      </svg>
    );
  }

  // dots
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 pointer-events-none select-none"
      style={{ opacity }}
    >
      <defs>
        <pattern id="card-dots-pattern" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" fill={color} fillOpacity="0.45" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="url(#card-dots-pattern)" />
    </svg>
  );
}

export function CardEmblem({
  type,
  customSrc,
  accent,
}: {
  type: string;
  customSrc: string | null;
  accent: string;
}) {
  if (type === 'none') return <div className="w-9 h-9 shrink-0" />;
  if (type === 'custom' && customSrc) {
    return (
      <img
        src={customSrc}
        alt="Card Emblem"
        referrerPolicy="no-referrer"
        className="w-10 h-10 object-contain shrink-0"
      />
    );
  }

  if (type === 'crest-green') {
    return (
      <svg width="40" height="40" viewBox="0 0 48 48" className="shrink-0">
        <circle cx="24" cy="24" r="20" fill="#ffffff" stroke="#15803d" strokeWidth="1.8" />
        <path
          d="M11 32 C16 36, 32 36, 37 32"
          fill="none"
          stroke="#15803d"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M15 24 Q19.5 21 24 24 T33 24 M15 27.5 Q19.5 24.5 24 27.5 T33 27.5"
          fill="none"
          stroke="#15803d"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M25.5 11.5 A6 6 0 1 0 28.5 20.5 A4.6 4.6 0 1 1 25.5 11.5 Z"
          fill="#15803d"
        />
        <polygon points="28,13 28.8,14.8 30.8,15 29.3,16.2 29.7,18 28,17 26.3,18 26.7,16.2 25.2,15 27.2,14.8" fill="#15803d" />
        <circle cx="24" cy="24" r="17" fill="none" stroke="#15803d" strokeWidth="0.7" strokeDasharray="2 2" />
      </svg>
    );
  }

  if (type === 'badge-police') {
    return (
      <svg width="40" height="40" viewBox="0 0 48 48" className="shrink-0">
        <path
          d="M24 5 L38 11 L36 27 C35 34, 24 42, 24 42 C24 42, 13 34, 12 27 L10 11 Z"
          fill="#1e3a8a"
          stroke="#0f172a"
          strokeWidth="1.5"
        />
        <circle cx="24" cy="21" r="7.5" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
        <circle cx="24" cy="21" r="4.5" fill="#dc2626" />
        <path d="M12 31 L36 31 L34 35 L14 35 Z" fill="#1d4ed8" stroke="#ffffff" strokeWidth="0.8" />
        <text x="24" y="34" textAnchor="middle" fill="#ffffff" fontSize="4.2" fontWeight="700" fontFamily="sans-serif">
          OFFICIAL
        </text>
      </svg>
    );
  }

  if (type === 'crest-corp') {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0">
        <rect x="4" y="4" width="32" height="32" rx="7" fill={accent} />
        <path d="M12 27 L12 13 L20 21 L28 13 L28 27" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'crest-shield') {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" className="shrink-0">
        <path d="M20 4 L33 9 V20 C33 28 20 36 20 36 C20 36 7 28 7 20 V9 Z" fill="#ffffff" fillOpacity="0.16" stroke="#ffffff" strokeWidth="1.8" />
        <path d="M14 19 L18.5 23.5 L27 15" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === 'badge-star') {
    return (
      <svg width="34" height="34" viewBox="0 0 40 40" className="shrink-0">
        <circle cx="20" cy="20" r="16" fill="none" stroke={accent} strokeWidth="1.6" />
        <polygon
          points="20,9 23.2,15.6 30.5,16.6 25.2,21.8 26.5,29 20,25.5 13.5,29 14.8,21.8 9.5,16.6 16.8,15.6"
          fill={accent}
        />
      </svg>
    );
  }

  // badge-verified
  return (
    <svg width="32" height="32" viewBox="0 0 40 40" className="shrink-0">
      <circle cx="20" cy="20" r="15" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="1.5" />
      <path d="M14 20 L18.5 24.5 L26.5 15.5" fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FieldMetaIcon({ icon, color }: { icon: MetaIconType; color: string }) {
  if (icon === 'none') return null;

  const common = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'shrink-0 mt-0.5',
  };

  switch (icon) {
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'id':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="9" cy="11" r="2.2" />
          <path d="M6.5 16.5c.8-1.5 4.2-1.5 5 0" />
          <line x1="14" y1="10" x2="18" y2="10" />
          <line x1="14" y1="14" x2="18" y2="14" />
        </svg>
      );
    case 'map':
      return (
        <svg {...common}>
          <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
    case 'building':
      return (
        <svg {...common}>
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <line x1="9" y1="7" x2="10" y2="7" />
          <line x1="14" y1="7" x2="15" y2="7" />
          <line x1="9" y1="11" x2="10" y2="11" />
          <line x1="14" y1="11" x2="15" y2="11" />
          <path d="M10 21v-4h4v4" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <polyline points="3 7 12 13 21 7" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20c1.5-3.5 12.5-3.5 14 0" />
        </svg>
      );
  }
}

export function VehicleCategoryGlyph({
  type,
  enabled,
  accent,
}: {
  type: VehicleIconType;
  enabled: boolean;
  accent: string;
}) {
  const fillColor = enabled ? accent : '#cbd5e1';

  const renderShape = () => {
    switch (type) {
      case 'bike':
        return (
          <g fill={fillColor}>
            <circle cx="9" cy="18" r="3.5" fill="none" stroke={fillColor} strokeWidth="2" />
            <circle cx="27" cy="18" r="3.5" fill="none" stroke={fillColor} strokeWidth="2" />
            <path d="M9 18 L15 11 L22 11 L27 18 M15 11 L13 8 H16 M20 11 L23 8 H25" fill="none" stroke={fillColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'car':
        return (
          <g fill={fillColor}>
            <path d="M5 17 L7 11 H22 L28 14 L31 15.5 V18.5 H5 Z" />
            <circle cx="10.5" cy="19" r="2.6" fill="#ffffff" stroke={fillColor} strokeWidth="1.6" />
            <circle cx="25.5" cy="19" r="2.6" fill="#ffffff" stroke={fillColor} strokeWidth="1.6" />
          </g>
        );
      case 'ltv':
        return (
          <g fill={fillColor}>
            <path d="M5 17 V10 H21 L26 13 H30 V18 H5 Z" />
            <circle cx="10.5" cy="18.5" r="2.5" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
            <circle cx="25" cy="18.5" r="2.5" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
          </g>
        );
      case 'htv':
        return (
          <g fill={fillColor}>
            <rect x="4" y="7" width="19" height="10" rx="1" />
            <path d="M24 10 H29 L31 13 V17 H24 Z" />
            <circle cx="9.5" cy="18.5" r="2.4" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
            <circle cx="18.5" cy="18.5" r="2.4" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
            <circle cx="27.5" cy="18.5" r="2.4" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
          </g>
        );
      case 'psv':
        return (
          <g fill={fillColor}>
            <rect x="5" y="7" width="26" height="10.5" rx="2" />
            <rect x="8" y="9" width="4" height="3.5" fill="#ffffff" />
            <rect x="14" y="9" width="4" height="3.5" fill="#ffffff" />
            <rect x="20" y="9" width="4" height="3.5" fill="#ffffff" />
            <circle cx="11" cy="18.5" r="2.3" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
            <circle cx="25" cy="18.5" r="2.3" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
          </g>
        );
      case 'tractor':
        return (
          <g fill={fillColor}>
            <rect x="11" y="9" width="12" height="7" rx="1" />
            <rect x="23" y="12" width="5" height="4" />
            <circle cx="12" cy="17.5" r="4.2" fill="#ffffff" stroke={fillColor} strokeWidth="2.2" />
            <circle cx="26" cy="18.5" r="2.4" fill="#ffffff" stroke={fillColor} strokeWidth="1.6" />
          </g>
        );
      case 'rikshaw':
        return (
          <g fill={fillColor}>
            <path d="M9 17 V9 H22 L27 13 V17 H9 Z" />
            <circle cx="12" cy="18.5" r="2.3" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
            <circle cx="24.5" cy="18.5" r="2.3" fill="#ffffff" stroke={fillColor} strokeWidth="1.5" />
          </g>
        );
      case 'machinery':
      default:
        return (
          <g fill={fillColor}>
            <rect x="7" y="10" width="13" height="7" rx="1" />
            <path d="M20 12 L27 7 L31 12 L28 14" fill="none" stroke={fillColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="5" y="17" width="18" height="3.5" rx="1.8" />
          </g>
        );
    }
  };

  return (
    <div className="relative flex items-center justify-center w-9 h-6">
      <svg width="36" height="24" viewBox="0 0 36 24">
        {renderShape()}
        {!enabled && (
          <g stroke="#64748b" strokeWidth="1.7" strokeLinecap="round">
            <line x1="9" y1="4" x2="27" y2="20" />
            <line x1="27" y1="4" x2="9" y2="20" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function DefaultSignatureSvg({ color }: { color: string }) {
  return (
    <svg width="86" height="30" viewBox="0 0 120 42" fill="none">
      <path
        d="M8 29 C16 14, 24 8, 28 16 C31 22, 22 33, 18 30 C15 27, 29 14, 38 19 C43 22, 41 28, 46 25 C50 22, 54 15, 58 20 C62 24, 65 18, 70 19 C75 20, 77 16, 83 18 C89 20, 96 10, 93 25 C91 34, 78 39, 73 34 C69 30, 86 22, 106 23"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="111" cy="23" r="1.5" fill={color} />
    </svg>
  );
}

export function VectorBarcode({ value, color }: { value: string; color: string }) {
  // Deterministic deterministic bar pattern from string characters
  const bars: number[] = [];
  const src = value || 'CARDFORGE-0001';
  for (let i = 0; i < src.length; i++) {
    const code = src.charCodeAt(i);
    bars.push(((code >> 0) & 1) + 1);
    bars.push(((code >> 1) & 1) + 1);
    bars.push(((code >> 2) & 1) + 1);
    bars.push(((code >> 3) & 1) + 1);
  }
  let x = 2;
  const rects: { x: number; w: number }[] = [];
  bars.forEach((w, idx) => {
    if (idx % 2 === 0) {
      rects.push({ x, w });
    }
    x += w + 0.8;
  });

  return (
    <div className="flex flex-col items-center">
      <svg width={Math.max(120, x + 2)} height="26" viewBox={`0 0 ${Math.max(120, x + 2)} 26`}>
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y="0" width={r.w} height="24" fill={color} />
        ))}
      </svg>
      <span className="text-[7px] font-mono-tabular tracking-widest" style={{ color }}>
        {src}
      </span>
    </div>
  );
}
