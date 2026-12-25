import React, { useEffect, useId, useRef, useState } from 'react';

export type ComboTier =
  | 'good'
  | 'great'
  | 'epic'
  | 'legendary'
  | 'allclear'
  | 'fever'
  | 'subgrid'
  | 'clutch'
  | 'harmony';

export interface ComboCalloutData {
  id: number;
  title: string;
  subtitle?: string;
  pointsText: string;
  tier: ComboTier;
}

export interface ComboBannerProps {
  callout: ComboCalloutData | null;
  reducedMotion?: boolean;
  onComplete?: (id: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

type CrestVariant = 'none' | 'crown' | 'allclear' | 'fever' | 'subgrid' | 'clutch' | 'harmony';

interface TierVisualConfig {
  scale: number;
  durationMs: number;
  fontSize: string;
  letterSpacing: string;
  titleGradient: string;
  plaqueBg: string;
  borderColor: string;
  innerFrameColor: string;
  outerShadow: string;
  haloGradient: string;
  haloSize: [number, number];
  titleGlow: string;
  pointsBg: string;
  pointsBorder: string;
  pointsColor: string;
  accentColor: string;
  secondarySparkleColor: string;
  showSideDiamonds: boolean;
  crestVariant: CrestVariant;
  showSheen: boolean;
  showFloatingSparkles: boolean;
}

const TIER_CONFIG: Record<ComboTier, TierVisualConfig> = {
  good: {
    scale: 0.94,
    durationMs: 1450,
    fontSize: 'clamp(1.06rem, 3.6vw, 1.38rem)',
    letterSpacing: '0.09em',
    titleGradient: 'linear-gradient(180deg, #fff9e3 0%, #f5d37d 54%, #c68c28 100%)',
    plaqueBg:
      'linear-gradient(155deg, rgba(20, 25, 42, 0.92) 0%, rgba(12, 16, 28, 0.95) 100%)',
    borderColor: 'rgba(242, 201, 107, 0.45)',
    innerFrameColor: 'rgba(255, 230, 156, 0.2)',
    outerShadow:
      '0 10px 28px rgba(0, 0, 0, 0.55), 0 0 22px rgba(242, 201, 107, 0.24)',
    haloGradient:
      'radial-gradient(circle, rgba(242, 201, 107, 0.28) 0%, rgba(242, 201, 107, 0) 70%)',
    haloSize: [240, 125],
    titleGlow: 'rgba(242, 201, 107, 0.45)',
    pointsBg: 'rgba(242, 201, 107, 0.14)',
    pointsBorder: 'rgba(242, 201, 107, 0.42)',
    pointsColor: '#ffe7a0',
    accentColor: '#f2c96b',
    secondarySparkleColor: '#fff4c7',
    showSideDiamonds: false,
    crestVariant: 'none',
    showSheen: false,
    showFloatingSparkles: false,
  },
  great: {
    scale: 1.03,
    durationMs: 1580,
    fontSize: 'clamp(1.2rem, 4.2vw, 1.62rem)',
    letterSpacing: '0.11em',
    titleGradient: 'linear-gradient(180deg, #ffffff 0%, #ffe69c 45%, #e5a938 100%)',
    plaqueBg:
      'linear-gradient(155deg, rgba(26, 31, 52, 0.94) 0%, rgba(13, 17, 30, 0.96) 100%)',
    borderColor: 'rgba(255, 224, 138, 0.62)',
    innerFrameColor: 'rgba(255, 230, 156, 0.22)',
    outerShadow:
      '0 14px 36px rgba(0, 0, 0, 0.6), 0 0 32px rgba(242, 201, 107, 0.36)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 224, 138, 0.38) 0%, rgba(242, 201, 107, 0.1) 46%, rgba(242, 201, 107, 0) 72%)',
    haloSize: [255, 132],
    titleGlow: 'rgba(242, 201, 107, 0.48)',
    pointsBg: 'linear-gradient(180deg, rgba(255, 230, 156, 0.22), rgba(184, 132, 40, 0.22))',
    pointsBorder: 'rgba(255, 224, 138, 0.56)',
    pointsColor: '#fff3c4',
    accentColor: '#ffe69c',
    secondarySparkleColor: '#fff4c7',
    showSideDiamonds: true,
    crestVariant: 'none',
    showSheen: true,
    showFloatingSparkles: false,
  },
  epic: {
    scale: 1.12,
    durationMs: 1740,
    fontSize: 'clamp(1.34rem, 4.8vw, 1.88rem)',
    letterSpacing: '0.12em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #fff0b8 32%, #f5c351 68%, #c77b19 100%)',
    plaqueBg:
      'linear-gradient(150deg, rgba(31, 34, 58, 0.95) 0%, rgba(17, 19, 36, 0.97) 58%, rgba(36, 26, 20, 0.95) 100%)',
    borderColor: 'rgba(255, 228, 148, 0.78)',
    innerFrameColor: 'rgba(255, 230, 156, 0.24)',
    outerShadow:
      '0 16px 44px rgba(0, 0, 0, 0.66), 0 0 42px rgba(242, 201, 107, 0.48), 0 0 18px rgba(93, 226, 231, 0.22)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 226, 138, 0.46) 0%, rgba(93, 226, 231, 0.16) 44%, rgba(242, 201, 107, 0) 74%)',
    haloSize: [280, 145],
    titleGlow: 'rgba(242, 201, 107, 0.52)',
    pointsBg: 'linear-gradient(180deg, rgba(255, 230, 156, 0.28), rgba(184, 132, 40, 0.3))',
    pointsBorder: 'rgba(255, 234, 168, 0.72)',
    pointsColor: '#fff8db',
    accentColor: '#5de2e7',
    secondarySparkleColor: '#fff4c7',
    showSideDiamonds: true,
    crestVariant: 'none',
    showSheen: true,
    showFloatingSparkles: true,
  },
  legendary: {
    scale: 1.2,
    durationMs: 1920,
    fontSize: 'clamp(1.46rem, 5.3vw, 2.12rem)',
    letterSpacing: '0.13em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #fff4c7 26%, #ffd369 58%, #e08d22 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(42, 31, 18, 0.95) 0%, rgba(21, 20, 38, 0.97) 52%, rgba(46, 28, 16, 0.95) 100%)',
    borderColor: 'rgba(255, 234, 162, 0.92)',
    innerFrameColor: 'rgba(255, 230, 156, 0.28)',
    outerShadow:
      '0 18px 50px rgba(0, 0, 0, 0.72), 0 0 56px rgba(242, 201, 107, 0.62), inset 0 0 20px rgba(255, 230, 156, 0.2)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 234, 162, 0.56) 0%, rgba(242, 181, 68, 0.24) 44%, rgba(242, 201, 107, 0) 74%)',
    haloSize: [315, 165],
    titleGlow: 'rgba(242, 201, 107, 0.58)',
    pointsBg: 'linear-gradient(135deg, rgba(255, 236, 173, 0.34), rgba(217, 146, 36, 0.36))',
    pointsBorder: 'rgba(255, 238, 184, 0.88)',
    pointsColor: '#ffffff',
    accentColor: '#ffe69c',
    secondarySparkleColor: '#fff4c7',
    showSideDiamonds: true,
    crestVariant: 'crown',
    showSheen: true,
    showFloatingSparkles: true,
  },
  allclear: {
    scale: 1.26,
    durationMs: 2100,
    fontSize: 'clamp(1.56rem, 5.6vw, 2.3rem)',
    letterSpacing: '0.14em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #dffcff 24%, #ffe99e 58%, #e8a42c 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(22, 36, 56, 0.95) 0%, rgba(18, 22, 42, 0.97) 48%, rgba(48, 34, 18, 0.95) 100%)',
    borderColor: 'rgba(255, 245, 204, 0.96)',
    innerFrameColor: 'rgba(186, 247, 255, 0.32)',
    outerShadow:
      '0 20px 56px rgba(0, 0, 0, 0.76), 0 0 64px rgba(242, 201, 107, 0.68), 0 0 34px rgba(93, 226, 231, 0.45), inset 0 0 24px rgba(255, 248, 220, 0.24)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 250, 224, 0.62) 0%, rgba(93, 226, 231, 0.32) 38%, rgba(242, 201, 107, 0.22) 58%, rgba(242, 201, 107, 0) 76%)',
    haloSize: [360, 190],
    titleGlow: 'rgba(156, 243, 255, 0.56)',
    pointsBg:
      'linear-gradient(135deg, rgba(168, 247, 255, 0.32), rgba(255, 226, 138, 0.38))',
    pointsBorder: 'rgba(255, 246, 212, 0.94)',
    pointsColor: '#ffffff',
    accentColor: '#9cf3ff',
    secondarySparkleColor: '#9cf3ff',
    showSideDiamonds: true,
    crestVariant: 'allclear',
    showSheen: true,
    showFloatingSparkles: true,
  },
  fever: {
    scale: 1.22,
    durationMs: 1960,
    fontSize: 'clamp(1.48rem, 5.4vw, 2.16rem)',
    letterSpacing: '0.13em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #fff0a6 24%, #ffb238 62%, #ea4c1f 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(56, 22, 10, 0.95) 0%, rgba(26, 15, 24, 0.97) 50%, rgba(62, 26, 10, 0.95) 100%)',
    borderColor: 'rgba(255, 196, 88, 0.94)',
    innerFrameColor: 'rgba(255, 178, 72, 0.34)',
    outerShadow:
      '0 18px 52px rgba(0, 0, 0, 0.74), 0 0 60px rgba(255, 156, 42, 0.64), 0 0 28px rgba(234, 76, 31, 0.42), inset 0 0 22px rgba(255, 214, 112, 0.24)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 218, 118, 0.62) 0%, rgba(255, 136, 36, 0.34) 42%, rgba(234, 76, 31, 0) 76%)',
    haloSize: [340, 178],
    titleGlow: 'rgba(255, 156, 42, 0.68)',
    pointsBg: 'linear-gradient(135deg, rgba(255, 206, 98, 0.36), rgba(234, 92, 32, 0.38))',
    pointsBorder: 'rgba(255, 218, 128, 0.9)',
    pointsColor: '#ffffff',
    accentColor: '#ffbe55',
    secondarySparkleColor: '#ff8a47',
    showSideDiamonds: true,
    crestVariant: 'fever',
    showSheen: true,
    showFloatingSparkles: true,
  },
  subgrid: {
    scale: 1.15,
    durationMs: 1780,
    fontSize: 'clamp(1.38rem, 4.9vw, 1.94rem)',
    letterSpacing: '0.12em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #b5ffdc 32%, #f2d179 68%, #18b872 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(10, 40, 31, 0.95) 0%, rgba(12, 22, 32, 0.97) 52%, rgba(30, 38, 20, 0.95) 100%)',
    borderColor: 'rgba(110, 245, 180, 0.86)',
    innerFrameColor: 'rgba(110, 245, 180, 0.28)',
    outerShadow:
      '0 16px 46px rgba(0, 0, 0, 0.68), 0 0 46px rgba(40, 207, 134, 0.48), 0 0 26px rgba(242, 201, 107, 0.36), inset 0 0 18px rgba(110, 245, 180, 0.18)',
    haloGradient:
      'radial-gradient(circle, rgba(110, 245, 180, 0.48) 0%, rgba(242, 201, 107, 0.24) 46%, rgba(24, 184, 114, 0) 74%)',
    haloSize: [305, 158],
    titleGlow: 'rgba(66, 230, 156, 0.55)',
    pointsBg: 'linear-gradient(135deg, rgba(66, 230, 156, 0.28), rgba(242, 201, 107, 0.3))',
    pointsBorder: 'rgba(148, 255, 204, 0.8)',
    pointsColor: '#f2fff8',
    accentColor: '#6ef5b4',
    secondarySparkleColor: '#ffe69c',
    showSideDiamonds: true,
    crestVariant: 'subgrid',
    showSheen: true,
    showFloatingSparkles: true,
  },
  clutch: {
    scale: 1.17,
    durationMs: 1840,
    fontSize: 'clamp(1.4rem, 5vw, 1.98rem)',
    letterSpacing: '0.13em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #9ef8ff 30%, #ffe69c 68%, #26a8d9 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(10, 32, 52, 0.95) 0%, rgba(12, 18, 38, 0.97) 52%, rgba(24, 34, 48, 0.95) 100%)',
    borderColor: 'rgba(93, 226, 231, 0.92)',
    innerFrameColor: 'rgba(142, 246, 255, 0.32)',
    outerShadow:
      '0 18px 48px rgba(0, 0, 0, 0.72), 0 0 52px rgba(93, 226, 231, 0.56), 0 0 24px rgba(242, 201, 107, 0.38), inset 0 0 20px rgba(142, 246, 255, 0.2)',
    haloGradient:
      'radial-gradient(circle, rgba(142, 246, 255, 0.54) 0%, rgba(242, 201, 107, 0.24) 44%, rgba(45, 168, 217, 0) 75%)',
    haloSize: [320, 166],
    titleGlow: 'rgba(93, 226, 231, 0.62)',
    pointsBg: 'linear-gradient(135deg, rgba(93, 226, 231, 0.32), rgba(242, 201, 107, 0.32))',
    pointsBorder: 'rgba(156, 243, 255, 0.86)',
    pointsColor: '#ffffff',
    accentColor: '#5de2e7',
    secondarySparkleColor: '#9cf3ff',
    showSideDiamonds: true,
    crestVariant: 'clutch',
    showSheen: true,
    showFloatingSparkles: true,
  },
  harmony: {
    scale: 1.19,
    durationMs: 1880,
    fontSize: 'clamp(1.42rem, 5.1vw, 2.04rem)',
    letterSpacing: '0.13em',
    titleGradient:
      'linear-gradient(180deg, #ffffff 0%, #f5d8ff 28%, #c7fbff 58%, #ffe8a3 100%)',
    plaqueBg:
      'linear-gradient(145deg, rgba(36, 24, 56, 0.95) 0%, rgba(19, 22, 44, 0.97) 50%, rgba(42, 26, 46, 0.95) 100%)',
    borderColor: 'rgba(242, 228, 255, 0.92)',
    innerFrameColor: 'rgba(235, 220, 255, 0.34)',
    outerShadow:
      '0 18px 50px rgba(0, 0, 0, 0.72), 0 0 54px rgba(218, 178, 255, 0.54), 0 0 28px rgba(156, 243, 255, 0.38), inset 0 0 22px rgba(255, 246, 255, 0.22)',
    haloGradient:
      'radial-gradient(circle, rgba(255, 245, 255, 0.58) 0%, rgba(214, 168, 255, 0.34) 38%, rgba(156, 243, 255, 0.2) 58%, rgba(242, 201, 107, 0) 76%)',
    haloSize: [332, 174],
    titleGlow: 'rgba(224, 192, 255, 0.62)',
    pointsBg:
      'linear-gradient(135deg, rgba(235, 206, 255, 0.34), rgba(168, 247, 255, 0.3))',
    pointsBorder: 'rgba(248, 236, 255, 0.9)',
    pointsColor: '#ffffff',
    accentColor: '#e8c4ff',
    secondarySparkleColor: '#c7fbff',
    showSideDiamonds: true,
    crestVariant: 'harmony',
    showSheen: true,
    showFloatingSparkles: true,
  },
};

const COMBO_BANNER_STYLES = `
@keyframes aureliaComboSpringFloat {
  0% {
    opacity: 0;
    transform: translate3d(0, 28px, 0) scale(calc(var(--aurelia-combo-scale, 1) * 0.54));
  }
  13% {
    opacity: 1;
    transform: translate3d(0, -6px, 0) scale(calc(var(--aurelia-combo-scale, 1) * 1.09));
  }
  22% {
    opacity: 1;
    transform: translate3d(0, 1px, 0) scale(calc(var(--aurelia-combo-scale, 1) * 0.97));
  }
  30% {
    opacity: 1;
    transform: translate3d(0, -2px, 0) scale(var(--aurelia-combo-scale, 1));
  }
  70% {
    opacity: 1;
    transform: translate3d(0, -10px, 0) scale(calc(var(--aurelia-combo-scale, 1) * 1.01));
  }
  100% {
    opacity: 0;
    transform: translate3d(0, -52px, 0) scale(calc(var(--aurelia-combo-scale, 1) * 1.06));
  }
}

@keyframes aureliaComboSheen {
  0% {
    transform: translate3d(-140%, 0, 0) skewX(-24deg);
    opacity: 0;
  }
  20% {
    opacity: 0.9;
  }
  65% {
    transform: translate3d(240%, 0, 0) skewX(-24deg);
    opacity: 0;
  }
  100% {
    transform: translate3d(240%, 0, 0) skewX(-24deg);
    opacity: 0;
  }
}

@keyframes aureliaComboHaloPulse {
  0% {
    transform: scale(0.72);
    opacity: 0;
  }
  22% {
    transform: scale(1.12);
    opacity: 1;
  }
  100% {
    transform: scale(1.36);
    opacity: 0;
  }
}

@keyframes aureliaComboSparkleTwinkle {
  0% {
    opacity: 0;
    transform: scale(0.3) rotate(0deg);
  }
  32% {
    opacity: 1;
    transform: scale(1.15) rotate(24deg);
  }
  70% {
    opacity: 0.85;
    transform: scale(0.9) rotate(48deg);
  }
  100% {
    opacity: 0;
    transform: scale(0.2) rotate(72deg);
  }
}
`;

const DiamondOrnament: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 12,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    style={{ flexShrink: 0, filter: `drop-shadow(0 0 6px ${color})` }}
  >
    <path
      d="M8 1L10.4 5.6L15 8L10.4 10.4L8 15L5.6 10.4L1 8L5.6 5.6L8 1Z"
      fill={color}
    />
    <path d="M8 4L9.2 6.8L12 8L9.2 9.2L8 12L6.8 9.2L4 8L6.8 6.8L8 4Z" fill="#ffffff" />
  </svg>
);

const TierCrestEmblem: React.FC<{ variant: CrestVariant; gradientId: string }> = ({
  variant,
  gradientId,
}) => {
  if (variant === 'none') return null;

  if (variant === 'subgrid') {
    // 3x3 jeweled subgrid emblem in radiant emerald-gold
    return (
      <svg
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{
          display: 'block',
          marginBottom: '3px',
          filter: 'drop-shadow(0 0 8px rgba(110, 245, 180, 0.85))',
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="24" y2="24">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#6ef5b4" />
            <stop offset="100%" stopColor="#f2c96b" />
          </linearGradient>
        </defs>
        {[2, 9.5, 17].map((y) =>
          [2, 9.5, 17].map((x) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="5"
              height="5"
              rx="1.2"
              fill={`url(#${gradientId})`}
              stroke="#ffffff"
              strokeWidth="0.6"
              strokeOpacity="0.8"
            />
          )),
        )}
      </svg>
    );
  }

  if (variant === 'fever') {
    // Radiant 8-point golden starlight crest
    return (
      <svg
        width={28}
        height={24}
        viewBox="0 0 28 24"
        fill="none"
        aria-hidden="true"
        style={{
          display: 'block',
          marginBottom: '2px',
          filter: 'drop-shadow(0 0 10px rgba(255, 206, 84, 0.9))',
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="14" y1="1" x2="14" y2="23">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#ffe27a" />
            <stop offset="100%" stopColor="#e6a82e" />
          </linearGradient>
        </defs>
        <polygon
          points="14,1.5 16.6,7.6 22.8,5.6 18.8,11 24.5,12 18.8,13 22.8,18.4 16.6,16.4 14,22.5 11.4,16.4 5.2,18.4 9.2,13 3.5,12 9.2,11 5.2,5.6 11.4,7.6"
          fill={`url(#${gradientId})`}
          stroke="#fff6d6"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <polygon
          points="14,8.2 17.8,12 14,15.8 10.2,12"
          fill="#ffffff"
          fillOpacity="0.88"
        />
      </svg>
    );
  }

  if (variant === 'clutch') {
    // Electric cyan-gold rescue diamond bolt crest
    return (
      <svg
        width={26}
        height={24}
        viewBox="0 0 26 24"
        fill="none"
        aria-hidden="true"
        style={{
          display: 'block',
          marginBottom: '2px',
          filter: 'drop-shadow(0 0 9px rgba(93, 226, 231, 0.9))',
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="4" y1="2" x2="22" y2="22">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#8ef6ff" />
            <stop offset="100%" stopColor="#f2c96b" />
          </linearGradient>
        </defs>
        <path
          d="M14.8 1.5L5.5 13H12.2L10.8 22.5L20.5 10.6H13.8L14.8 1.5Z"
          fill={`url(#${gradientId})`}
          stroke="#ffffff"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === 'harmony') {
    // Prismatic pearl diamond prism crest
    return (
      <svg
        width={30}
        height={22}
        viewBox="0 0 32 24"
        fill="none"
        aria-hidden="true"
        style={{
          display: 'block',
          marginBottom: '2px',
          filter: 'drop-shadow(0 0 10px rgba(232, 196, 255, 0.9))',
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="2" y1="2" x2="30" y2="22">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#f2ccff" />
            <stop offset="68%" stopColor="#aef7ff" />
            <stop offset="100%" stopColor="#ffe69c" />
          </linearGradient>
        </defs>
        <path
          d="M16 2L28 12L16 22L4 12L16 2Z"
          fill={`url(#${gradientId})`}
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M16 6.5L22.5 12L16 17.5L9.5 12L16 6.5Z" fill="#ffffff" fillOpacity="0.6" />
      </svg>
    );
  }

  // 'crown' (legendary) & 'allclear' sovereign crest
  const isAllClear = variant === 'allclear';
  return (
    <svg
      width={isAllClear ? 34 : 28}
      height={isAllClear ? 22 : 18}
      viewBox="0 0 36 24"
      fill="none"
      aria-hidden="true"
      style={{
        display: 'block',
        marginBottom: '2px',
        filter: isAllClear
          ? 'drop-shadow(0 0 10px rgba(156, 243, 255, 0.85))'
          : 'drop-shadow(0 0 8px rgba(242, 201, 107, 0.8))',
      }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="36" y2="24">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor={isAllClear ? '#aef7ff' : '#ffe69c'} />
          <stop offset="100%" stopColor="#d99726" />
        </linearGradient>
      </defs>
      <path
        d="M4 19L7.5 8.5L13.5 13L18 3L22.5 13L28.5 8.5L32 19H4Z"
        fill={`url(#${gradientId})`}
        stroke="#fff9e3"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="6" y="20.5" width="24" height="2.2" rx="1.1" fill="#ffe69c" />
    </svg>
  );
};

export const ComboBanner: React.FC<ComboBannerProps> = ({
  callout,
  reducedMotion = false,
  onComplete,
  className,
  style,
}) => {
  const crestGradientId = useId();
  const [dismissedId, setDismissedId] = useState<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const calloutId = callout?.id ?? null;

  useEffect(() => {
    if (calloutId === null || !reducedMotion) {
      setDismissedId(null);
      return;
    }

    setDismissedId((prev) => (prev === calloutId ? null : prev));

    const timer = window.setTimeout(() => {
      setDismissedId(calloutId);
      onCompleteRef.current?.(calloutId);
    }, 1250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [calloutId, reducedMotion]);

  if (!callout) {
    return null;
  }

  if (reducedMotion && dismissedId === callout.id) {
    return null;
  }

  const cfg = TIER_CONFIG[callout.tier] ?? TIER_CONFIG.good;
  const hasCrest = cfg.crestVariant !== 'none';

  const bannerStyle: React.CSSProperties & { '--aurelia-combo-scale'?: string } = {
    '--aurelia-combo-scale': String(cfg.scale),
    position: 'relative',
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 'min(92%, 440px)',
    padding: hasCrest ? '12px 26px 14px' : '10px 22px 12px',
    borderRadius: '18px',
    background: cfg.plaqueBg,
    border: `1.5px solid ${cfg.borderColor}`,
    boxShadow: cfg.outerShadow,
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    overflow: 'hidden',
    willChange: reducedMotion ? 'auto' : 'transform, opacity',
    transform: reducedMotion ? `scale(${Math.min(cfg.scale, 1.12)})` : undefined,
    animation: reducedMotion
      ? 'none'
      : `aureliaComboSpringFloat ${cfg.durationMs}ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
  };

  return (
    <div
      className={className}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-testid="aurelia-combo-banner"
      data-tier={callout.tier}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 45,
        overflow: 'visible',
        ...style,
      }}
    >
      <style>{COMBO_BANNER_STYLES}</style>

      <div
        key={callout.id}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          maxWidth: '100%',
        }}
      >
        {/* Radiant luminous aura behind banner */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: `${cfg.haloSize[0]}px`,
            height: `${cfg.haloSize[1]}px`,
            borderRadius: '999px',
            background: cfg.haloGradient,
            filter: 'blur(12px)',
            animation: reducedMotion
              ? 'none'
              : `aureliaComboHaloPulse ${cfg.durationMs}ms ease-out forwards`,
          }}
        />

        {/* Floating corner diamond sparkles for elevated callout tiers */}
        {cfg.showFloatingSparkles && !reducedMotion && (
          <>
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '-14px',
                left: '-10px',
                zIndex: 2,
                animation: `aureliaComboSparkleTwinkle ${Math.round(cfg.durationMs * 0.78)}ms ease-out 70ms both`,
              }}
            >
              <DiamondOrnament color={cfg.accentColor} size={15} />
            </span>
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '-10px',
                right: '-12px',
                zIndex: 2,
                animation: `aureliaComboSparkleTwinkle ${Math.round(cfg.durationMs * 0.82)}ms ease-out 130ms both`,
              }}
            >
              <DiamondOrnament color="#ffe69c" size={13} />
            </span>
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: '-10px',
                right: '14%',
                zIndex: 2,
                animation: `aureliaComboSparkleTwinkle ${Math.round(cfg.durationMs * 0.72)}ms ease-out 190ms both`,
              }}
            >
              <DiamondOrnament color={cfg.secondarySparkleColor} size={11} />
            </span>
          </>
        )}

        {/* Main celebratory gold plaque — keyed on callout.id for crisp rapid-fire replay */}
        <div
          key={`plaque-${callout.id}`}
          style={bannerStyle}
          onAnimationEnd={(event) => {
            if (!reducedMotion && event.animationName === 'aureliaComboSpringFloat') {
              onCompleteRef.current?.(callout.id);
            }
          }}
        >
          {/* Inner gilt hairline frame */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '3px',
              borderRadius: '14px',
              border: `1px solid ${cfg.innerFrameColor}`,
              pointerEvents: 'none',
            }}
          />

          {/* Metallic specular sheen sweep */}
          {cfg.showSheen && !reducedMotion && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: 0,
                width: '44%',
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,248,220,0.34) 50%, rgba(255,255,255,0) 100%)',
                pointerEvents: 'none',
                animation: `aureliaComboSheen ${Math.round(cfg.durationMs * 0.85)}ms ease-in-out 120ms forwards`,
              }}
            />
          )}

          {/* Bespoke tier crest emblem */}
          {hasCrest && (
            <TierCrestEmblem variant={cfg.crestVariant} gradientId={crestGradientId} />
          )}

          {/* Optional eyebrow subtitle (e.g., SERİ x3) */}
          {callout.subtitle && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '2px',
                fontFamily: "var(--font-sans, 'Plus Jakarta Sans', sans-serif)",
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: cfg.accentColor,
                textShadow: '0 1px 8px rgba(0, 0, 0, 0.7)',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '14px',
                  height: '1px',
                  background: `linear-gradient(90deg, transparent, ${cfg.accentColor})`,
                }}
              />
              <span>{callout.subtitle}</span>
              <span
                aria-hidden="true"
                style={{
                  width: '14px',
                  height: '1px',
                  background: `linear-gradient(90deg, ${cfg.accentColor}, transparent)`,
                }}
              />
            </div>
          )}

          {/* Hero gold-gradient display title */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '9px',
              maxWidth: '100%',
            }}
          >
            {cfg.showSideDiamonds && (
              <DiamondOrnament color={cfg.accentColor} size={hasCrest ? 13 : 10} />
            )}

            <span
              style={{
                fontFamily: "var(--font-display, 'Cinzel', Georgia, serif)",
                fontSize: cfg.fontSize,
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: cfg.letterSpacing,
                textAlign: 'center',
                textTransform: 'uppercase',
                backgroundImage: cfg.titleGradient,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: `drop-shadow(0 2px 10px ${cfg.titleGlow})`,
                whiteSpace: 'nowrap',
              }}
            >
              {callout.title}
            </span>

            {cfg.showSideDiamonds && (
              <DiamondOrnament color={cfg.accentColor} size={hasCrest ? 13 : 10} />
            )}
          </div>

          {/* Gilded points pill */}
          {callout.pointsText && (
            <div
              style={{
                marginTop: '6px',
                padding: '3px 13px',
                borderRadius: '999px',
                background: cfg.pointsBg,
                border: `1px solid ${cfg.pointsBorder}`,
                fontFamily: "var(--font-mono, 'JetBrains Mono', ui-monospace, monospace)",
                fontSize: hasCrest ? '0.94rem' : '0.82rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                fontVariantNumeric: 'tabular-nums',
                color: cfg.pointsColor,
                textShadow: '0 1px 6px rgba(0, 0, 0, 0.65)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              }}
            >
              {callout.pointsText}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComboBanner;
