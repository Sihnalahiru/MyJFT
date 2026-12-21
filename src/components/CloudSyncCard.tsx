import React from 'react';
import type { User } from 'firebase/auth';
import { Cloud, CloudOff, Loader2, LogIn, LogOut, RefreshCw } from 'lucide-react';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

interface CloudSyncCardProps {
  user: User | null;
  authReady: boolean;
  status: CloudSyncStatus;
  lastSyncedAt: string | null;
  errorMessage: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
}

export const CloudSyncCard: React.FC<CloudSyncCardProps> = ({
  user,
  authReady,
  status,
  lastSyncedAt,
  errorMessage,
  onSignIn,
  onSignOut,
  onSyncNow,
}) => {
  if (!authReady) {
    return (
      <section className="flex items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
        <span>Checking cloud sync...</span>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Cloud className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900">Auto Cloud Sync</div>
              <div className="font-si text-[11px] text-slate-600">
                Google login කරලා phone &amp; PC අතර progress automatically sync කරගන්න
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition active:scale-95 hover:bg-emerald-500"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In
          </button>
        </div>
        {errorMessage && (
          <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-medium text-rose-700">
            {errorMessage}
          </p>
        )}
      </section>
    );
  }

  const initials = (user.displayName || user.email || 'U').slice(0, 1).toUpperCase();
  const statusLabel =
    status === 'syncing'
      ? 'Syncing...'
      : status === 'synced'
        ? lastSyncedAt
          ? `Synced ${lastSyncedAt}`
          : 'Synced to cloud'
        : status === 'offline'
          ? 'Offline (will sync later)'
          : status === 'error'
            ? 'Sync issue'
            : 'Ready to sync';

  return (
    <section className="rounded-3xl border border-emerald-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Google user'}
              referrerPolicy="no-referrer"
              className="h-10 w-10 shrink-0 rounded-2xl border border-emerald-200 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-sm font-bold text-white">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-900">
              {user.displayName || 'MyJFT Learner'}
            </div>
            <div className="truncate text-[11px] text-slate-500">{user.email}</div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold">
              {status === 'syncing' ? (
                <Loader2 className="h-3 w-3 animate-spin text-emerald-600" />
              ) : status === 'offline' || status === 'error' ? (
                <CloudOff className="h-3 w-3 text-amber-600" />
              ) : (
                <Cloud className="h-3 w-3 text-emerald-600" />
              )}
              <span
                className={
                  status === 'error'
                    ? 'text-rose-600'
                    : status === 'offline'
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                }
              >
                {statusLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onSyncNow}
            disabled={status === 'syncing'}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-40"
            title="Sync now"
            aria-label="Sync progress now"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${status === 'syncing' ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            Out
          </button>
        </div>
      </div>

      {errorMessage && (
        <p className="mt-2.5 break-words rounded-xl bg-rose-50 px-3 py-1.5 text-[11px] font-medium text-rose-700">
          {errorMessage}
        </p>
      )}
    </section>
  );
};
