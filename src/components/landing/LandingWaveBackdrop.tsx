import { type ReactElement, useId } from 'react';

const WAVE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;

export function LandingWaveBackdrop(): ReactElement {
  const id = useId();
  const gradientId = `${id}-wave-stroke`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="h-[460px] w-full sm:h-[580px] md:h-[680px] lg:h-[780px] xl:h-[880px]"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#ea580c" stopOpacity="0" />
            <stop offset="15%" stopColor="#ea580c" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#f97316" stopOpacity="0.82" />
            <stop offset="85%" stopColor="#fb923c" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {WAVE_INDICES.map((index) => {
          const offset = index - 6.5;
          const leftY = 310 + offset * 2.5;
          const cp1X = 320 + index * 15;
          const cp1Y = 580 - index * 32;
          const cp2X = 520 - index * 11;
          const cp2Y = 30 + index * 20;
          const midX = 720 + offset * 5;
          const midY = 300 + offset * 6;
          const cp3X = 920 + index * 12;
          const cp3Y = 585 - index * 22;
          const cp4X = 1130 - index * 13;
          const cp4Y = 95 + index * 20;
          const rightY = 315 - offset * 2.5;
          const opacity = 0.28 + (1 - Math.abs(offset) / 7) * 0.5;

          const pathData = `M -40 ${leftY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${midX} ${midY} C ${cp3X} ${cp3Y}, ${cp4X} ${cp4Y}, 1480 ${rightY}`;

          return (
            <path
              key={index}
              d={pathData}
              stroke={`url(#${gradientId})`}
              strokeWidth="1.65"
              strokeOpacity={opacity.toFixed(2)}
            />
          );
        })}
      </svg>
    </div>
  );
}
