import React, { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const BULB_COLORS = ['#E53935', '#FBC02D', '#43A047', '#FFFFFF'];

/**
 * Simple static fairy lights garland shown along the top edge of every page.
 */
export const ChristmasGarland: React.FC = () => {
  const bulbs = useMemo(() => {
    const count = 24;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const x = t * 1200;
      const segment = (i % 6) / 6;
      const y = 8 + Math.sin(segment * Math.PI) * 14;
      return {
        x,
        y,
        color: BULB_COLORS[i % BULB_COLORS.length]
      };
    });
  }, []);

  return (
    <div
      className="absolute top-0 left-0 right-0 z-40 pointer-events-none overflow-hidden h-10"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="w-full h-10"
      >
        <path
          d="M0,8 Q150,28 300,8 Q450,28 600,8 Q750,28 900,8 Q1050,28 1200,8"
          fill="none"
          stroke="rgba(44, 62, 40, 0.55)"
          strokeWidth="2"
        />
        {bulbs.map((bulb, idx) => (
          <g key={idx}>
            <circle cx={bulb.x} cy={bulb.y + 5} r="6.5" fill={bulb.color} opacity="0.24" />
            <rect
              x={bulb.x - 2}
              y={bulb.y - 1}
              width="4"
              height="3.5"
              rx="1"
              fill="#2C3E28"
            />
            <circle cx={bulb.x} cy={bulb.y + 5} r="3.6" fill={bulb.color} />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Simple static Santa hat accent perched on the hero title.
 */
export const SantaHatAccent: React.FC = () => (
  <svg
    viewBox="0 0 64 56"
    className="w-12 h-10 md:w-16 md:h-14 absolute -top-6 -left-5 md:-top-9 md:-left-7 -rotate-12 pointer-events-none drop-shadow-md"
    aria-hidden="true"
  >
    <path
      d="M8 40 C16 14, 34 6, 54 14 C44 18, 40 26, 40 40 Z"
      fill="#D32F2F"
    />
    <circle cx="55" cy="14" r="5.5" fill="#FFFFFF" />
    <rect x="4" y="37" width="40" height="10" rx="5" fill="#FFFFFF" />
  </svg>
);

const ORNAMENTS = [
  { side: 'left', offset: 'left-5 md:left-12', stringH: 52, size: 22, color: '#D32F2F', cap: '#FBC02D', angle: 7, duration: 2.8, delay: 0 },
  { side: 'left', offset: 'left-16 md:left-28', stringH: 88, size: 18, color: '#FBC02D', cap: '#8D6E63', angle: -6, duration: 3.3, delay: 0.4 },
  { side: 'right', offset: 'right-5 md:right-12', stringH: 60, size: 22, color: '#2E7D32', cap: '#FBC02D', angle: -7, duration: 3.1, delay: 0.2 },
  { side: 'right', offset: 'right-16 md:right-28', stringH: 94, size: 18, color: '#E53935', cap: '#FBC02D', angle: 6, duration: 2.6, delay: 0.5 }
];

/**
 * Only two GSAP-powered hero animations:
 * 1. Gently falling snowflakes
 * 2. Softly swaying hanging ornaments
 */
export const HeroChristmasAnimations: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        left: `${((i * 19 + 7) % 96) + 2}%`,
        size: 3 + (i % 4) * 1.8,
        opacity: 0.35 + (i % 4) * 0.16,
        duration: 7 + (i % 5) * 1.6,
        delay: -(i * 0.8),
        drift: i % 2 === 0 ? 18 : -18
      })),
    []
  );

  useGSAP(
    () => {
      // Animation 1: Falling snowflakes
      gsap.utils.toArray<HTMLElement>('.xmas-flake').forEach((flake, i) => {
        const cfg = snowflakes[i];
        gsap.fromTo(
          flake,
          { y: -24, x: 0 },
          {
            y: '68vh',
            x: cfg.drift,
            duration: cfg.duration,
            delay: cfg.delay,
            ease: 'none',
            repeat: -1
          }
        );
      });

      // Animation 2: Swaying hanging ornaments
      gsap.utils.toArray<HTMLElement>('.xmas-ornament').forEach((ornament, i) => {
        const cfg = ORNAMENTS[i];
        gsap.fromTo(
          ornament,
          { rotation: -cfg.angle },
          {
            rotation: cfg.angle,
            duration: cfg.duration,
            delay: cfg.delay,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            transformOrigin: 'top center'
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Animation 1: Snowflakes */}
      {snowflakes.map((flake, i) => (
        <span
          key={i}
          className="xmas-flake absolute top-0 rounded-full bg-white"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity
          }}
        />
      ))}

      {/* Animation 2: Swaying corner ornaments */}
      {ORNAMENTS.map((orn, i) => (
        <div
          key={i}
          className={`xmas-ornament absolute top-0 ${orn.offset} flex flex-col items-center`}
        >
          <span
            className="w-px bg-white/55"
            style={{ height: orn.stringH }}
          />
          <span
            className="w-2.5 h-1.5 rounded-t-sm"
            style={{ backgroundColor: orn.cap }}
          />
          <span
            className="rounded-full shadow-lg relative"
            style={{
              width: orn.size,
              height: orn.size,
              backgroundColor: orn.color
            }}
          >
            <span className="absolute top-1 left-1.5 w-1.5 h-1.5 rounded-full bg-white/55" />
          </span>
        </div>
      ))}
    </div>
  );
};
