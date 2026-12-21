import React from 'react';
import {
  Calendar,
  CloudSun,
  FileText,
  Mail,
  MapPin,
  Receipt,
  Star,
  Store,
  Tag,
  Ticket,
} from 'lucide-react';
import type { NormalizedQuiz } from '../types';

interface ReadingDocumentCardProps {
  quiz: NormalizedQuiz;
  japaneseOnly?: boolean;
}

type DocKind =
  | 'meishi'
  | 'menu'
  | 'receipt'
  | 'weather'
  | 'poster'
  | 'review'
  | 'sign'
  | 'schedule'
  | 'message';

function detectDocKind(quiz: NormalizedQuiz): DocKind {
  const s = `${quiz.image_file || ''} ${quiz.question_japanese} ${quiz.image_alt || ''}`.toLowerCase();
  if (s.includes('meishi') || s.includes('名刺')) return 'meishi';
  if (s.includes('menu') || s.includes('メニュー')) return 'menu';
  if (s.includes('receipt') || s.includes('レシート')) return 'receipt';
  if (s.includes('weather') || s.includes('temp') || s.includes('天気') || s.includes('気温')) return 'weather';
  if (s.includes('review') || s.includes('レビュー') || s.includes('blog') || s.includes('ブログ')) return 'review';
  if (s.includes('ticket') || s.includes('券売機') || s.includes('きっぷ')) return 'sign';
  if (s.includes('flyer') || s.includes('poster') || s.includes('matsuri') || s.includes('discount') || s.includes('チラシ') || s.includes('ポスター') || s.includes('exhibit')) return 'poster';
  if (s.includes('schedule') || s.includes('timetable') || s.includes('movie') || s.includes('上映') || s.includes('休館') || s.includes('時間')) return 'schedule';
  if (s.includes('mail') || s.includes('メール') || s.includes('line') || s.includes('chat')) return 'message';
  return 'sign';
}

function extractQuotedText(text: string): string | null {
  const m = text.match(/[「『]([^」』]+)[」』]/);
  if (m) return m[1];
  const colon = text.match(/[:：]\s*([^?？。（(]+)/);
  if (colon && colon[1].trim().length > 2) return colon[1].trim();
  return null;
}

export const ReadingDocumentCard: React.FC<ReadingDocumentCardProps> = ({
  quiz,
  japaneseOnly = false,
}) => {
  const kind = detectDocKind(quiz);
  const quoted = extractQuotedText(quiz.question_japanese);
  const correctOpt = quiz.options.find((o) => o.id === quiz.correct_answer);
  const correctLabel = correctOpt?.text.replace(/\s*\([^)]*\)\s*/g, '').trim() || '';

  const wrap = (header: React.ReactNode, body: React.ReactNode, footerText?: string) => (
    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-600">
        {header}
        <span className="font-mono-num text-[11px] text-slate-400">
          {japaneseOnly
            ? `L${quiz.lesson}`
            : quiz.image_file
              ? quiz.image_file.replace(/\.[^.]+$/, '')
              : `L${quiz.lesson} visual`}
        </span>
      </div>
      <div className="p-4 sm:p-5">{body}</div>
      {footerText && !japaneseOnly && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-1.5 text-[11px] text-slate-500">
          {footerText}
        </div>
      )}
    </div>
  );

  if (kind === 'meishi') {
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <FileText className="h-3.5 w-3.5 text-emerald-600" />
        Business Card · 名刺
      </span>,
      <div className="mx-auto max-w-sm rounded-lg border border-slate-300 bg-white p-5 font-jp shadow-xs">
        <div className="text-base font-bold text-slate-900">
          {correctLabel || 'さくらコンピューター'}
        </div>
        <div className="mt-3 text-lg font-bold tracking-wide text-slate-900">山田 太郎</div>
        <div className="text-xs text-slate-500">Yamada Taro · 営業部</div>
        <div className="mt-4 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
          〒160-0023 東京都新宿区西新宿 1-2-3 · TEL: 03-1234-5678
        </div>
      </div>,
      quiz.image_alt || 'Reconstructed reading card from source question context',
    );
  }

  if (kind === 'menu') {
    const opts = quiz.options.map((o) => o.text.replace(/\s*\([^)]*\)\s*/g, '').trim());
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <Store className="h-3.5 w-3.5 text-amber-600" />
        Restaurant Menu · メニュー
      </span>,
      <div className="mx-auto max-w-md rounded-lg border border-amber-200 bg-amber-50/50 p-4 font-jp">
        <div className="border-b border-amber-200 pb-2 text-center text-sm font-bold text-amber-950">
          おすすめメニュー / MENU
        </div>
        <div className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>単品（バーガー）</span>
            <span className="font-mono-num font-semibold">{opts[1] || '390円'}</span>
          </div>
          <div className="flex justify-between font-bold text-slate-900">
            <span>セット（ドリンク・ポテト付）</span>
            <span className="font-mono-num">{opts[0] || correctLabel || '680円'}</span>
          </div>
          {opts[2] && (
            <div className="flex justify-between text-slate-600">
              <span>ダブルセット</span>
              <span className="font-mono-num">{opts[2]}</span>
            </div>
          )}
        </div>
      </div>,
    );
  }

  if (kind === 'receipt') {
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <Receipt className="h-3.5 w-3.5 text-slate-600" />
        Store Receipt · レシート
      </span>,
      <div className="mx-auto max-w-xs rounded-lg border border-dashed border-slate-300 bg-white p-4 font-mono-num text-xs text-slate-800">
        <div className="mb-2 border-b border-dashed border-slate-300 pb-2 text-center font-jp text-sm font-bold">
          領収書 / レシート
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <span className="font-jp">お買い上げ合計</span>
            <span className="font-semibold">¥860</span>
          </div>
          <div className="flex justify-between">
            <span className="font-jp">お預かり</span>
            <span>¥1,000</span>
          </div>
          <div className="flex justify-between border-t border-dashed border-slate-300 pt-1.5 font-bold text-slate-900">
            <span className="font-jp">お釣り</span>
            <span>{correctLabel || '¥140'}</span>
          </div>
        </div>
      </div>,
    );
  }

  if (kind === 'weather') {
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <CloudSun className="h-3.5 w-3.5 text-sky-600" />
        Weather &amp; Chart · 天気・グラフ
      </span>,
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-sky-100 bg-sky-50/50 p-4 font-jp">
        <div>
          <div className="text-xs font-medium text-sky-700">天気予報 / 気温データ</div>
          <div className="mt-1 text-base font-bold text-slate-900">
            {quoted || correctLabel || quiz.question_japanese.slice(0, 32)}
          </div>
          {!japaneseOnly && (
            <div className="font-si mt-1 text-xs text-slate-600">{quiz.question_sinhala}</div>
          )}
        </div>
        <div className="flex h-12 items-end gap-1.5">
          {[35, 55, 70, 95, 80, 50].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={`w-3 rounded-t ${i === 3 ? 'bg-sky-600' : 'bg-sky-200'}`}
            />
          ))}
        </div>
      </div>,
    );
  }

  if (kind === 'review') {
    const isHigh = quiz.correct_answer === 'False' || quiz.question_japanese.includes('低いですか') || true;
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <Star className="h-3.5 w-3.5 text-amber-500" />
        Review / Blog Post · レビュー
      </span>,
      <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 font-jp">
        <div className="flex items-center gap-1 text-amber-500">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-4 w-4 ${i < (isHigh ? 4 : 2) ? 'fill-amber-400' : 'text-slate-300'}`} />
          ))}
          <span className="ml-2 text-xs font-semibold text-slate-600">4.5 / 5.0</span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-800">
          {quoted || correctLabel || '駅からも近くて便利でした。また利用したいです。'}
        </p>
        {!japaneseOnly && (
          <p className="font-si mt-1 text-xs text-slate-500">
            {quiz.image_alt || quiz.question_sinhala}
          </p>
        )}
      </div>,
    );
  }

  if (kind === 'poster') {
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <Tag className="h-3.5 w-3.5 text-rose-600" />
        Poster / Flyer · ポスター・チラシ
      </span>,
      <div className="rounded-lg border border-rose-200 bg-rose-50/40 p-5 text-center font-jp">
        <div className="text-xs font-semibold uppercase tracking-wide text-rose-600">
          お知らせ · EVENT / SALE
        </div>
        <div className="mt-2 text-lg font-bold text-slate-900">
          {quoted || quiz.question_japanese.split('。')[0]}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {correctLabel ? `要点: ${correctLabel}` : `Lesson ${quiz.lesson}`}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {quiz.book_label}
          </span>
        </div>
      </div>,
    );
  }

  if (kind === 'message') {
    return wrap(
      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
        <Mail className="h-3.5 w-3.5 text-indigo-600" />
        Message / Email · メール・案内
      </span>,
      <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4 font-jp text-sm text-slate-800">
        {quoted || quiz.question_japanese}
      </div>,
    );
  }

  // Default: official notice / sign / ticket screen
  return wrap(
    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
      <Ticket className="h-3.5 w-3.5 text-emerald-600" />
      Reading Notice · 案内・表示
    </span>,
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-center font-jp">
      <div className="text-base font-bold text-slate-900">
        {quoted || quiz.question_japanese}
      </div>
      {quiz.image_alt && !japaneseOnly && (
        <div className="mt-1.5 text-xs text-slate-500">{quiz.image_alt}</div>
      )}
    </div>,
    japaneseOnly
      ? undefined
      : 'Visual prompt card reconstructed from source quiz data (original PNG not in repository).',
  );
};
