import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error) {
    console.error('MyJFT runtime error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <div className="w-full max-w-sm rounded-2xl border border-rose-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 font-jp text-xl font-bold text-rose-600">
              日
            </div>
            <h1 className="text-base font-bold text-slate-900">Something went wrong</h1>
            <p className="mt-1.5 text-xs text-slate-500">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

installZoomGuard();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);

/*
 * iOS Safari zoom guard.
 * touch-action: manipulation alone is not honoured by every iOS version in
 * standalone PWAs, and viewport user-scalable=no is ignored by iOS — rapid
 * taps (e.g. Guide/Undo/Clear in the kanji draw pad) triggered double-tap
 * zoom and the shifted layout made buttons feel dead. Block pinch-gesture
 * events and the second tap of a double-tap, re-firing its click manually
 * so every button still does its own action.
 */
function installZoomGuard() {
  const prevent = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', prevent, { passive: false });
  document.addEventListener('gesturechange', prevent, { passive: false });
  document.addEventListener('gestureend', prevent, { passive: false });
  document.addEventListener('dblclick', prevent, { passive: false });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  let lastTapEnd = 0;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
      }
    },
    { passive: true },
  );
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      const touch = e.changedTouches[0];
      const moved = touch
        ? Math.hypot(touch.clientX - startX, touch.clientY - startY)
        : 999;
      const isQuickTap = now - startTime < 350 && moved < 12;
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest?.(
        'button, a, [role="button"], canvas',
      ) as HTMLElement | null;
      if (isQuickTap && interactive && now - lastTapEnd < 350) {
        // Second tap of a double-tap: stop iOS zooming, keep the action.
        e.preventDefault();
        if (interactive.tagName !== 'CANVAS') interactive.click();
      }
      if (isQuickTap) lastTapEnd = now;
    },
    { passive: false },
  );
}
/*
 * PWA updates: check for a new service worker on load, on focus/visibility
 * return and every minute, and show a visible update banner instead of
 * silently staying on a cached old build (installed iOS PWAs otherwise
 * check rarely).
 */
if ('serviceWorker' in navigator) {
  import('virtual:pwa-register')
    .then(({ registerSW }) => {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          if (document.getElementById('myjft-update-banner')) return;
          const banner = document.createElement('div');
          banner.id = 'myjft-update-banner';
          banner.setAttribute(
            'style',
            'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:9999;display:flex;align-items:center;gap:10px;background:#064e3b;color:#fff;border-radius:16px;padding:12px 14px;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)',
          );
          const text = document.createElement('span');
          text.textContent = 'අලුත් version එකක් තියෙනවා';
          text.style.flex = '1';
          const btn = document.createElement('button');
          btn.textContent = 'Update කරන්න';
          btn.setAttribute(
            'style',
            'background:#fff;color:#064e3b;border:0;border-radius:10px;padding:10px 14px;font:700 14px system-ui,sans-serif;min-height:44px',
          );
          btn.addEventListener('click', () => void updateSW(true));
          banner.append(text, btn);
          document.body.appendChild(banner);
        },
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          const check = () => void registration.update().catch(() => undefined);
          check();
          window.setInterval(check, 60_000);
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') check();
          });
          window.addEventListener('focus', check);
        },
      });
    })
    .catch(() => undefined);
}
