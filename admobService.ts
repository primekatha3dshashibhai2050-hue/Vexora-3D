import {
  AdMob,
  BannerAdOptions,
  BannerAdSize,
  BannerAdPosition,
  AdOptions,
  RewardAdOptions,
} from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// यहाँ अपने Vexora 3D के असली ADMOB AD UNIT IDs डालें
const ADMOB_IDS = {
  BANNER: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',       // अपना Banner ID डालें
  INTERSTITIAL: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX', // अपना Interstitial ID डालें
  REWARDED: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',     // अपना Rewarded ID डालें
};

class AdMobService {
  private isNative = Capacitor.isNativePlatform();
  private initialized = false;

  async initialize(): Promise<void> {
    if (!this.isNative || this.initialized) return;
    try {
      await AdMob.initialize({ initializeForTesting: false });
      this.initialized = true;
    } catch (e) {
      console.error('AdMob init error:', e);
    }
  }

  async showBanner(): Promise<void> {
    if (!this.isNative) return;
    await this.initialize();
    const options: BannerAdOptions = {
      adId: ADMOB_IDS.BANNER,
      adSize: BannerAdSize.BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: false,
    };
    try {
      await AdMob.showBanner(options);
    } catch (e) {
      console.error('Banner error:', e);
    }
  }

  async showInterstitial(): Promise<void> {
    if (!this.isNative) {
      return new Promise((resolve) => setTimeout(resolve, 1500));
    }
    await this.initialize();
    const options: AdOptions = {
      adId: ADMOB_IDS.INTERSTITIAL,
      isTesting: false,
    };
    try {
      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();
    } catch (e) {
      console.error('Interstitial error:', e);
    }
  }

  async showRewardedAd(): Promise<boolean> {
    if (!this.isNative) {
      return new Promise((resolve) => setTimeout(() => resolve(true), 2000));
    }
    await this.initialize();
    const options: RewardAdOptions = {
      adId: ADMOB_IDS.REWARDED,
      isTesting: false,
    };
    try {
      await AdMob.prepareRewardVideoAd(options);
      const reward = await AdMob.showRewardVideoAd();
      return Boolean(reward);
    } catch (e) {
      console.error('Rewarded ad error:', e);
      return false;
    }
  }
}

export const admobService = new AdMobService();
