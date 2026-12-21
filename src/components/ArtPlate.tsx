import React from 'react';
import { PixoraImage } from '../types';

function hashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface ArtPlateProps {
  item: PixoraImage;
  className?: string;
}

/**
 * High-craft bespoke SVG editorial art plate rendered for dataset items without
 * external photograph URLs or as a resilient fallback when a remote image fails.
 */
export const ArtPlate: React.FC<ArtPlateProps> = ({ item, className = '' }) => {
  const seed = hashId(item.id);
  const [c0, c1, c2, c3] = item.palette;
  const uid = `px-${item.id.replace(/[^a-zA-Z0-9]/g, '')}-${seed % 997}`;
  const shiftX = (seed % 40) - 20;
  const shiftY = ((seed >> 3) % 30) - 15;
  const flip = seed % 2 === 1;

  const isLandscape = item.orientation === 'Landscape';
  const isSquare = item.orientation === 'Square';
  const vbW = isLandscape ? 480 : isSquare ? 400 : 360;
  const vbH = isLandscape ? 320 : isSquare ? 400 : 480;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: c0 }}
      aria-label={item.title}
    >
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c0} />
            <stop offset="100%" stopColor={c1} stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`${uid}-deep`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={c3} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <radialGradient id={`${uid}-sun`} cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.52" />
            <stop offset="100%" stopColor={c1} stopOpacity="0" />
          </radialGradient>
          <filter id={`${uid}-grain`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.065" />
            </feComponentTransfer>
          </filter>
        </defs>

        <rect width={vbW} height={vbH} fill={`url(#${uid}-bg)`} />

        {item.motif === 'interior-arch' && (
          <g transform={flip ? `translate(${vbW}, 0) scale(-1, 1)` : undefined}>
            <rect width={vbW} height={vbH} fill={c0} />
            <polygon points={`0,0 ${vbW * 0.56},0 ${vbW * 0.4},${vbH} 0,${vbH}`} fill={c1} opacity="0.45" />
            <path
              d={`M ${vbW * 0.22} ${vbH * 0.84} L ${vbW * 0.22} ${vbH * 0.36} A ${vbW * 0.28} ${vbW * 0.28} 0 0 1 ${vbW * 0.78} ${vbH * 0.36} L ${vbW * 0.78} ${vbH * 0.84} Z`}
              fill={c2}
              opacity="0.26"
            />
            <path
              d={`M ${vbW * 0.3} ${vbH * 0.84} L ${vbW * 0.3} ${vbH * 0.4} A ${vbW * 0.2} ${vbW * 0.2} 0 0 1 ${vbW * 0.7} ${vbH * 0.4} L ${vbW * 0.7} ${vbH * 0.84} Z`}
              fill={c0}
            />
            <polygon points={`${vbW * 0.3},${vbH * 0.4} ${vbW * 0.52},${vbH * 0.28} ${vbW * 0.7},${vbH * 0.84} ${vbW * 0.3},${vbH * 0.84}`} fill={c1} opacity="0.32" />
            <rect x={0} y={vbH * 0.84} width={vbW} height={vbH * 0.16} fill={c1} opacity="0.6" />
            <rect x={vbW * 0.14} y={vbH * 0.7} width={vbW * 0.72} height={vbH * 0.14} rx="22" fill={c2} opacity="0.88" />
            <circle cx={vbW * 0.36} cy={vbH * 0.69} r={vbW * 0.055} fill={c0} opacity="0.88" />
            <rect x={vbW * 0.4} y={vbH * 0.82} width={vbW * 0.24} height={vbH * 0.07} rx="4" fill={c3} opacity="0.82" />
            <ellipse cx={vbW * 0.52} cy={vbH * 0.78} rx={vbW * 0.032} ry={vbH * 0.045} fill={c3} />
          </g>
        )}

        {item.motif === 'architecture-grid' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={vbW * 0.1} y={vbH * 0.08} width={vbW * 0.8} height={vbH * 0.84} fill={c1} opacity="0.4" />
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2].map((col) => (
                <rect
                  key={`${row}-${col}`}
                  x={vbW * (0.14 + col * 0.25)}
                  y={vbH * (0.12 + row * 0.19)}
                  width={vbW * 0.21}
                  height={vbH * 0.15}
                  fill={(row + col + seed) % 3 === 0 ? c3 : c2}
                  opacity={(row + col + seed) % 3 === 0 ? 0.78 : 0.35}
                />
              ))
            )}
            <polygon
              points={`0,${vbH * (0.28 + (seed % 12) * 0.01)} ${vbW},${vbH * 0.62} ${vbW},${vbH} 0,${vbH}`}
              fill={c3}
              opacity="0.28"
            />
            <line x1={0} y1={vbH * 0.54} x2={vbW} y2={vbH * 0.54} stroke={c0} strokeWidth="2.5" opacity="0.55" />
            <rect x={vbW * 0.2} y={vbH * 0.54} width={vbW * 0.6} height={vbH * 0.08} fill={c3} opacity="0.72" />
          </g>
        )}

        {item.motif === 'fashion-silhouette' && (
          <g transform={flip ? `translate(${vbW}, 0) scale(-1, 1)` : undefined}>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={vbW * 0.08} y={0} width={vbW * 0.2} height={vbH} fill={c1} opacity="0.28" />
            <ellipse cx={vbW * 0.5} cy={vbH * 0.23} rx={vbW * 0.075} ry={vbH * 0.088} fill={c3} opacity="0.92" />
            <path
              d={`M ${vbW * 0.34} ${vbH * 0.36} Q ${vbW * 0.5} ${vbH * 0.3} ${vbW * 0.66} ${vbH * 0.36} L ${vbW * 0.74} ${vbH * 0.86} L ${vbW * 0.54} ${vbH * 0.86} L ${vbW * 0.5} ${vbH * 0.62} L ${vbW * 0.46} ${vbH * 0.86} L ${vbW * 0.26} ${vbH * 0.86} Z`}
              fill={c2}
            />
            <path
              d={`M ${vbW * 0.42} ${vbH * 0.33} L ${vbW * 0.58} ${vbH * 0.33} L ${vbW * 0.5} ${vbH * 0.6} Z`}
              fill={c0}
              opacity="0.72"
            />
            <line x1={vbW * 0.5} y1={vbH * 0.34} x2={vbW * 0.5} y2={vbH * 0.85} stroke={c3} strokeWidth="2" opacity="0.4" />
            <rect x={vbW * 0.14} y={vbH * 0.86} width={vbW * 0.72} height={1.5} fill={c3} opacity="0.25" />
          </g>
        )}

        {item.motif === 'landscape-layers' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <circle cx={vbW * 0.52 + shiftX} cy={vbH * 0.3 + shiftY * 0.5} r={Math.min(vbW, vbH) * 0.18} fill={`url(#${uid}-sun)`} />
            <circle cx={vbW * 0.52 + shiftX} cy={vbH * 0.3 + shiftY * 0.5} r={Math.min(vbW, vbH) * 0.08} fill="#FFFFFF" opacity="0.58" />
            <path
              d={`M 0 ${vbH * 0.52} Q ${vbW * 0.22} ${vbH * 0.36} ${vbW * 0.46} ${vbH * 0.48} T ${vbW} ${vbH * 0.42} L ${vbW} ${vbH} L 0 ${vbH} Z`}
              fill={c1}
              opacity="0.72"
            />
            <path
              d={`M 0 ${vbH * 0.64} Q ${vbW * 0.3} ${vbH * 0.5} ${vbW * 0.62} ${vbH * 0.6} T ${vbW} ${vbH * 0.56} L ${vbW} ${vbH} L 0 ${vbH} Z`}
              fill={c2}
              opacity="0.88"
            />
            <path
              d={`M 0 ${vbH * 0.78} Q ${vbW * 0.36} ${vbH * 0.68} ${vbW * 0.72} ${vbH * 0.76} T ${vbW} ${vbH * 0.73} L ${vbW} ${vbH} L 0 ${vbH} Z`}
              fill={c3}
            />
            <rect x={0} y={vbH * 0.79} width={vbW} height={vbH * 0.21} fill={c3} opacity="0.55" />
            <line x1={vbW * 0.18} y1={vbH * 0.84} x2={vbW * 0.78} y2={vbH * 0.84} stroke="#FFFFFF" strokeWidth="1.2" opacity="0.18" />
            <line x1={vbW * 0.3} y1={vbH * 0.89} x2={vbW * 0.68} y2={vbH * 0.89} stroke="#FFFFFF" strokeWidth="1" opacity="0.12" />
          </g>
        )}

        {item.motif === 'wallpaper-waves' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <ellipse cx={vbW * 0.75} cy={vbH * 0.25} rx={vbW * 0.65} ry={vbH * 0.4} fill={c2} opacity="0.32" />
            {[0, 1, 2, 3, 4].map((idx) => {
              const offset = idx * (vbH * 0.14);
              return (
                <path
                  key={idx}
                  d={`M -40 ${vbH * 0.18 + offset + shiftY} C ${vbW * 0.28} ${vbH * 0.04 + offset}, ${vbW * 0.62} ${vbH * 0.42 + offset}, ${vbW + 40} ${vbH * 0.22 + offset} L ${vbW + 40} ${vbH + 40} L -40 ${vbH + 40} Z`}
                  fill={idx % 2 === 0 ? c1 : c2}
                  opacity={0.22 + idx * 0.12}
                  stroke={c3}
                  strokeWidth="1.5"
                  strokeOpacity={0.35 + idx * 0.08}
                />
              );
            })}
            <path
              d={`M -20 ${vbH * 0.56 + shiftY} C ${vbW * 0.32} ${vbH * 0.3}, ${vbW * 0.66} ${vbH * 0.72}, ${vbW + 20} ${vbH * 0.42}`}
              fill="none"
              stroke={c3}
              strokeWidth="2.4"
              opacity="0.72"
            />
          </g>
        )}

        {item.motif === 'food-still-life' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <polygon points={`0,${vbH * 0.68} ${vbW},${vbH * 0.54} ${vbW},${vbH} 0,${vbH}`} fill={c1} opacity="0.36" />
            <ellipse cx={vbW * 0.48} cy={vbH * 0.52} rx={Math.min(vbW, vbH) * 0.26} ry={Math.min(vbW, vbH) * 0.24} fill={c3} opacity="0.14" />
            <circle cx={vbW * 0.46} cy={vbH * 0.48} r={Math.min(vbW, vbH) * 0.25} fill="#FFFFFF" opacity="0.78" />
            <circle cx={vbW * 0.46} cy={vbH * 0.48} r={Math.min(vbW, vbH) * 0.19} fill={c1} opacity="0.82" />
            <circle cx={vbW * 0.46} cy={vbH * 0.48} r={Math.min(vbW, vbH) * 0.07} fill={c2} opacity="0.75" />
            <circle cx={vbW * 0.74} cy={vbH * 0.7} r={Math.min(vbW, vbH) * 0.08} fill={c2} />
            <rect x={vbW * 0.76} y={vbH * 0.24} width={6} height={vbH * 0.34} rx="3" fill={c3} opacity="0.65" transform={`rotate(12 ${vbW * 0.76} ${vbH * 0.24})`} />
          </g>
        )}

        {item.motif === 'automotive-profile' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={0} y={vbH * 0.66} width={vbW} height={vbH * 0.34} fill={c3} opacity="0.52" />
            <line x1={vbW * 0.16} y1={vbH * 0.22} x2={vbW * 0.84} y2={vbH * 0.22} stroke={c2} strokeWidth="6" strokeLinecap="round" opacity="0.38" />
            <path
              d={`M ${vbW * 0.1} ${vbH * 0.64} L ${vbW * 0.16} ${vbH * 0.52} Q ${vbW * 0.28} ${vbH * 0.45} ${vbW * 0.39} ${vbH * 0.45} L ${vbW * 0.56} ${vbH * 0.38} Q ${vbW * 0.68} ${vbH * 0.38} ${vbW * 0.78} ${vbH * 0.49} Q ${vbW * 0.88} ${vbH * 0.53} ${vbW * 0.9} ${vbH * 0.62} L ${vbW * 0.9} ${vbH * 0.66} L ${vbW * 0.1} ${vbH * 0.66} Z`}
              fill={c2}
            />
            <path
              d={`M ${vbW * 0.42} ${vbH * 0.46} L ${vbW * 0.56} ${vbH * 0.4} Q ${vbW * 0.66} ${vbH * 0.4} ${vbW * 0.73} ${vbH * 0.48} Z`}
              fill={c0}
              opacity="0.72"
            />
            <circle cx={vbW * 0.26} cy={vbH * 0.65} r={vbH * 0.088} fill={c3} />
            <circle cx={vbW * 0.26} cy={vbH * 0.65} r={vbH * 0.05} fill={c0} opacity="0.45" />
            <circle cx={vbW * 0.74} cy={vbH * 0.65} r={vbH * 0.088} fill={c3} />
            <circle cx={vbW * 0.74} cy={vbH * 0.65} r={vbH * 0.05} fill={c0} opacity="0.45" />
            <line x1={vbW * 0.08} y1={vbH * 0.75} x2={vbW * 0.92} y2={vbH * 0.75} stroke={c0} strokeWidth="1.5" opacity="0.18" />
          </g>
        )}

        {item.motif === 'tech-interface' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={vbW * 0.1} y={vbH * 0.12} width={vbW * 0.8} height={vbH * 0.76} rx="14" fill={c1} opacity="0.5" stroke={c3} strokeOpacity="0.16" strokeWidth="1.5" />
            <rect x={vbW * 0.15} y={vbH * 0.18} width={vbW * 0.22} height={10} rx="5" fill={c3} opacity="0.72" />
            <rect x={vbW * 0.73} y={vbH * 0.18} width={vbW * 0.12} height={10} rx="5" fill={c2} opacity="0.88" />
            <line x1={vbW * 0.15} y1={vbH * 0.26} x2={vbW * 0.85} y2={vbH * 0.26} stroke={c3} strokeOpacity="0.14" />
            <rect x={vbW * 0.15} y={vbH * 0.32} width={vbW * 0.32} height={vbH * 0.24} rx="8" fill={c2} opacity="0.82" />
            <rect x={vbW * 0.51} y={vbH * 0.32} width={vbW * 0.34} height={vbH * 0.1} rx="4" fill={c3} opacity="0.6" />
            <rect x={vbW * 0.51} y={vbH * 0.45} width={vbW * 0.24} height={vbH * 0.05} rx="3" fill={c3} opacity="0.3" />
            <rect x={vbW * 0.15} y={vbH * 0.62} width={vbW * 0.21} height={vbH * 0.19} rx="6" fill={c3} opacity="0.18" />
            <rect x={vbW * 0.395} y={vbH * 0.62} width={vbW * 0.21} height={vbH * 0.19} rx="6" fill={c3} opacity="0.28" />
            <rect x={vbW * 0.64} y={vbH * 0.62} width={vbW * 0.21} height={vbH * 0.19} rx="6" fill={c2} opacity="0.45" />
          </g>
        )}

        {item.motif === 'art-bauhaus' && (
          <g transform={flip ? `translate(${vbW}, 0) scale(-1, 1)` : undefined}>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={vbW * 0.1} y={vbH * 0.12} width={vbW * 0.48} height={vbH * 0.48} fill={c2} opacity="0.22" />
            <circle cx={vbW * 0.5 + shiftX * 0.4} cy={vbH * 0.42} r={Math.min(vbW, vbH) * 0.28} fill={c1} />
            <path d={`M ${vbW * 0.16} ${vbH * 0.84} A ${vbW * 0.34} ${vbW * 0.34} 0 0 1 ${vbW * 0.84} ${vbH * 0.84} Z`} fill={c2} opacity="0.92" />
            <rect x={vbW * 0.56} y={vbH * 0.14} width={vbW * 0.24} height={vbH * 0.24} fill={c3} opacity="0.9" />
            <line x1={vbW * 0.1} y1={vbH * 0.84} x2={vbW * 0.9} y2={vbH * 0.84} stroke={c3} strokeWidth="2.5" opacity="0.65" />
          </g>
        )}

        {item.motif === 'minimalism-zen' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <line x1={0} y1={vbH * 0.68} x2={vbW} y2={vbH * 0.68} stroke={c3} strokeWidth="1" opacity="0.2" />
            <polygon points={`${vbW * 0.5},${vbH * 0.68} ${vbW * 0.94},${vbH * 0.92} ${vbW * 0.32},${vbH * 0.92}`} fill={c1} opacity="0.58" />
            <rect x={vbW * 0.39} y={vbH * 0.46} width={vbW * 0.22} height={vbH * 0.22} rx="4" fill={c2} opacity="0.9" />
            <circle cx={vbW * 0.5} cy={vbH * 0.34} r={Math.min(vbW, vbH) * 0.11} fill={c3} />
            <circle cx={vbW * 0.47} cy={vbH * 0.31} r={Math.min(vbW, vbH) * 0.03} fill={c0} opacity="0.24" />
          </g>
        )}

        {item.motif === 'travel-vista' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={0} y={0} width={vbW} height={vbH * 0.6} fill={c1} opacity="0.32" />
            <path d={`M 0 ${vbH * 0.52} L ${vbW * 0.35} ${vbH * 0.42} L ${vbW * 0.68} ${vbH * 0.49} L ${vbW} ${vbH * 0.38} L ${vbW} ${vbH * 0.65} L 0 ${vbH * 0.65} Z`} fill={c2} opacity="0.65" />
            <rect x={0} y={vbH * 0.6} width={vbW} height={vbH * 0.4} fill={c1} opacity="0.88" />
            <path
              d={`M ${vbW * 0.16} ${vbH} L ${vbW * 0.16} ${vbH * 0.28} A ${vbW * 0.34} ${vbW * 0.26} 0 0 1 ${vbW * 0.84} ${vbH * 0.28} L ${vbW * 0.84} ${vbH} L ${vbW} ${vbH} L ${vbW} 0 L 0 0 L 0 ${vbH} Z`}
              fill={c0}
            />
            <rect x={vbW * 0.2} y={vbH * 0.78} width={vbW * 0.6} height={vbH * 0.06} fill={c3} opacity="0.2" />
            <rect x={vbW * 0.26} y={vbH * 0.86} width={vbW * 0.48} height={vbH * 0.06} fill={c3} opacity="0.32" />
          </g>
        )}

        {item.motif === 'photography-aperture' && (
          <g>
            <rect width={vbW} height={vbH} fill={c3} />
            <rect x={vbW * 0.1} y={vbH * 0.1} width={vbW * 0.8} height={vbH * 0.8} fill={c2} opacity="0.72" />
            <rect x={vbW * 0.2} y={vbH * 0.2} width={vbW * 0.6} height={vbH * 0.6} fill={c1} opacity="0.78" />
            <rect x={vbW * 0.31} y={vbH * 0.31} width={vbW * 0.38} height={vbH * 0.38} fill={c0} opacity="0.92" />
            <polygon points={`${vbW * 0.31},${vbH * 0.31} ${vbW * 0.69},${vbH * 0.31} ${vbW},${vbH * 0.72} ${vbW * 0.45},${vbH}`} fill="#FFFFFF" opacity="0.16" />
          </g>
        )}

        {item.motif === 'lifestyle-desk' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <rect x={vbW * 0.12} y={vbH * 0.22} width={vbW * 0.48} height={vbH * 0.56} rx="6" fill="#FFFFFF" opacity="0.86" />
            <line x1={vbW * 0.36} y1={vbH * 0.22} x2={vbW * 0.36} y2={vbH * 0.78} stroke={c1} strokeWidth="2" />
            <rect x={vbW * 0.17} y={vbH * 0.3} width={vbW * 0.14} height={vbH * 0.22} fill={c1} opacity="0.52" />
            <rect x={vbW * 0.41} y={vbH * 0.34} width={vbW * 0.14} height={4} fill={c3} opacity="0.4" />
            <rect x={vbW * 0.41} y={vbH * 0.4} width={vbW * 0.12} height={4} fill={c3} opacity="0.28" />
            <rect x={vbW * 0.41} y={vbH * 0.46} width={vbW * 0.14} height={4} fill={c3} opacity="0.24" />
            <circle cx={vbW * 0.76} cy={vbH * 0.36} r={Math.min(vbW, vbH) * 0.11} fill={c2} opacity="0.88" />
            <circle cx={vbW * 0.76} cy={vbH * 0.36} r={Math.min(vbW, vbH) * 0.08} fill={c3} />
            <rect x={vbW * 0.7} y={vbH * 0.58} width={6} height={vbH * 0.26} rx="3" fill={c3} opacity="0.8" transform={`rotate(-18 ${vbW * 0.7} ${vbH * 0.58})`} />
          </g>
        )}

        {item.motif === 'botanical-plate' && (
          <g>
            <rect width={vbW} height={vbH} fill={c0} />
            <path
              d={`M ${vbW * 0.46} ${vbH * 0.88} Q ${vbW * 0.48} ${vbH * 0.52} ${vbW * 0.56} ${vbH * 0.14}`}
              fill="none"
              stroke={c3}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {[0, 1, 2, 3, 4].map((i) => {
              const y = vbH * (0.24 + i * 0.125);
              const x = vbW * (0.54 - i * 0.015);
              return (
                <g key={i}>
                  <ellipse cx={x - 30} cy={y} rx="28" ry="11" fill={c1} opacity={0.78 - i * 0.05} transform={`rotate(-28 ${x - 30} ${y})`} />
                  <ellipse cx={x + 28} cy={y + 10} rx="26" ry="10" fill={c2} opacity={0.8 - i * 0.05} transform={`rotate(24 ${x + 28} ${y + 10})`} />
                </g>
              );
            })}
            <rect x={vbW * 0.1} y={vbH * 0.08} width={vbW * 0.8} height={vbH * 0.84} fill="none" stroke={c3} strokeOpacity="0.12" strokeWidth="1" />
          </g>
        )}

        {/* Archival film grain overlay */}
        <rect width={vbW} height={vbH} filter={`url(#${uid}-grain)`} />
      </svg>
    </div>
  );
};
