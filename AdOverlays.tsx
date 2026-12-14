import React, { useEffect, useState } from 'react';
import {
  Heart,
  Lightbulb,
  Play,
  RefreshCw,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { admobService, RewardAdReason } from '../services/admobService';
import { DifficultyMode } from '../types/game';

/**
 * 1. PERSISTENT BOTTOM BANNER AD (56px height, dark-glass frame + top glowing hairline)
 */
export const PersistentBannerAd: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const unsub = admobService.subscribeBanner((isVis) => {
      setVisible(isVis || true);
    });
    return unsub;
  }, []);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Banner Advertisement"
      className="fixed bottom-0 left-0 right-0 h-[56px] z-50 bg-slate-950/92 backdrop-blur-md border-t border-white/10 shadow-[0_-8px_28px_rgba(15,23,42,0.22)] flex items-center justify-center px-3"
    >
      {/* Subtle top glowing hairline highlight */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/45 to-transparent pointer-events-none"
      />

      <div className="w-[320px] h-[44px] rounded-xl bg-slate-900/85 border border-white/10 px-3 flex items-center justify-between text-xs text-slate-200 select-none shadow-inner">
        <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/30 text-[10px] font-bold tracking-wider text-amber-300">
          AD
        </span>
        <span className="font-mono-tabular text-[11px] text-slate-300">
          [AdMob Banner Ad — 320x50]
        </span>
        <span className="text-[10px] font-semibold text-slate-400">
          Vexora
        </span>
      </div>
    </div>
  );
};

/**
 * 2. EVERY-2-LEVELS INTERSTITIAL AD (5s smooth SVG circular progress countdown)
 */
export const InterstitialAdOverlay: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const DURATION_MS = 5000;

  useEffect(() => {
    return admobService.subscribeInterstitial((visible) => {
      setOpen(visible);
      if (visible) {
        setElapsedMs(0);
      }
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(DURATION_MS, now - start);
      setElapsedMs(next);
      if (next < DURATION_MS) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  if (!open) return null;

  const progress = Math.min(1, elapsedMs / DURATION_MS);
  const secondsLeft = Math.max(0, Math.ceil((DURATION_MS - elapsedMs) / 1000));
  const readyToClose = elapsedMs >= DURATION_MS;

  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interstitial Advertisement"
      className="fixed inset-0 z-[60] bg-slate-950/92 backdrop-blur-md text-white flex flex-col items-center justify-between p-5 sm:p-8"
    >
      {/* Top Bar with 5s Circular Countdown / Close Button */}
      <div className="w-full max-w-lg flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/10 text-xs font-semibold text-slate-300">
          <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold">
            AD
          </span>
          <span>Sponsored Interstitial</span>
        </div>

        {readyToClose ? (
          <button
            onClick={() => admobService.dismissInterstitial()}
            aria-label="Close advertisement"
            className="w-10 h-10 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg hover:bg-slate-200 transition-transform active:scale-95 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <div className="relative w-10 h-10 flex items-center justify-center">
            <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
              <circle
                cx="20"
                cy="20"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="3"
              />
              <circle
                cx="20"
                cy="20"
                r={radius}
                fill="none"
                stroke="#FBBF24"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute text-xs font-mono-tabular font-bold text-white">
              {secondsLeft}
            </span>
          </div>
        )}
      </div>

      {/* Center Premium Sponsor Card */}
      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-slate-900/95 to-slate-950/95 border border-white/12 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.65)]">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-amber-400/25 to-orange-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
          <Sparkles className="w-7 h-7" />
        </div>
        <div className="text-xs font-semibold tracking-wide text-amber-300 mb-1.5">
          ADMOB INTERSTITIAL PREVIEW
        </div>
        <h3 className="text-2xl font-bold tracking-tight mb-2">
          Premium Sponsor Showcase
        </h3>
        <p className="text-sm text-slate-400 mb-7 leading-relaxed">
          Displayed every 2 completed levels. Native Android builds invoke the
          Google Mobile Ads Interstitial SDK directly.
        </p>

        <button
          disabled={!readyToClose}
          onClick={() => admobService.dismissInterstitial()}
          className={`w-full py-3.5 px-5 rounded-2xl text-sm font-bold transition-all ${
            readyToClose
              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.35)] hover:brightness-105 cursor-pointer'
              : 'bg-white/8 border border-white/10 text-slate-400 cursor-not-allowed'
          }`}
        >
          {readyToClose
            ? 'Continue to Next Level'
            : `Next level unlocks in ${secondsLeft}s...`}
        </button>
      </div>

      <div className="text-xs text-slate-500">Vexora 3D · AdMob Sponsor Break</div>
    </div>
  );
};

/**
 * 3. REWARDED VIDEO AD OVERLAY (+2 Hints or +1 Extra Heart)
 */
export const RewardedAdOverlay: React.FC = () => {
  const [state, setState] = useState<{
    visible: boolean;
    reason: RewardAdReason;
  }>({ visible: false, reason: 'hints' });
  const [elapsedMs, setElapsedMs] = useState(0);
  const DURATION_MS = 5000;

  useEffect(() => {
    return admobService.subscribeRewarded((next) => {
      setState(next);
      if (next.visible) {
        setElapsedMs(0);
      }
    });
  }, []);

  useEffect(() => {
    if (!state.visible) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(DURATION_MS, now - start);
      setElapsedMs(next);
      if (next < DURATION_MS) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state.visible]);

  if (!state.visible) return null;

  const progress = Math.min(1, elapsedMs / DURATION_MS);
  const secondsLeft = Math.max(0, Math.ceil((DURATION_MS - elapsedMs) / 1000));
  const rewardReady = elapsedMs >= DURATION_MS;

  const rewardLabel =
    state.reason === 'hints' ? '+2 Free Hints' : '+1 Extra Heart';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rewarded Video Advertisement"
      className="fixed inset-0 z-[65] bg-slate-950/94 backdrop-blur-md text-white flex flex-col items-center justify-between p-5 sm:p-8"
    >
      <div className="w-full max-w-lg flex items-center justify-between">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-white/10 text-xs font-semibold text-amber-300">
          <Play className="w-3 h-3 fill-amber-300" />
          <span>Rewarded Video · {rewardLabel}</span>
        </div>

        <button
          onClick={() => admobService.completeRewardedAd(rewardReady)}
          aria-label={rewardReady ? 'Claim reward' : 'Skip ad'}
          className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/15 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
        >
          {rewardReady ? 'Claim & Close' : 'Cancel'}
        </button>
      </div>

      <div className="w-full max-w-md rounded-3xl bg-gradient-to-b from-slate-900/95 to-slate-950/95 border border-amber-400/25 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.7)]">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-[0_10px_30px_rgba(245,158,11,0.35)]">
          {state.reason === 'hints' ? (
            <Lightbulb className="w-8 h-8" />
          ) : (
            <Heart className="w-8 h-8 fill-slate-950" />
          )}
        </div>

        <div className="text-xs font-semibold tracking-wide text-amber-300 mb-1.5">
          ADMOB REWARDED VIDEO PREVIEW
        </div>
        <h3 className="text-2xl font-bold tracking-tight mb-2">
          {rewardReady ? `Reward Ready: ${rewardLabel}` : `Earning ${rewardLabel}`}
        </h3>
        <p className="text-sm text-slate-400 mb-6">
          {rewardReady
            ? 'Thank you for watching. Tap below to claim your reward immediately.'
            : `Reward unlocks in ${secondsLeft}s...`}
        </p>

        {/* Smooth Watch Progress Bar */}
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-[width] duration-75"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>

        <button
          disabled={!rewardReady}
          onClick={() => admobService.completeRewardedAd(true)}
          className={`w-full py-3.5 px-5 rounded-2xl text-sm font-bold transition-all ${
            rewardReady
              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-[0_8px_28px_rgba(245,158,11,0.4)] hover:brightness-105 cursor-pointer'
              : 'bg-white/8 border border-white/10 text-slate-500 cursor-not-allowed'
          }`}
        >
          {rewardReady
            ? `Claim ${rewardLabel}`
            : `Watching Ad (${secondsLeft}s)...`}
        </button>
      </div>

      <div className="text-xs text-slate-500">
        Watching the full video grants {rewardLabel}
      </div>
    </div>
  );
};

/**
 * 4. GLASSMORPHIC REWARD PROMPT WHEN HINTS REACH 0
 */
interface HintRewardModalProps {
  mode: DifficultyMode;
  checking: boolean;
  onWatchAd: () => void;
  onClose: () => void;
}

export const HintRewardModal: React.FC<HintRewardModalProps> = ({
  mode,
  checking,
  onWatchAd,
  onClose,
}) => {
  const isDark = mode === 'medium';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 pb-[72px] bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl backdrop-blur-xl ${
          isDark
            ? 'bg-[#1A213A]/90 border-white/15 text-slate-100'
            : 'bg-white/90 border-slate-200/90 text-slate-900'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400/25 to-orange-500/20 border border-amber-400/40 flex items-center justify-center text-amber-500 mb-4">
            <Lightbulb className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-bold tracking-tight mb-1.5">
            Out of Hints
          </h2>
          <p
            className={`text-sm mb-6 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Watch a short video ad to unlock 2 extra hints and reveal a clear
            arrow path.
          </p>

          <div className="w-full flex flex-col gap-2.5">
            <button
              onClick={onWatchAd}
              disabled={checking}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 shadow-[0_8px_24px_rgba(245,158,11,0.35)] hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
            >
              <span className="w-6 h-6 rounded-full bg-slate-950/15 flex items-center justify-center">
                <Play className="w-3.5 h-3.5 fill-slate-950" />
              </span>
              <span>
                {checking ? 'Checking Connection...' : 'Watch Ad • +2 Hints'}
              </span>
            </button>

            <button
              onClick={onClose}
              className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-300 hover:bg-white/8'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. OFFLINE DATA MODAL
 */
interface OfflineDataModalProps {
  mode: DifficultyMode;
  checking: boolean;
  onRetry: () => void;
  onCancel: () => void;
}

export const OfflineDataModal: React.FC<OfflineDataModalProps> = ({
  mode,
  checking,
  onRetry,
  onCancel,
}) => {
  const isDark = mode === 'medium';

  return (
    <div className="fixed inset-0 z-[58] flex items-center justify-center p-4 pb-[72px] bg-slate-950/60 backdrop-blur-xs">
      <div
        className={`w-full max-w-sm rounded-3xl p-6 border shadow-2xl ${
          isDark
            ? 'bg-[#1A213A] border-slate-700 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
              isDark
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-amber-50 text-amber-600'
            }`}
          >
            <WifiOff className="w-7 h-7" />
          </div>

          <h2 className="text-xl font-bold tracking-tight mb-1.5">
            Connect Data to Continue
          </h2>
          <p
            className={`text-sm mb-6 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            An active Wi-Fi or Mobile Data connection is required to continue.
          </p>

          <div className="w-full flex flex-col gap-2.5">
            <button
              onClick={onRetry}
              disabled={checking}
              className={`w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              } disabled:opacity-60`}
            >
              <RefreshCw
                className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`}
              />
              <span>
                {checking ? 'Checking Connection...' : 'Retry Connection'}
              </span>
            </button>
            <button
              onClick={onCancel}
              className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
