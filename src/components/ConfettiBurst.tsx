import React, { useMemo } from 'react';

const COLORS = ['#059669', '#f59e0b', '#f43f5e', '#38bdf8', '#a78bfa', '#fbbf24'];

/** Small DOM-particle confetti burst. Re-mount (key change) to fire again. */
export const ConfettiBurst: React.FC<{ pieces?: number }> = ({ pieces = 26 }) => {
  const parts = useMemo(
    () =>
      Array.from({ length: pieces }).map((_, i) => {
        const angle = (i / pieces) * Math.PI * 2 + (i % 5) * 0.24;
        const dist = 62 + ((i * 37) % 78);
        return {
          id: i,
          cx: `${Math.cos(angle) * dist}px`,
          cy: `${Math.sin(angle) * dist * 0.72 + 46}px`,
          cr: `${(i * 83) % 540 - 270}deg`,
          color: COLORS[i % COLORS.length],
          size: 6 + (i % 4) * 2,
          round: i % 3 === 0,
          delay: `${(i % 6) * 0.03}s`,
        };
      }),
    [pieces],
  );
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {parts.map((p) => (
        <span
          key={p.id}
          className="confetti-piece absolute"
          style={
            {
              width: p.size,
              height: p.round ? p.size : p.size * 0.55,
              backgroundColor: p.color,
              borderRadius: p.round ? '9999px' : '2px',
              animationDelay: p.delay,
              '--cx': p.cx,
              '--cy': p.cy,
              '--cr': p.cr,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
};
