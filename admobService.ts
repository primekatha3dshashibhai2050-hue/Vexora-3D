// ============================================================================
// AdMob Unit IDs (Replace test IDs with production Android AdMob IDs for APK)
// ============================================================================
export const BANNER_AD_UNIT_ID = 'ca-app-pub-3940256099942544/6300978111';
export const INTERSTITIAL_AD_UNIT_ID = 'ca-app-pub-3940256099942544/1033173712';
export const REWARDED_AD_UNIT_ID = 'ca-app-pub-3940256099942544/5224354917';

export type RewardAdReason = 'hints' | 'heart';

type BannerListener = (visible: boolean) => void;
type InterstitialListener = (visible: boolean) => void;
type RewardedListener = (state: {
  visible: boolean;
  reason: RewardAdReason;
}) => void;

interface NativeAdMobPlugin {
  initialize?: (options?: Record<string, unknown>) => Promise<void>;
  showBanner?: (options?: Record<string, unknown>) => Promise<void>;
  hideBanner?: () => Promise<void>;
  prepareInterstitial?: (options?: Record<string, unknown>) => Promise<void>;
  showInterstitial?: () => Promise<void>;
  prepareRewardVideoAd?: (options?: Record<string, unknown>) => Promise<void>;
  showRewardVideoAd?: () => Promise<{ type?: string; amount?: number } | void>;
}

function getNativeAdMob(): NativeAdMobPlugin | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AdMob?: NativeAdMobPlugin;
    Capacitor?: { Plugins?: { AdMob?: NativeAdMobPlugin } };
    admob?: NativeAdMobPlugin;
  };
  return win.AdMob ?? win.Capacitor?.Plugins?.AdMob ?? win.admob ?? null;
}

class AdMobService {
  private initialized = false;
  private bannerVisible = false;

  private bannerListeners = new Set<BannerListener>();
  private interstitialListeners = new Set<InterstitialListener>();
  private rewardedListeners = new Set<RewardedListener>();

  private interstitialResolver: (() => void) | null = null;
  private rewardedResolver: ((granted: boolean) => void) | null = null;

  public async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    const native = getNativeAdMob();
    if (native?.initialize) {
      try {
        await native.initialize({ requestTrackingAuthorization: true });
      } catch {
        // Browser preview fallback remains active
      }
    }
  }

  // --------------------------------------------------------------------------
  // 1. PERSISTENT BOTTOM BANNER AD
  // --------------------------------------------------------------------------
  public async showBanner(): Promise<void> {
    await this.initialize();
    this.bannerVisible = true;
    this.bannerListeners.forEach((cb) => cb(true));

    const native = getNativeAdMob();
    if (native?.showBanner) {
      try {
        await native.showBanner({
          adId: BANNER_AD_UNIT_ID,
          adSize: 'BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
        });
      } catch {
        // Browser preview fallback remains visible
      }
    }
  }

  public isBannerVisible(): boolean {
    return this.bannerVisible;
  }

  public subscribeBanner(cb: BannerListener): () => void {
    this.bannerListeners.add(cb);
    cb(this.bannerVisible);
    return () => {
      this.bannerListeners.delete(cb);
    };
  }

  // --------------------------------------------------------------------------
  // 2. EVERY-2-LEVELS INTERSTITIAL AD
  // --------------------------------------------------------------------------
  public subscribeInterstitial(cb: InterstitialListener): () => void {
    this.interstitialListeners.add(cb);
    return () => {
      this.interstitialListeners.delete(cb);
    };
  }

  public async showInterstitial(): Promise<void> {
    await this.initialize();

    const native = getNativeAdMob();
    if (native?.showInterstitial) {
      try {
        if (native.prepareInterstitial) {
          await native.prepareInterstitial({ adId: INTERSTITIAL_AD_UNIT_ID });
        }
        await native.showInterstitial();
        return;
      } catch {
        // Fall through to premium web preview
      }
    }

    return new Promise<void>((resolve) => {
      this.interstitialResolver = resolve;
      this.interstitialListeners.forEach((cb) => cb(true));
    });
  }

  public dismissInterstitial(): void {
    this.interstitialListeners.forEach((cb) => cb(false));
    if (this.interstitialResolver) {
      const resolve = this.interstitialResolver;
      this.interstitialResolver = null;
      resolve();
    }
  }

  // --------------------------------------------------------------------------
  // 3. REWARDED VIDEO AD (+2 Hints / +1 Extra Heart)
  // --------------------------------------------------------------------------
  public subscribeRewarded(cb: RewardedListener): () => void {
    this.rewardedListeners.add(cb);
    return () => {
      this.rewardedListeners.delete(cb);
    };
  }

  public async showRewardedAd(reason: RewardAdReason): Promise<boolean> {
    await this.initialize();

    const native = getNativeAdMob();
    if (native?.showRewardVideoAd) {
      try {
        if (native.prepareRewardVideoAd) {
          await native.prepareRewardVideoAd({ adId: REWARDED_AD_UNIT_ID });
        }
        await native.showRewardVideoAd();
        return true;
      } catch {
        // Fall through to premium web preview
      }
    }

    return new Promise<boolean>((resolve) => {
      this.rewardedResolver = resolve;
      this.rewardedListeners.forEach((cb) => cb({ visible: true, reason }));
    });
  }

  public completeRewardedAd(granted: boolean): void {
    this.rewardedListeners.forEach((cb) =>
      cb({ visible: false, reason: 'hints' })
    );
    if (this.rewardedResolver) {
      const resolve = this.rewardedResolver;
      this.rewardedResolver = null;
      resolve(granted);
    }
  }
}

export const admobService = new AdMobService();
