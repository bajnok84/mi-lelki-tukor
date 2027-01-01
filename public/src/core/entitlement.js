/**
 * Entitlement & Billing Layer (0-P2W, White-Hat v2.0).
 * Supports beta_unlocked and freemium modes, Google Play Digital Goods API (TWA),
 * and Stripe HU / Paddle MoR web adapters. Lemon Squeezy is strictly forbidden.
 */

export const MONETIZATION_MODES = Object.freeze(['beta_unlocked', 'freemium']);
export const TIERS = Object.freeze(['free', 'pro', 'beta_unlocked']);
export const BASE_FREE_FEATURES = Object.freeze([
  'rooms_core_4',
  'local_vault',
  'dual_helper_30s',
  'pattern_radar'
]);
export const PRO_FEATURES = Object.freeze([
  'cloud_ai',
  'multi_device_bridge',
  'extra_packs'
]);
export const BILLING_METHODS = Object.freeze([
  'checkEntitlement',
  'restorePurchases',
  'getCatalog'
]);

const ALLOWED_WEB_PROVIDERS = new Set(['stripe_hu', 'paddle_mor']);
const PLAY_BILLING_SERVICE_URL = 'https://play.google.com/billing';

/**
 * Primary Android / TWA billing adapter using the browser Digital Goods API.
 * Feature-detected safely with 0 embedded secrets.
 */
export class PlayBillingAdapter {
  constructor({ win = globalThis.window } = {}) {
    this.win = win || null;
    this.provider = 'play_billing';
  }

  async _getService() {
    if (!this.win || typeof this.win.getDigitalGoodsService !== 'function') {
      return null;
    }
    try {
      return await this.win.getDigitalGoodsService(PLAY_BILLING_SERVICE_URL);
    } catch {
      return null;
    }
  }

  async checkEntitlement() {
    const service = await this._getService();
    if (!service || typeof service.listPurchases !== 'function') {
      return {
        ok: true,
        provider: this.provider,
        available: false,
        active: false,
        tier: 'free',
        purchases: []
      };
    }
    try {
      const purchases = await service.listPurchases();
      const hasPro = Array.isArray(purchases) && purchases.length > 0;
      return {
        ok: true,
        provider: this.provider,
        available: true,
        active: hasPro,
        tier: hasPro ? 'pro' : 'free',
        purchases: Array.isArray(purchases) ? purchases : []
      };
    } catch {
      return {
        ok: false,
        provider: this.provider,
        available: true,
        active: false,
        tier: 'free',
        error: 'PLAY_BILLING_QUERY_FAILED'
      };
    }
  }

  async restorePurchases() {
    const result = await this.checkEntitlement();
    return {
      ...result,
      restored: Boolean(result.ok && result.active)
    };
  }

  async getCatalog() {
    const service = await this._getService();
    if (!service || typeof service.getDetails !== 'function') {
      return {
        ok: true,
        provider: this.provider,
        available: false,
        items: [
          { id: 'mi_pro_monthly', tier: 'pro', period: 'monthly' },
          { id: 'mi_pro_yearly', tier: 'pro', period: 'yearly' }
        ]
      };
    }
    try {
      const details = await service.getDetails(['mi_pro_monthly', 'mi_pro_yearly']);
      return {
        ok: true,
        provider: this.provider,
        available: true,
        items: Array.isArray(details) ? details : []
      };
    } catch {
      return {
        ok: false,
        provider: this.provider,
        available: true,
        items: [],
        error: 'PLAY_CATALOG_FAILED'
      };
    }
  }
}

/**
 * Web billing adapter supporting only 'stripe_hu' or 'paddle_mor'.
 */
export class WebBillingAdapter {
  constructor({ provider = 'stripe_hu', verifyUrl = '', fetchImpl = globalThis.fetch } = {}) {
    if (!ALLOWED_WEB_PROVIDERS.has(provider)) {
      throw new Error(`UNSUPPORTED_WEB_BILLING_PROVIDER: ${String(provider)}`);
    }
    this.provider = provider;
    this.verifyUrl = typeof verifyUrl === 'string' ? verifyUrl.trim() : '';
    this.fetchImpl = typeof fetchImpl === 'function' ? fetchImpl : null;
  }

  async checkEntitlement(token = '') {
    if (!this.verifyUrl || !this.fetchImpl) {
      return {
        ok: true,
        provider: this.provider,
        available: Boolean(this.verifyUrl),
        active: false,
        tier: 'free'
      };
    }
    try {
      const res = await this.fetchImpl(this.verifyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'checkEntitlement', provider: this.provider, token })
      });
      if (!res.ok) {
        return { ok: false, provider: this.provider, active: false, tier: 'free', error: `HTTP_${res.status}` };
      }
      const data = await res.json();
      const tier = data?.tier === 'pro' ? 'pro' : 'free';
      return {
        ok: true,
        provider: this.provider,
        available: true,
        active: tier === 'pro',
        tier
      };
    } catch {
      return { ok: false, provider: this.provider, active: false, tier: 'free', error: 'NETWORK_ERROR' };
    }
  }

  async restorePurchases(token = '') {
    const result = await this.checkEntitlement(token);
    return {
      ...result,
      restored: Boolean(result.ok && result.active)
    };
  }

  async getCatalog() {
    return {
      ok: true,
      provider: this.provider,
      available: true,
      items: [
        { id: 'mi_pro_monthly', tier: 'pro', period: 'monthly', provider: this.provider },
        { id: 'mi_pro_yearly', tier: 'pro', period: 'yearly', provider: this.provider }
      ]
    };
  }
}

/**
 * Creates an entitlement manager enforcing 0-P2W:
 * BASE_FREE_FEATURES and 'free' tier are ALWAYS accessible regardless of mode.
 */
export function createEntitlementManager({
  monetizationMode = 'beta_unlocked',
  provider = null,
  initialTier = 'free'
} = {}) {
  if (!MONETIZATION_MODES.includes(monetizationMode)) {
    throw new Error(`INVALID_MONETIZATION_MODE: ${String(monetizationMode)}`);
  }
  if (!TIERS.includes(initialTier)) {
    throw new Error(`INVALID_TIER: ${String(initialTier)}`);
  }

  let mode = monetizationMode;
  let tier = initialTier;

  function getMode() {
    return mode;
  }

  function setMode(nextMode) {
    if (!MONETIZATION_MODES.includes(nextMode)) {
      throw new Error(`INVALID_MONETIZATION_MODE: ${String(nextMode)}`);
    }
    mode = nextMode;
    return mode;
  }

  function getTier() {
    if (mode === 'beta_unlocked') {
      return 'beta_unlocked';
    }
    return tier;
  }

  function canAccess(target) {
    // 0-P2W guarantee: core free features and 'free' tier are always unlocked.
    if (target === 'free' || BASE_FREE_FEATURES.includes(target)) {
      return true;
    }
    if (mode === 'beta_unlocked') {
      return target === 'pro' || target === 'beta_unlocked' || PRO_FEATURES.includes(target);
    }
    const activeTier = getTier();
    if (activeTier === 'pro' || activeTier === 'beta_unlocked') {
      return target === 'pro' || target === 'beta_unlocked' || PRO_FEATURES.includes(target);
    }
    return false;
  }

  async function checkEntitlement() {
    if (mode === 'beta_unlocked') {
      return { ok: true, mode, tier: 'beta_unlocked', active: true };
    }
    if (provider && typeof provider.checkEntitlement === 'function') {
      const res = await provider.checkEntitlement();
      if (res?.ok && TIERS.includes(res.tier)) {
        tier = res.tier;
      }
      return { ...res, mode, tier: getTier() };
    }
    return { ok: true, mode, tier: getTier(), active: tier === 'pro' };
  }

  async function restorePurchases() {
    if (mode === 'beta_unlocked') {
      return { ok: true, mode, tier: 'beta_unlocked', restored: true };
    }
    if (provider && typeof provider.restorePurchases === 'function') {
      const res = await provider.restorePurchases();
      if (res?.ok && TIERS.includes(res.tier)) {
        tier = res.tier;
      }
      return { ...res, mode, tier: getTier() };
    }
    return { ok: true, mode, tier: getTier(), restored: false };
  }

  async function getCatalog() {
    if (provider && typeof provider.getCatalog === 'function') {
      return provider.getCatalog();
    }
    return {
      ok: true,
      provider: 'none',
      available: false,
      items: [
        { id: 'mi_pro_monthly', tier: 'pro', period: 'monthly' },
        { id: 'mi_pro_yearly', tier: 'pro', period: 'yearly' }
      ]
    };
  }

  return {
    getTier,
    getMode,
    setMode,
    canAccess,
    checkEntitlement,
    restorePurchases,
    getCatalog
  };
}
