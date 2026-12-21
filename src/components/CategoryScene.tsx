import React from 'react';
import type { EssentialCategoryId } from '../data/essentialVocabulary';

/**
 * Animated SVG illustration header that changes per Essential Vocabulary
 * category. Pure inline SVG + CSS keyframes (index.css) so the motion is
 * guaranteed to show on phone Safari — no external animation files.
 */
export const CategoryScene: React.FC<{ category: EssentialCategoryId }> = ({ category }) => (
  <div
    aria-hidden="true"
    className="relative h-28 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 shadow-xs"
  >
    <svg viewBox="0 0 340 112" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      {/* soft background circles */}
      <circle cx="306" cy="8" r="46" fill="#ffffff" opacity="0.10" />
      <circle cx="24" cy="104" r="38" fill="#ffffff" opacity="0.10" />
      <circle cx="170" cy="-18" r="42" fill="#fde68a" opacity="0.16" />
      {category === 'time' && <TimeScene />}
      {category === 'counters' && <CountersScene />}
      {category === 'places' && <PlacesScene />}
      {category === 'food' && <FoodScene />}
      {category === 'family' && <FamilyScene />}
      {category === 'weather' && <WeatherScene />}
      {category === 'transport' && <TransportScene />}
    </svg>
  </div>
);

const TimeScene = () => (
  <g>
    {/* sun / moon */}
    <g className="anim-float">
      <circle cx="52" cy="34" r="15" fill="#fbbf24" />
      <g className="svg-origin anim-spin-slow" stroke="#fde68a" strokeWidth="3" strokeLinecap="round">
        <line x1="52" y1="8" x2="52" y2="14" /><line x1="52" y1="54" x2="52" y2="60" />
        <line x1="26" y1="34" x2="32" y2="34" /><line x1="72" y1="34" x2="78" y2="34" />
        <line x1="34" y1="16" x2="38" y2="20" /><line x1="66" y1="48" x2="70" y2="52" />
        <line x1="70" y1="16" x2="66" y2="20" /><line x1="38" y1="48" x2="34" y2="52" />
      </g>
    </g>
    <path d="M292 22 a15 15 0 1 0 10 24 a12 12 0 1 1 -10 -24z" fill="#e0f2fe" className="anim-glow" />
    {/* clock */}
    <circle cx="170" cy="56" r="42" fill="#ffffff" />
    <circle cx="170" cy="56" r="42" fill="none" stroke="#065f46" strokeWidth="5" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return (
        <circle key={i} cx={170 + 34 * Math.sin(a)} cy={56 - 34 * Math.cos(a)} r={i % 3 === 0 ? 3 : 1.8} fill="#0f766e" />
      );
    })}
    <g className="svg-origin-bottom anim-spin-hour">
      <line x1="170" y1="56" x2="170" y2="34" stroke="#065f46" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g className="svg-origin-bottom anim-spin-minute">
      <line x1="170" y1="56" x2="170" y2="24" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
    </g>
    <circle cx="170" cy="56" r="4.5" fill="#065f46" />
    <text x="96" y="98" fontSize="15" fontWeight="bold" fill="#d1fae5">きょう</text>
    <text x="232" y="98" fontSize="15" fontWeight="bold" fill="#d1fae5">あした</text>
  </g>
);

const CountersScene = () => (
  <g>
    {/* bouncing coins */}
    {[58, 104, 250, 292].map((x, i) => (
      <g key={x} className="anim-bounce-soft" style={{ animationDelay: `${i * 0.22}s` }}>
        <circle cx={x} cy={i % 2 ? 78 : 66} r="17" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
        <text x={x} y={(i % 2 ? 78 : 66) + 6} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#92400e">円</text>
      </g>
    ))}
    {/* counting numbers popping up */}
    {[
      { x: 128, t: 'ひとり', d: '0s' },
      { x: 170, t: 'ふたり', d: '.3s' },
      { x: 216, t: 'さんにん', d: '.6s' },
    ].map((n) => (
      <g key={n.t} className="svg-origin anim-count-pop" style={{ animationDelay: n.d }}>
        <rect x={n.x - 27} y="34" width="54" height="30" rx="15" fill="#ffffff" opacity="0.95" />
        <text x={n.x} y="55" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#065f46">{n.t}</text>
      </g>
    ))}
    <text x="170" y="100" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#fef3c7">
      1 · 2 · 3 · 4 · 5 …
    </text>
  </g>
);

const PlacesScene = () => (
  <g>
    {/* map roads */}
    <path d="M0 84 C80 60 130 96 200 72 S310 44 340 58" fill="none" stroke="#a7f3d0" strokeWidth="7" strokeDasharray="12 9" opacity="0.8" />
    <path d="M40 112 C90 70 150 40 250 26" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="8 8" opacity="0.55" />
    {/* buildings */}
    <g fill="#065f46" opacity="0.85">
      <rect x="36" y="46" width="30" height="46" rx="3" />
      <rect x="74" y="60" width="24" height="32" rx="3" />
      <rect x="262" y="52" width="28" height="40" rx="3" />
    </g>
    <g fill="#fde68a">
      <rect x="43" y="54" width="6" height="6" /><rect x="54" y="54" width="6" height="6" />
      <rect x="43" y="66" width="6" height="6" /><rect x="270" y="60" width="6" height="6" />
      <rect x="281" y="72" width="6" height="6" />
    </g>
    {/* dropping pin */}
    <g className="anim-pin">
      <path d="M170 18 c-15 0 -25 10 -25 23 c0 17 25 38 25 38 s25 -21 25 -38 c0 -13 -10 -23 -25 -23z" fill="#f43f5e" />
      <circle cx="170" cy="41" r="10" fill="#ffffff" />
      <text x="170" y="46" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#be123c">駅</text>
    </g>
    <ellipse cx="170" cy="86" rx="17" ry="4.5" fill="#064e3b" opacity="0.45" className="anim-glow" />
    {/* compass */}
    <g transform="translate(306 84)">
      <circle r="19" fill="#ffffff" opacity="0.95" />
      <g className="svg-origin anim-swing">
        <polygon points="0,-15 4.5,0 0,4 -4.5,0" fill="#f43f5e" />
        <polygon points="0,15 4.5,0 0,-4 -4.5,0" fill="#0f766e" />
      </g>
      <circle r="3" fill="#065f46" />
    </g>
    <text x="118" y="104" fontSize="14" fontWeight="bold" fill="#d1fae5">みぎ →</text>
    <text x="196" y="104" fontSize="14" fontWeight="bold" fill="#d1fae5">← ひだり</text>
  </g>
);

const FoodScene = () => (
  <g>
    {/* steam */}
    {[146, 170, 194].map((x, i) => (
      <path
        key={x}
        d={`M${x} 46 q-6 -9 0 -17 q6 -8 0 -16`}
        fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85"
        className="anim-steam" style={{ animationDelay: `${i * 0.45}s` }}
      />
    ))}
    {/* ramen bowl */}
    <path d="M112 56 h116 c-3 27 -24 42 -58 42 s-55 -15 -58 -42z" fill="#ffffff" />
    <path d="M112 56 h116 c-1 8 -4 15 -9 21 H121 c-5 -6 -8 -13 -9 -21z" fill="#f43f5e" />
    <ellipse cx="170" cy="56" rx="58" ry="8" fill="#fde68a" />
    <circle cx="148" cy="54" r="7" fill="#ffffff" stroke="#f59e0b" strokeWidth="2.5" />
    <circle cx="188" cy="55" r="6" fill="#86efac" />
    <circle cx="170" cy="53" r="5" fill="#fda4af" />
    {/* chopsticks lifting noodles */}
    <g className="anim-float">
      <line x1="196" y1="16" x2="178" y2="52" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
      <line x1="212" y1="20" x2="186" y2="52" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
      <path d="M180 52 q3 10 -2 16 M188 52 q4 9 0 15" fill="none" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
    </g>
    {/* shopping bag */}
    <g className="svg-origin-bottom anim-wiggle">
      <path d="M52 58 h44 l-4 40 a5 5 0 0 1 -5 4 H61 a5 5 0 0 1 -5 -4z" fill="#fbbf24" />
      <path d="M62 58 a12 12 0 0 1 24 0" fill="none" stroke="#92400e" strokeWidth="4" />
      <text x="74" y="86" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#92400e">店</text>
    </g>
    <g className="anim-bounce-soft">
      <circle cx="282" cy="70" r="19" fill="#ef4444" />
      <path d="M282 52 q2 -9 10 -11" fill="none" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="290" cy="44" rx="8" ry="4.5" fill="#22c55e" transform="rotate(-24 290 44)" />
    </g>
  </g>
);

const FamilyScene = () => (
  <g>
    {/* family figures */}
    {[
      { x: 104, h: 52, c: '#38bdf8', d: '0s' },
      { x: 146, h: 46, c: '#f472b6', d: '.25s' },
      { x: 184, h: 34, c: '#fbbf24', d: '.5s' },
      { x: 218, h: 40, c: '#a78bfa', d: '.75s' },
    ].map((p) => (
      <g key={p.x} className="anim-bounce-soft" style={{ animationDelay: p.d }}>
        <circle cx={p.x} cy={96 - p.h} r="11" fill="#fde68a" />
        <path d={`M${p.x - 13} 100 v-${p.h - 18} a13 13 0 0 1 26 0 v${p.h - 18}z`} fill={p.c} />
      </g>
    ))}
    {/* pulsing heart */}
    <g className="svg-origin anim-heart">
      <path
        d="M282 84 c-26 -18 -34 -30 -34 -42 a17 17 0 0 1 34 -6 a17 17 0 0 1 34 6 c0 12 -8 24 -34 42z"
        fill="#f43f5e"
      />
      <path d="M258 44 a10 10 0 0 1 8 -8" fill="none" stroke="#fecdd3" strokeWidth="4" strokeLinecap="round" />
    </g>
    <text x="52" y="46" fontSize="16" fontWeight="bold" fill="#d1fae5">ちち</text>
    <text x="52" y="70" fontSize="16" fontWeight="bold" fill="#d1fae5">はは</text>
  </g>
);

const WeatherScene = () => (
  <g>
    {/* rotating sun */}
    <g className="anim-float">
      <g className="svg-origin anim-spin-slow" stroke="#fde68a" strokeWidth="4" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={64 + 24 * Math.cos(a)} y1={42 + 24 * Math.sin(a)}
              x2={64 + 33 * Math.cos(a)} y2={42 + 33 * Math.sin(a)}
            />
          );
        })}
      </g>
      <circle cx="64" cy="42" r="20" fill="#fbbf24" />
      <circle cx="57" cy="39" r="2.6" fill="#92400e" />
      <circle cx="71" cy="39" r="2.6" fill="#92400e" />
      <path d="M56 48 q8 6 16 0" fill="none" stroke="#92400e" strokeWidth="2.6" strokeLinecap="round" />
    </g>
    {/* drifting cloud + rain */}
    <g className="anim-drift">
      <ellipse cx="196" cy="40" rx="42" ry="19" fill="#ffffff" />
      <ellipse cx="172" cy="48" rx="30" ry="15" fill="#ffffff" />
      <ellipse cx="222" cy="48" rx="30" ry="15" fill="#f1f5f9" />
    </g>
    {[160, 184, 208, 232].map((x, i) => (
      <line
        key={x} x1={x} y1="66" x2={x - 5} y2="78"
        stroke="#7dd3fc" strokeWidth="4" strokeLinecap="round"
        className="anim-rain" style={{ animationDelay: `${i * 0.28}s` }}
      />
    ))}
    {/* snow */}
    {[286, 306, 324].map((x, i) => (
      <text
        key={x} x={x} y={34 + i * 6} fontSize="19" fill="#ffffff"
        className="anim-snow" style={{ animationDelay: `${i * 0.7}s` }}
      >
        ❄
      </text>
    ))}
    <text x="36" y="104" fontSize="15" fontWeight="bold" fill="#fef3c7">はる · なつ</text>
    <text x="238" y="104" fontSize="15" fontWeight="bold" fill="#e0f2fe">あき · ふゆ</text>
  </g>
);

const TransportScene = () => (
  <g>
    {/* station sign */}
    <rect x="252" y="12" width="72" height="30" rx="7" fill="#ffffff" />
    <text x="288" y="33" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#065f46">駅</text>
    <line x1="288" y1="42" x2="288" y2="86" stroke="#a7f3d0" strokeWidth="4" />
    {/* moving train */}
    <g className="anim-train">
      <rect x="86" y="34" width="138" height="42" rx="13" fill="#ffffff" />
      <rect x="86" y="60" width="138" height="9" fill="#059669" />
      {[98, 126, 154, 182].map((x) => (
        <rect key={x} x={x} y="42" width="20" height="15" rx="3.5" fill="#bae6fd" />
      ))}
      <circle cx="218" cy="68" r="4" fill="#fbbf24" />
      {[112, 196].map((x) => (
        <g key={x} className="svg-origin anim-wheel">
          <circle cx={x} cy="82" r="9" fill="#334155" />
          <line x1={x - 7} y1="82" x2={x + 7} y2="82" stroke="#e2e8f0" strokeWidth="3" />
          <line x1={x} y1="75" x2={x} y2="89" stroke="#e2e8f0" strokeWidth="3" />
        </g>
      ))}
    </g>
    {/* track */}
    <line x1="0" y1="92" x2="340" y2="92" stroke="#d6d3d1" strokeWidth="4" />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={12 + i * 29} y1="88" x2={12 + i * 29} y2="99" stroke="#a8a29e" strokeWidth="5" strokeLinecap="round" />
    ))}
    <text x="18" y="30" fontSize="16" fontWeight="bold" fill="#d1fae5">でんしゃ</text>
    <text x="18" y="54" fontSize="14" fontWeight="bold" fill="#a7f3d0">きっぷ 🎫</text>
  </g>
);
