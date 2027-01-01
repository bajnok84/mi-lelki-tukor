/**
 * Zero-Trust client-side cryptography, vault session management,
 * dual-confirmation PIN reset validation, and #setup= fragment codec.
 * Browser-native ES module + Node 22+ Web Crypto compatible (0 external deps, 0 PII).
 */

export const PBKDF2_ITERATIONS = 120000;
export const VAULT_LOCK_MODES = Object.freeze(['immediate', '2m', '5m']);

const SETUP_HELPER_MODES = new Set(['lelassulas', 'kimondas']);
const SETUP_LANGS = new Set(['hu', 'en']);

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function getSubtleCrypto() {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('WEB_CRYPTO_UNAVAILABLE');
  }
  return cryptoObj;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64) {
  if (typeof b64 !== 'string' || b64.length === 0 || b64.length % 4 !== 0) {
    return null;
  }
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
    return null;
  }
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url) {
  if (typeof b64url !== 'string' || b64url.length === 0) {
    return null;
  }
  if (!/^[A-Za-z0-9_-]+$/.test(b64url)) {
    return null;
  }
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) {
    b64 += '=';
  }
  return base64ToBytes(b64);
}

async function deriveAesKey(pin, saltBytes, iterations, usages) {
  const { subtle } = getSubtleCrypto();
  const keyMaterial = await subtle.importKey(
    'raw',
    textEncoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    usages
  );
}

/**
 * Checks whether a PIN is exactly 4 numeric digits (usable for partner_a / partner_b).
 * @param {unknown} pin
 * @returns {boolean}
 */
export function isValidPin(pin) {
  return typeof pin === 'string' && /^\d{4}$/.test(pin);
}

/**
 * Encrypts a JSON-serializable object with PBKDF2 (120,000 iter) + AES-GCM (256-bit).
 * @param {unknown} plainObj
 * @param {string} pin
 * @returns {Promise<{ v: 1, alg: 'AES-GCM', iter: 120000, salt: string, iv: string, ct: string }>}
 */
export async function encryptVault(plainObj, pin) {
  if (!isValidPin(pin)) {
    throw new Error('INVALID_PIN');
  }
  const cryptoObj = getSubtleCrypto();
  const salt = cryptoObj.getRandomValues(new Uint8Array(16));
  const iv = cryptoObj.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(pin, salt, PBKDF2_ITERATIONS, ['encrypt']);
  const encoded = textEncoder.encode(JSON.stringify(plainObj ?? null));
  const ctBuffer = await cryptoObj.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  return {
    v: 1,
    alg: 'AES-GCM',
    iter: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(ctBuffer))
  };
}

/**
 * Decrypts a vault package. Never throws an unhandled exception on corrupted data or wrong PIN.
 * @param {unknown} pkg
 * @param {unknown} pin
 * @returns {Promise<{ ok: true, data: any } | { ok: false, error: 'INVALID_PACKAGE' | 'WRONG_PIN_OR_CORRUPTED' }>}
 */
export async function decryptVault(pkg, pin) {
  try {
    if (
      !pkg ||
      typeof pkg !== 'object' ||
      pkg.v !== 1 ||
      pkg.alg !== 'AES-GCM' ||
      typeof pkg.iter !== 'number' ||
      !Number.isInteger(pkg.iter) ||
      pkg.iter <= 0
    ) {
      return { ok: false, error: 'INVALID_PACKAGE' };
    }

    const salt = base64ToBytes(pkg.salt);
    const iv = base64ToBytes(pkg.iv);
    const ct = base64ToBytes(pkg.ct);

    if (!salt || salt.length < 8 || !iv || iv.length !== 12 || !ct || ct.length < 16) {
      return { ok: false, error: 'INVALID_PACKAGE' };
    }

    if (!isValidPin(pin)) {
      return { ok: false, error: 'WRONG_PIN_OR_CORRUPTED' };
    }

    const { subtle } = getSubtleCrypto();
    const key = await deriveAesKey(pin, salt, pkg.iter, ['decrypt']);
    const plainBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ct
    );
    const jsonText = textDecoder.decode(plainBuffer);
    const data = JSON.parse(jsonText);
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'WRONG_PIN_OR_CORRUPTED' };
  }
}

function resolveTimeoutMs(mode) {
  if (mode === '2m') return 120000;
  if (mode === '5m') return 300000;
  return 0;
}

/**
 * Manages automatic vault locking on page visibilitychange.
 * Supports 'immediate' (0 ms), '2m' (120,000 ms), and '5m' (300,000 ms).
 */
export function createVaultSessionManager({ onLock, getTimeoutMode, doc = globalThis.document } = {}) {
  let locked = false;
  let timerId = null;
  let attached = false;

  function clearPendingTimer() {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  }

  function lockNow() {
    clearPendingTimer();
    locked = true;
    if (typeof onLock === 'function') {
      onLock();
    }
  }

  function unlock() {
    clearPendingTimer();
    locked = false;
  }

  function isLocked() {
    return locked;
  }

  function resetTimer() {
    clearPendingTimer();
    if (locked) return;
    const mode = typeof getTimeoutMode === 'function' ? getTimeoutMode() : 'immediate';
    const ms = resolveTimeoutMs(mode);
    if (ms > 0) {
      timerId = setTimeout(lockNow, ms);
    }
  }

  function handleVisibilityChange() {
    if (!doc) return;
    if (doc.visibilityState === 'hidden') {
      clearPendingTimer();
      const mode = typeof getTimeoutMode === 'function' ? getTimeoutMode() : 'immediate';
      const ms = resolveTimeoutMs(mode);
      if (ms === 0) {
        lockNow();
      } else {
        timerId = setTimeout(lockNow, ms);
      }
    } else if (doc.visibilityState === 'visible') {
      clearPendingTimer();
    }
  }

  function attach() {
    if (attached || !doc || typeof doc.addEventListener !== 'function') return;
    doc.addEventListener('visibilitychange', handleVisibilityChange);
    attached = true;
  }

  function detach() {
    clearPendingTimer();
    if (!attached || !doc || typeof doc.removeEventListener !== 'function') return;
    doc.removeEventListener('visibilitychange', handleVisibilityChange);
    attached = false;
  }

  return {
    attach,
    detach,
    resetTimer,
    lockNow,
    isLocked,
    unlock
  };
}

/**
 * Dual-confirmation validation for destructive PIN reset.
 * @param {string} confirmA
 * @param {string} confirmB
 * @param {string} expectedPhrase
 * @returns {boolean}
 */
export function validatePinResetConfirmation(confirmA, confirmB, expectedPhrase) {
  if (
    typeof confirmA !== 'string' ||
    typeof confirmB !== 'string' ||
    typeof expectedPhrase !== 'string'
  ) {
    return false;
  }
  const expected = expectedPhrase.trim();
  if (expected.length === 0) return false;
  return confirmA.trim() === expected && confirmB.trim() === expected;
}

function normalizeHelperMode(value, fallback) {
  return SETUP_HELPER_MODES.has(value) ? value : fallback;
}

const SETUP_TEMPLATES = new Set(['editorial', 'playful', 'bento', 'zen']);

function normalizeSetupPayload(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    url: typeof src.url === 'string' ? src.url.trim() : '',
    secret: typeof src.secret === 'string' ? src.secret.trim() : '',
    nameA: typeof src.nameA === 'string' ? src.nameA.trim() : '',
    nameB: typeof src.nameB === 'string' ? src.nameB.trim() : '',
    helperModeA: normalizeHelperMode(src.helperModeA, 'lelassulas'),
    helperModeB: normalizeHelperMode(src.helperModeB, 'kimondas'),
    lang: SETUP_LANGS.has(src.lang) ? src.lang : 'hu',
    template: SETUP_TEMPLATES.has(src.template) ? src.template : 'editorial'
  };
}

/**
 * Encodes allowed setup fields into a #setup=<base64url> fragment.
 * @param {Record<string, unknown>} configObj
 * @returns {string}
 */
export function encodeSetupFragment(configObj) {
  const normalized = normalizeSetupPayload(configObj);
  const bytes = textEncoder.encode(JSON.stringify(normalized));
  return `#setup=${bytesToBase64Url(bytes)}`;
}

/**
 * Decodes a #setup=<base64url> fragment, sanitizing fields and normalizing helper modes.
 * @param {unknown} hashStr
 * @returns {{ ok: true, data: { url: string, secret: string, nameA: string, nameB: string, helperModeA: 'lelassulas' | 'kimondas', helperModeB: 'lelassulas' | 'kimondas', lang: 'hu' | 'en' } } | { ok: false, error: 'INVALID_FRAGMENT' }}
 */
export function decodeSetupFragment(hashStr) {
  try {
    if (typeof hashStr !== 'string' || hashStr.length === 0) {
      return { ok: false, error: 'INVALID_FRAGMENT' };
    }
    const idx = hashStr.indexOf('setup=');
    if (idx === -1) {
      return { ok: false, error: 'INVALID_FRAGMENT' };
    }
    const rawToken = hashStr.slice(idx + 'setup='.length).split('&')[0].trim();
    const bytes = base64UrlToBytes(rawToken);
    if (!bytes) {
      return { ok: false, error: 'INVALID_FRAGMENT' };
    }
    const parsed = JSON.parse(textDecoder.decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'INVALID_FRAGMENT' };
    }
    return {
      ok: true,
      data: normalizeSetupPayload(parsed)
    };
  } catch {
    return { ok: false, error: 'INVALID_FRAGMENT' };
  }
}
