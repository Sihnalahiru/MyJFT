import React from 'react';
import type { KanjiEntry } from '../types';

interface KanjiMnemonicVisualProps {
  kanji: KanjiEntry;
  size?: 'sm' | 'lg';
}

type VisualTheme =
  | 'sun'
  | 'moon'
  | 'fire'
  | 'water'
  | 'tree'
  | 'mountain'
  | 'rain'
  | 'person'
  | 'eye'
  | 'ear'
  | 'mouth'
  | 'hand'
  | 'foot'
  | 'heart'
  | 'food'
  | 'vehicle'
  | 'home'
  | 'money'
  | 'book'
  | 'speech'
  | 'time'
  | 'gate'
  | 'power'
  | 'direction'
  | 'number'
  | 'nature'
  | 'work'
  | 'abstract';

function detectTheme(k: KanjiEntry): VisualTheme {
  const en = k.meanings.english.toLowerCase();
  const rad = k.radical;
  const ch = k.kanji;

  if (ch === '日' || rad === '日' || /\b(sun|day|bright|morning|warm|noon|clear|light)\b/.test(en)) return 'sun';
  if (ch === '月' || rad === '月' || /\b(moon|month|night|evening)\b/.test(en)) return 'moon';
  if (ch === '火' || rad === '火' || rad === '灬' || /\b(fire|burn|heat|hot|cook|flame|summer)\b/.test(en)) return 'fire';
  if (ch === '水' || rad === '水' || rad === '氵' || /\b(water|river|sea|ocean|swim|wash|drink|tea|soup|rain|cold|ice|bath|lake|oil)\b/.test(en)) return 'water';
  if (ch === '雨' || rad === '雨' || /\b(rain|snow|cloud|weather|thunder|electric|typhoon|storm)\b/.test(en)) return 'rain';
  if (ch === '木' || rad === '木' || /\b(tree|wood|forest|flower|grass|plant|fruit|desk|chair|bridge|spring|autumn)\b/.test(en)) return 'tree';
  if (ch === '山' || rad === '山' || /\b(mountain|hill|island|rock|stone|field|rice|earth|soil|ground|park)\b/.test(en)) return 'mountain';
  if (ch === '食' || rad === '食' || rad === '飠' || /\b(eat|food|meal|rice|cook|bread|meat|fish|egg|sweet|spicy|delicious|taste|restaurant)\b/.test(en)) return 'food';
  if (ch === '車' || rad === '車' || rad === '辶' || /\b(car|train|bus|vehicle|road|street|station|go|come|walk|run|travel|drive|move|speed|near|far)\b/.test(en)) return 'vehicle';
  if (ch === '金' || rad === '金' || rad === '貝' || /\b(gold|money|yen|metal|coin|buy|sell|price|cheap|expensive|shop|bank|pay|silver|iron)\b/.test(en)) return 'money';
  if (ch === '目' || rad === '目' || /\b(eye|see|look|watch|view|sleep|blind)\b/.test(en)) return 'eye';
  if (ch === '耳' || rad === '耳' || /\b(ear|hear|listen|sound|music|voice)\b/.test(en)) return 'ear';
  if (ch === '口' || rad === '口' || /\b(mouth|exit|enter|taste|call|shout|say|sing|ask)\b/.test(en)) return 'mouth';
  if (ch === '手' || rad === '手' || rad === '扌' || /\b(hand|hold|take|push|pull|throw|write|make|open|teach|finger|catch)\b/.test(en)) return 'hand';
  if (ch === '足' || rad === '足' || /\b(foot|leg|run|walk|jump|kick|step|stand)\b/.test(en)) return 'foot';
  if (ch === '心' || rad === '心' || rad === '忄' || /\b(heart|mind|feel|love|happy|sad|angry|worry|think|wish|kind|busy|forget|remember)\b/.test(en)) return 'heart';
  if (ch === '言' || rad === '言' || rad === '訁' || /\b(word|speech|speak|talk|language|say|read|story|question|answer|tell|name|letter|mail|call|promise)\b/.test(en)) return 'speech';
  if (ch === '門' || rad === '門' || /\b(gate|door|open|close|room|interval|between|ask|listen)\b/.test(en)) return 'gate';
  if (rad === '宀' || rad === '广' || rad === '户' || /\b(house|home|roof|room|building|hospital|hotel|school|store|shop|safe|live|stay|window|floor|hall)\b/.test(en)) return 'home';
  if (/\b(book|study|learn|school|exam|test|paper|map|photo|picture|library|dictionary|art|music|page|class|student|teacher)\b/.test(en)) return 'book';
  if (/\b(time|hour|minute|second|year|week|clock|early|late|now|before|after|begin|end|season|birthday|holiday|rest|wait)\b/.test(en)) return 'time';
  if (ch === '力' || rad === '力' || /\b(power|strength|move|work|heavy|light|strong|weak|exercise|sport|try|effort|active)\b/.test(en)) return 'power';
  if (rad === '亻' || rad === '人' || rad === '女' || rad === '子' || /\b(person|people|man|woman|child|friend|family|father|mother|brother|sister|meet|help|body|sick|doctor|name)\b/.test(en)) return 'person';
  if (/\b(up|down|left|right|north|south|east|west|middle|center|inside|outside|front|back|side|next|place|direction)\b/.test(en)) return 'direction';
  if (/\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|half|many|few|number|count|big|small|long|short|high|low)\b/.test(en)) return 'number';
  if (/\b(job|office|company|meeting|report|business|plan|rule|free|busy|finish|prepare|start|stop|check)\b/.test(en)) return 'work';
  if (/\b(sky|air|wind|bird|dog|cat|animal|flower|color|red|blue|white|black|green)\b/.test(en)) return 'nature';
  return 'abstract';
}

const THEME_STYLES: Record<VisualTheme, { bg: string; stroke: string; fill: string; label: string }> = {
  sun: { bg: '#fffbeb', stroke: '#d97706', fill: '#fde68a', label: 'Sun / Day' },
  moon: { bg: '#f1f5f9', stroke: '#334155', fill: '#cbd5e1', label: 'Moon / Night' },
  fire: { bg: '#fff1f2', stroke: '#e11d48', fill: '#fecdd3', label: 'Fire / Heat' },
  water: { bg: '#ecfeff', stroke: '#0891b2', fill: '#a5f3fc', label: 'Water / Liquid' },
  rain: { bg: '#eff6ff', stroke: '#2563eb', fill: '#bfdbfe', label: 'Weather / Rain' },
  tree: { bg: '#ecfdf5', stroke: '#059669', fill: '#a7f3d0', label: 'Tree / Plant' },
  mountain: { bg: '#f0fdf4', stroke: '#15803d', fill: '#bbf7d0', label: 'Earth / Nature' },
  food: { bg: '#fff7ed', stroke: '#ea580c', fill: '#fed7aa', label: 'Food / Meal' },
  vehicle: { bg: '#f0f9ff', stroke: '#0284c7', fill: '#bae6fd', label: 'Travel / Move' },
  money: { bg: '#fefce8', stroke: '#ca8a04', fill: '#fef08a', label: 'Money / Shop' },
  eye: { bg: '#f0fdfa', stroke: '#0d9488', fill: '#99f6e4', label: 'Sight / Look' },
  ear: { bg: '#fdf4ff', stroke: '#a21caf', fill: '#f5d0fe', label: 'Hear / Sound' },
  mouth: { bg: '#fff1f2', stroke: '#be123c', fill: '#fecdd3', label: 'Mouth / Entry' },
  hand: { bg: '#fffbeb', stroke: '#b45309', fill: '#fde68a', label: 'Hand / Action' },
  foot: { bg: '#f0fdf4', stroke: '#16a34a', fill: '#bbf7d0', label: 'Foot / Step' },
  heart: { bg: '#fff1f2', stroke: '#e11d48', fill: '#fecdd3', label: 'Heart / Feel' },
  speech: { bg: '#eef2ff', stroke: '#4f46e5', fill: '#c7d2fe', label: 'Speech / Word' },
  gate: { bg: '#f8fafc', stroke: '#475569', fill: '#cbd5e1', label: 'Gate / Door' },
  home: { bg: '#f0fdf4', stroke: '#047857', fill: '#a7f3d0', label: 'Place / Home' },
  book: { bg: '#ecfdf5', stroke: '#059669', fill: '#d1fae5', label: 'Study / Book' },
  time: { bg: '#f8fafc', stroke: '#0f766e', fill: '#99f6e4', label: 'Time / Date' },
  power: { bg: '#fef2f2', stroke: '#dc2626', fill: '#fecaca', label: 'Power / Move' },
  person: { bg: '#f0fdf4', stroke: '#059669', fill: '#a7f3d0', label: 'Person / Life' },
  direction: { bg: '#f1f5f9', stroke: '#0f172a', fill: '#e2e8f0', label: 'Direction' },
  number: { bg: '#f8fafc', stroke: '#059669', fill: '#d1fae5', label: 'Number / Size' },
  work: { bg: '#f8fafc', stroke: '#334155', fill: '#cbd5e1', label: 'Work / Office' },
  nature: { bg: '#ecfdf5', stroke: '#16a34a', fill: '#bbf7d0', label: 'Sky / Nature' },
  abstract: { bg: '#f8fafc', stroke: '#059669', fill: '#d1fae5', label: 'Concept' },
};

function renderPictograph(theme: VisualTheme, stroke: string, fill: string): React.ReactNode {
  switch (theme) {
    case 'sun':
      return (
        <>
          <circle cx="32" cy="32" r="11" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round">
            <line x1="32" y1="10" x2="32" y2="16" />
            <line x1="32" y1="48" x2="32" y2="54" />
            <line x1="10" y1="32" x2="16" y2="32" />
            <line x1="48" y1="32" x2="54" y2="32" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
            <line x1="43" y1="43" x2="47.5" y2="47.5" />
            <line x1="47.5" y1="16.5" x2="43" y2="21" />
            <line x1="21" y1="43" x2="16.5" y2="47.5" />
          </g>
        </>
      );
    case 'moon':
      return (
        <>
          <path d="M40 16 A16 16 0 1 0 46 42 A12 12 0 1 1 40 16 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="44" cy="22" r="2" fill={stroke} />
          <circle cx="49" cy="30" r="1.5" fill={stroke} />
        </>
      );
    case 'fire':
      return (
        <path
          d="M32 12 C37 22, 46 27, 46 39 A14 14 0 0 1 18 39 C18 30, 24 25, 27 20 C27 25, 30 27, 32 12 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case 'water':
      return (
        <path
          d="M32 12 C23 26, 17 33, 17 41 A15 15 0 0 0 47 41 C47 33, 41 26, 32 12 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      );
    case 'rain':
      return (
        <>
          <path d="M18 34 H46 A9 9 0 0 0 44 17 A11 11 0 0 0 22 18 A8 8 0 0 0 18 34 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <g stroke={stroke} strokeWidth="2.5" strokeLinecap="round">
            <line x1="23" y1="41" x2="20" y2="50" />
            <line x1="33" y1="41" x2="30" y2="50" />
            <line x1="43" y1="41" x2="40" y2="50" />
          </g>
        </>
      );
    case 'tree':
      return (
        <>
          <circle cx="32" cy="24" r="13" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <line x1="32" y1="32" x2="32" y2="52" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="22" y1="52" x2="42" y2="52" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'mountain':
      return (
        <>
          <polygon points="10,48 27,18 44,48" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="30,48 42,26 54,48" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    case 'food':
      return (
        <>
          <path d="M14 34 H50 A18 16 0 0 1 14 34 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="22" y1="50" x2="42" y2="50" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 27 C24 22, 27 22, 27 17 M32 27 C32 21, 35 21, 35 16 M40 27 C40 22, 43 22, 43 18" stroke={stroke} strokeWidth="2" strokeLinecap="round" fill="none" />
        </>
      );
    case 'vehicle':
      return (
        <>
          <rect x="14" y="18" width="36" height="24" rx="5" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <line x1="14" y1="30" x2="50" y2="30" stroke={stroke} strokeWidth="2" />
          <circle cx="23" cy="46" r="4" fill="#fff" stroke={stroke} strokeWidth="2.5" />
          <circle cx="41" cy="46" r="4" fill="#fff" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'money':
      return (
        <>
          <circle cx="32" cy="32" r="19" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M25 22 L32 32 L39 22 M32 32 V45 M25 35 H39 M25 40 H39" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      );
    case 'eye':
      return (
        <>
          <path d="M10 32 Q32 12 54 32 Q32 52 10 32 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="6" fill={stroke} />
        </>
      );
    case 'ear':
      return (
        <path d="M26 24 A10 10 0 1 1 42 36 C38 40, 38 48, 30 48 C25 48, 22 44, 22 40" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      );
    case 'mouth':
      return (
        <rect x="16" y="19" width="32" height="26" rx="5" fill={fill} stroke={stroke} strokeWidth="2.5" />
      );
    case 'hand':
      return (
        <path d="M21 34 V19 A2.5 2.5 0 0 1 26 19 V30 M26 28 V14 A2.5 2.5 0 0 1 31 14 V30 M31 28 V15 A2.5 2.5 0 0 1 36 15 V30 M36 28 V19 A2.5 2.5 0 0 1 41 19 V37 C41 46, 36 51, 29 51 C21 51, 17 44, 15 36 A2.5 2.5 0 0 1 20 34 Z" fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      );
    case 'foot':
      return (
        <>
          <path d="M18 46 L28 22 L38 46" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="28" cy="14" r="5" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <line x1="14" y1="50" x2="46" y2="50" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'heart':
      return (
        <path d="M32 50 C14 38, 12 21, 23 18 C28 17, 31 21, 32 23 C33 21, 36 17, 41 18 C52 21, 50 38, 32 50 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      );
    case 'speech':
      return (
        <path d="M14 18 H50 V40 H28 L18 49 V40 H14 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      );
    case 'gate':
      return (
        <>
          <rect x="14" y="16" width="15" height="34" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <rect x="35" y="16" width="15" height="34" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <line x1="10" y1="16" x2="54" y2="16" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case 'home':
      return (
        <>
          <polygon points="10,30 32,12 54,30" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="17" y="30" width="30" height="20" fill="#fff" stroke={stroke} strokeWidth="2.5" />
          <rect x="28" y="38" width="8" height="12" fill={fill} stroke={stroke} strokeWidth="2" />
        </>
      );
    case 'book':
      return (
        <>
          <path d="M12 18 Q22 14 32 19 Q42 14 52 18 V48 Q42 44 32 49 Q22 44 12 48 Z" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="32" y1="19" x2="32" y2="49" stroke={stroke} strokeWidth="2.5" />
        </>
      );
    case 'time':
      return (
        <>
          <circle cx="32" cy="32" r="19" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <polyline points="32,20 32,33 41,37" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'power':
      return (
        <polygon points="35,10 17,34 31,34 27,54 47,28 33,28" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
      );
    case 'person':
      return (
        <>
          <circle cx="32" cy="20" r="8" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M16 50 C16 37, 48 37, 48 50" fill={fill} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
    case 'direction':
      return (
        <>
          <circle cx="32" cy="32" r="19" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <polygon points="32,16 38,32 32,48 26,32" fill="#fff" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'number':
      return (
        <>
          <rect x="13" y="13" width="16" height="16" rx="3" fill={fill} stroke={stroke} strokeWidth="2.2" />
          <rect x="35" y="13" width="16" height="16" rx="3" fill="#fff" stroke={stroke} strokeWidth="2.2" />
          <rect x="13" y="35" width="16" height="16" rx="3" fill="#fff" stroke={stroke} strokeWidth="2.2" />
          <rect x="35" y="35" width="16" height="16" rx="3" fill={fill} stroke={stroke} strokeWidth="2.2" />
        </>
      );
    case 'work':
      return (
        <>
          <rect x="13" y="21" width="38" height="27" rx="4" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <path d="M24 21 V15 H40 V21" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="13" y1="33" x2="51" y2="33" stroke={stroke} strokeWidth="2" />
        </>
      );
    case 'nature':
    default:
      return (
        <>
          <circle cx="32" cy="32" r="16" fill={fill} stroke={stroke} strokeWidth="2.5" />
          <text x="32" y="38" textAnchor="middle" fontSize="16" fontWeight="700" fill={stroke}>
            字
          </text>
        </>
      );
  }
}

export const KanjiMnemonicVisual: React.FC<KanjiMnemonicVisualProps> = ({ kanji, size = 'sm' }) => {
  const theme = detectTheme(kanji);
  const style = THEME_STYLES[theme];

  if (size === 'lg') {
    return (
      <div
        className="flex items-center gap-4 rounded-xl border border-slate-200 p-3.5"
        style={{ backgroundColor: style.bg }}
      >
        <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
          {renderPictograph(theme, style.stroke, style.fill)}
        </svg>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: style.stroke }}>
            Visual Anchor · {style.label}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900">
            <span className="font-jp mr-2 text-lg">{kanji.kanji}</span>
            {kanji.meanings.english}
          </div>
          <div className="font-si text-xs font-medium text-slate-700">{kanji.meanings.sinhala}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200/80"
      style={{ backgroundColor: style.bg }}
      title={`${style.label} — ${kanji.meanings.english}`}
    >
      <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
        {renderPictograph(theme, style.stroke, style.fill)}
      </svg>
    </div>
  );
};
