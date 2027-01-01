/**
 * Backend Adapters: GasAdapter (Zero-Trust dual-key GAS), CloudAdapter (multi-tenant REST),
 * LocalMirrorEngine (100% offline NVC/EMK engine with planned Gemma 4 edge hook),
 * and createBackendAdapter with automatic local fallback.
 * 0 external npm dependencies, 0 PII.
 */

export const ADAPTER_METHODS = Object.freeze([
  'ping',
  'aiStep',
  'aiLetter',
  'vaultPull',
  'vaultPush',
  'vaultReset',
  'bridgeList',
  'bridgeSubmit',
  'bridgeDelete'
]);

const DEFAULT_TIMEOUT_MS = 15000;

function generateCryptoNonce() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = cryptoObj.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('WEB_CRYPTO_UNAVAILABLE');
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function buildAdapterMethods(invokeFn) {
  return {
    ping: (payload = {}) => invokeFn('ping', payload),
    aiStep: (payload = {}) => invokeFn('aiStep', payload),
    aiLetter: (payload = {}) => invokeFn('aiLetter', payload),
    vaultPull: (payload = {}) => invokeFn('vaultPull', payload),
    vaultPush: (payload = {}) => invokeFn('vaultPush', payload),
    vaultReset: (payload = {}) => invokeFn('vaultReset', payload),
    bridgeList: (payload = {}) => invokeFn('bridgeList', payload),
    bridgeSubmit: (payload = {}) => invokeFn('bridgeSubmit', payload),
    bridgeDelete: (payload = {}) => invokeFn('bridgeDelete', payload)
  };
}

/**
 * Zero-Trust Google Apps Script Adapter.
 * Uses text/plain;charset=utf-8 POST to avoid CORS preflight, with ts + crypto nonce + secret.
 */
export class GasAdapter {
  constructor({ url = '', secret = '', timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = globalThis.fetch } = {}) {
    this.mode = 'gas';
    this.url = typeof url === 'string' ? url.trim() : '';
    this.secret = typeof secret === 'string' ? secret.trim() : '';
    this.timeoutMs = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
    this.fetchImpl = typeof fetchImpl === 'function' ? fetchImpl : null;
    Object.assign(this, buildAdapterMethods((action, payload) => this._call(action, payload)));
  }

  async _call(action, payload = {}) {
    if (!this.url || !this.secret) {
      return { ok: false, status: 'NOT_CONFIGURED', error: 'GAS_URL_OR_SECRET_MISSING', fallbackEligible: true };
    }
    if (!this.fetchImpl) {
      return { ok: false, status: 'FETCH_UNAVAILABLE', error: 'FETCH_UNAVAILABLE', fallbackEligible: true };
    }

    const body = JSON.stringify({
      ts: Date.now(),
      nonce: generateCryptoNonce(),
      secret: this.secret,
      action,
      payload
    });

    try {
      const res = await fetchWithTimeout(
        this.fetchImpl,
        this.url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body
        },
        this.timeoutMs
      );
      if (!res.ok) {
        return {
          ok: false,
          status: `HTTP_${res.status}`,
          error: `HTTP_${res.status}`,
          fallbackEligible: res.status >= 500
        };
      }
      const data = await res.json();
      return data && typeof data === 'object' ? data : { ok: false, status: 'INVALID_JSON', error: 'INVALID_JSON' };
    } catch (err) {
      const isAbort = err && err.name === 'AbortError';
      return {
        ok: false,
        status: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
        error: isAbort ? 'REQUEST_TIMEOUT' : String(err?.message || 'NETWORK_ERROR'),
        fallbackEligible: true
      };
    }
  }
}

/**
 * Multi-tenant Cloud REST Adapter (Cloudflare Workers + D1 / Supabase contract).
 */
export class CloudAdapter {
  constructor({
    baseUrl = '',
    bearerToken = '',
    roomId = '',
    timeoutMs = DEFAULT_TIMEOUT_MS,
    fetchImpl = globalThis.fetch
  } = {}) {
    this.mode = 'cloud';
    this.baseUrl = typeof baseUrl === 'string' ? baseUrl.trim().replace(/\/+$/, '') : '';
    this.bearerToken = typeof bearerToken === 'string' ? bearerToken.trim() : '';
    this.roomId = typeof roomId === 'string' ? roomId.trim() : '';
    this.timeoutMs = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
    this.fetchImpl = typeof fetchImpl === 'function' ? fetchImpl : null;
    Object.assign(this, buildAdapterMethods((action, payload) => this._call(action, payload)));
  }

  async _call(action, payload = {}) {
    if (!this.baseUrl || !this.bearerToken) {
      return { ok: false, status: 'NOT_CONFIGURED', error: 'CLOUD_CONFIG_MISSING', fallbackEligible: true };
    }
    if (!this.fetchImpl) {
      return { ok: false, status: 'FETCH_UNAVAILABLE', error: 'FETCH_UNAVAILABLE', fallbackEligible: true };
    }

    const endpoint = `${this.baseUrl}/v3/${encodeURIComponent(action)}`;
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.bearerToken}`
    };
    if (this.roomId) {
      headers['X-Room-Id'] = this.roomId;
    }

    try {
      const res = await fetchWithTimeout(
        this.fetchImpl,
        endpoint,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            ts: Date.now(),
            nonce: generateCryptoNonce(),
            payload
          })
        },
        this.timeoutMs
      );
      if (!res.ok) {
        return {
          ok: false,
          status: `HTTP_${res.status}`,
          error: `HTTP_${res.status}`,
          fallbackEligible: res.status >= 500
        };
      }
      const data = await res.json();
      return data && typeof data === 'object' ? data : { ok: false, status: 'INVALID_JSON', error: 'INVALID_JSON' };
    } catch (err) {
      const isAbort = err && err.name === 'AbortError';
      return {
        ok: false,
        status: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
        error: isAbort ? 'REQUEST_TIMEOUT' : String(err?.message || 'NETWORK_ERROR'),
        fallbackEligible: true
      };
    }
  }
}

function buildLocalEmkReflection({ text = '', emotionScore = 5, lang = 'hu' } = {}) {
  const clean = String(text || '').trim();
  const hasContent = clean.length > 0;
  const highIntensity = Number(emotionScore) >= 7;

  if (lang === 'en') {
    const reflection = hasContent
      ? highIntensity
        ? 'I hear strong tension in what you shared. Underneath that reaction, a need for safety, understanding, and being heard may be asking for space right now.'
        : 'Thank you for naming this calmly. What you noticed points toward an underlying need for connection, clarity, and mutual care.'
      : 'Take one quiet breath and notice what feels most alive in you right now, without judging it.';
    return {
      surface: hasContent ? clean.slice(0, 140) : 'Quiet pause before naming the feeling',
      hiddenNeed: highIntensity ? 'Safety, calm pacing, and being heard without blame' : 'Clarity, warmth, and mutual understanding',
      oldPattern: highIntensity ? 'Protective urgency or pulling away under stress' : 'Holding back until pressure builds',
      firstStep: 'Share one short, non-blaming "I feel / I need" sentence when both of you are ready.',
      reflection
    };
  }

  const reflection = hasContent
    ? highIntensity
      ? 'Erős feszültség hallatszik ki abból, amit leírtál. A reakció alatt valószínűleg a biztonság, a meghallgatottság és a nyugodt tempó iránti igény kér most teret.'
      : 'Köszönöm, hogy ezt ilyen tisztán megfogalmaztad. Amit megfigyeltél, egy mélyebb kapcsolódási, tisztánlátási és kölcsönös figyelem iránti igényre mutat.'
    : 'Végy egy nyugodt levegőt, és figyeld meg ítélkezés nélkül, mi van most leginkább jelen benned.';

  return {
    surface: hasContent ? clean.slice(0, 140) : 'Csendes megállás a megnevezés előtt',
    hiddenNeed: highIntensity ? 'Biztonság, kíméletes tempó és ítéletmentes meghallgatás' : 'Tisztánlátás, melegség és kölcsönös megértés',
    oldPattern: highIntensity ? 'Védekező sietség vagy visszahúzódás feszültség alatt' : 'Halogatás, amíg összegyűlik a kimondatlan teher',
    firstStep: 'Ossz meg egyetlen rövid, hibáztatásmentes „Én most ezt érzem / erre lenne szükségem” mondatot.',
    reflection
  };
}

function buildLocalBridgeLetter({ lang = 'hu', partnerA = null, partnerB = null } = {}) {
  const hasA = Boolean(partnerA);
  const hasB = Boolean(partnerB);

  if (lang === 'en') {
    return {
      letter:
        hasA && hasB
          ? 'Both of you showed up with honesty. Beneath the surface friction, you both seem to care deeply about feeling safe, valued, and connected without blame. Start from what you share: a wish to be on the same side.'
          : 'Your reflection is saved locally. Once both partners share their side, the Couple Bridge weaves both perspectives into one calm, blame-free letter.',
      steps: [
        'Day 1–2: Take a 30-second pause before replying whenever tension rises.',
        'Day 3–5: Name one appreciated gesture each evening in two calm sentences.',
        'Day 6–7: Check in for 10 minutes without phones to ask what felt easiest this week.'
      ]
    };
  }

  return {
    letter:
      hasA && hasB
        ? 'Mindketten őszintén jelentetek meg ebben a térben. A felszíni feszültség alatt mindkettőtökben közös a vágy a biztonságra, a megbecsültségre és a hibáztatásmentes kapcsolódásra. Induljatok abból, ami összeköt: ugyanazon az oldalon álltok.'
        : 'A válaszod helyben rögzítve lett. Amint mindkét fél megosztja a saját nézőpontját, a Páros Híd közös, hibáztatásmentes levelet és 3 heti apró lépést állít össze.',
    steps: [
      '1–2. nap: Feszültség esetén tartsatok 30 másodperces lelassító szünetet válaszadás előtt.',
      '3–5. nap: Mondjatok ki este egyetlen apró dolgot, ami jól esett a másiktól.',
      '6–7. nap: Üljetek le 10 percre telefon nélkül, és kérdezzétek meg: mi volt a legkönnyebb ezen a héten?'
    ]
  };
}

/**
 * 100% local NVC (EMK) mirror engine.
 * 0 external network calls, 0 PII, prepared for future Gemma 4 edge inference.
 */
export class LocalMirrorEngine {
  constructor() {
    this.mode = 'local';
    this.edgeBackend = 'planned_gemma4_edge';
    this._vaults = { partner_a: null, partner_b: null };
    this._bridges = new Map();
  }

  async ping() {
    return {
      ok: true,
      status: 'LOCAL_OK',
      version: '3.0',
      mode: 'local',
      edgeBackend: this.edgeBackend,
      aiReady: false,
      apiKeyCount: 0,
      failoverReady: false,
      bridgeCount: this._bridges.size,
      serverTime: new Date().toISOString()
    };
  }

  async aiStep(payload = {}) {
    const lang = payload?.lang === 'en' ? 'en' : 'hu';
    const userText = payload?.userText ?? payload?.answer ?? payload?.text ?? '';
    const emotionScore = payload?.moodBefore ?? payload?.emotionScore ?? 5;
    const mapped = buildLocalEmkReflection({
      text: userText,
      emotionScore,
      lang
    });
    const followUp =
      lang === 'en'
        ? 'What feels most important to protect or clarify underneath this?'
        : 'Mi az, amit a legfontosabb lenne most megvédeni vagy tisztázni emögött?';

    return {
      ok: true,
      status: 'LOCAL_EMK',
      source: 'local',
      edgeBackend: this.edgeBackend,
      aiGenerated: false,
      keySlot: 0,
      fallbackUsed: false,
      followUp,
      ...mapped
    };
  }

  async aiLetter(payload = {}) {
    const lang = payload?.lang === 'en' ? 'en' : 'hu';
    const answers = Array.isArray(payload?.answers) ? payload.answers : [];
    const lastText = answers.length > 0 ? String(answers[answers.length - 1] || '') : '';
    const mapped = buildLocalEmkReflection({
      text: lastText,
      emotionScore: payload?.moodAfter ?? payload?.moodBefore ?? 5,
      lang
    });
    const generated = buildLocalBridgeLetter({
      lang,
      partnerA: payload?.partnerA || true,
      partnerB: payload?.partnerB || true
    });
    return {
      ok: true,
      status: 'LOCAL_EMK',
      source: 'local',
      edgeBackend: this.edgeBackend,
      aiGenerated: false,
      keySlot: 0,
      fallbackUsed: false,
      letter: generated.letter,
      steps: generated.steps,
      patternMap: {
        surface: mapped.surface,
        hiddenNeed: mapped.hiddenNeed,
        oldPattern: mapped.oldPattern,
        firstStep: mapped.firstStep
      }
    };
  }

  async vaultPull(payload = {}) {
    const profileId = payload?.profileId === 'partner_b' ? 'partner_b' : 'partner_a';
    const pkg = this._vaults[profileId] ?? null;
    return {
      ok: true,
      status: pkg ? 'OK' : 'EMPTY',
      profileId,
      pkg
    };
  }

  async vaultPush(payload = {}) {
    const profileId = payload?.profileId === 'partner_b' ? 'partner_b' : 'partner_a';
    this._vaults[profileId] = payload?.pkg ?? null;
    return {
      ok: true,
      status: 'SAVED',
      profileId,
      updatedAt: new Date().toISOString()
    };
  }

  async vaultReset(payload = {}) {
    const profileId = payload?.profileId === 'partner_b' ? 'partner_b' : 'partner_a';
    this._vaults[profileId] = null;
    return {
      ok: true,
      status: 'RESET',
      profileId
    };
  }

  async bridgeList() {
    const bridges = Array.from(this._bridges.values()).map((b) => ({
      id: b.id,
      status: b.status,
      waitingFor: b.waitingFor,
      sharedLetter: b.sharedLetter,
      weeklySteps: b.weeklySteps,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt
    }));
    return {
      ok: true,
      status: 'OK',
      bridges
    };
  }

  async bridgeSubmit(payload = {}) {
    const bridgeId = String(payload?.bridgeId || 'default_bridge');
    const rawProfile = payload?.profileId ?? payload?.partner;
    const profileId = rawProfile === 'partner_b' ? 'partner_b' : 'partner_a';
    const lang = payload?.lang === 'en' ? 'en' : 'hu';
    const now = new Date().toISOString();

    const existing = this._bridges.get(bridgeId) || {
      id: bridgeId,
      rawInputs: { partner_a: null, partner_b: null },
      sharedLetter: null,
      weeklySteps: [],
      status: 'WAITING_PARTNER',
      waitingFor: profileId === 'partner_a' ? 'partner_b' : 'partner_a',
      createdAt: now,
      updatedAt: now
    };

    existing.rawInputs[profileId] = Array.isArray(payload?.answers)
      ? payload.answers
      : [String(payload?.text || '')];
    existing.updatedAt = now;

    const ready = Boolean(existing.rawInputs.partner_a && existing.rawInputs.partner_b);
    if (ready) {
      const generated = buildLocalBridgeLetter({
        lang,
        partnerA: existing.rawInputs.partner_a,
        partnerB: existing.rawInputs.partner_b
      });
      existing.sharedLetter = generated.letter;
      existing.weeklySteps = generated.steps;
      existing.status = 'COMPLETED';
      existing.waitingFor = null;
      // Zero-Trust rawInputs destruction after joint letter generation
      existing.rawInputs = { partner_a: null, partner_b: null };
    } else {
      existing.status = 'WAITING_PARTNER';
      existing.waitingFor = existing.rawInputs.partner_a ? 'partner_b' : 'partner_a';
    }

    this._bridges.set(bridgeId, existing);
    return {
      ok: true,
      status: existing.status,
      bridge: {
        id: existing.id,
        status: existing.status,
        waitingFor: existing.waitingFor,
        sharedLetter: existing.sharedLetter,
        weeklySteps: existing.weeklySteps,
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt
      },
      rawInputsDestroyed: ready
    };
  }

  async bridgeDelete(payload = {}) {
    const bridgeId = String(payload?.bridgeId || 'default_bridge');
    this._bridges.delete(bridgeId);
    return {
      ok: true,
      status: 'DELETED',
      bridgeId
    };
  }
}

/**
 * Creates a backend adapter with 1-line mode selection ('gas' | 'cloud' | 'local')
 * and automatic LocalMirrorEngine fallback when offline or when network/config fails.
 */
export function createBackendAdapter(config = {}) {
  const mode = config?.mode === 'gas' || config?.mode === 'cloud' ? config.mode : 'local';
  const localEngine = new LocalMirrorEngine();

  if (mode === 'local') {
    return localEngine;
  }

  const primary =
    mode === 'gas'
      ? new GasAdapter(config)
      : new CloudAdapter(config);

  const wrapped = { mode, primary, localFallback: localEngine };

  for (const method of ADAPTER_METHODS) {
    wrapped[method] = async (payload = {}) => {
      const isOffline =
        typeof globalThis.navigator !== 'undefined' &&
        globalThis.navigator &&
        globalThis.navigator.onLine === false;

      if (isOffline) {
        const localRes = await localEngine[method](payload);
        return { ...localRes, fallback: true, fallbackReason: 'OFFLINE' };
      }

      const res = await primary[method](payload);
      if (!res?.ok && res?.fallbackEligible) {
        const localRes = await localEngine[method](payload);
        return { ...localRes, fallback: true, fallbackReason: res.status || 'FALLBACK' };
      }
      return res;
    };
  }

  return wrapped;
}
