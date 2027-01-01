/**
 * MI - a lelki tükör (v3.0) — Zero-Trust kétkulcsos Google Apps Script béta-backend
 *
 * Biztonsági elvek (P0-1 .. P0-5, OWASP ASI06):
 * - 0 beégetett API-kulcs, 0 PII, 0 email (titkok kizárólag ScriptProperties-ből).
 * - doGet(e) mindig 405 METHOD_NOT_ALLOWED JSON választ ad.
 * - doPost(e): max. 300 KB (307200 bájt) payload, állandó idejű secret ellenőrzés,
 *   strict_replay_guard (ts ±60 mp, nonce 180 mp CacheService), LockService (5000 ms),
 *   Drive isTrashed() ellenőrzés + írás előtti .bak biztonsági mentés.
 * - Kétkulcsos Gemini automatikus átváltás (15 mp keret, 429/5xx/JSON/hálózati hibánál
 *   azonnali átváltás a 2. kulcsra, 401/403 átugrás, 404 esetén gemini-2.0-flash tartalék).
 * - Páros Híd adatmegsemmisítés: mindkét fél (partner_a + partner_b) 5 válaszának
 *   beérkezésekor elkészül a Közös Híd levél + 3 db 7 napos lépés, majd a nyers
 *   válaszok azonnal törlődnek: bridge.rawInputs = { partner_a: null, partner_b: null }.
 *
 * Fontos: Nem-orvosi / nem-terápiás önismereti tükör (EU AI Act 50. cikk).
 */

var BACKEND_VERSION = '3.0';
var MAX_PAYLOAD_BYTES = 307200; // 300 KB
var REPLAY_WINDOW_MS = 60000; // +-60 mp
var NONCE_TTL_SECONDS = 180; // 180 mp
var LOCK_TIMEOUT_MS = 5000; // 5 mp
var GEMINI_TIMEOUT_MS = 15000; // 15 mp összidőkorlát
var DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
var FALLBACK_GEMINI_MODEL = 'gemini-2.0-flash';
var VALID_PROFILES = ['partner_a', 'partner_b'];
var AI_DISCLAIMER_HU = 'Nem-orvosi, nem-terápiás önismereti tükör (EU AI Act 50. cikk).';
var AI_DISCLAIMER_EN = 'Non-medical, non-therapeutic self-reflection mirror (EU AI Act Art. 50).';

/**
 * Biztonságos naplózás (soha nem ír ki kulcsot, titkot vagy PII-t).
 * @param {string} msg
 */
function safeLog_(msg) {
  var text = '[MI-Backend] ' + String(msg || '');
  if (typeof Logger !== 'undefined' && Logger && typeof Logger.log === 'function') {
    Logger.log(text);
  } else if (typeof console !== 'undefined' && console && typeof console.log === 'function') {
    console.log(text);
  }
}

/**
 * UTF-8 bájthossz számítása GAS és Node VM környezetben is.
 * @param {string} str
 * @return {number}
 */
function getUtf8ByteLength_(str) {
  var s = String(str || '');
  if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.newBlob === 'function') {
    return Utilities.newBlob(s).getBytes().length;
  }
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(s).length;
  }
  var bytes = 0;
  for (var i = 0; i < s.length; i++) {
    var code = s.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i++;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

/**
 * JSON HTTP válasz építése ContentService segítségével.
 * @param {Object} payload
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function jsonResponse_(payload) {
  var body = JSON.stringify(payload);
  var out = ContentService.createTextOutput(body);
  if (out && typeof out.setMimeType === 'function' && ContentService.MimeType) {
    out.setMimeType(ContentService.MimeType.JSON);
  }
  return out;
}

/**
 * Állandó idejű karakterlánc-összehasonlítás időzítéses támadás ellen.
 * @param {string} a
 * @param {string} b
 * @return {boolean}
 */
function constantTimeEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }
  var lenA = a.length;
  var lenB = b.length;
  var maxLen = lenA > lenB ? lenA : lenB;
  var diff = lenA ^ lenB;
  for (var i = 0; i < maxLen; i++) {
    var ca = i < lenA ? a.charCodeAt(i) : 0;
    var cb = i < lenB ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0 && lenA > 0;
}

/**
 * Beállított Gemini API-kulcsok beolvasása ScriptProperties-ből (0 nyers kulcs logolása).
 * @param {Object=} props
 * @return {Array<{slot: number, key: string}>}
 */
function getConfiguredApiKeys(props) {
  var sp = props || PropertiesService.getScriptProperties();
  var keys = [];
  var seen = {};
  var k1 = sp && typeof sp.getProperty === 'function' ? String(sp.getProperty('GEMINI_API_KEY') || '').trim() : '';
  var k2 = sp && typeof sp.getProperty === 'function' ? String(sp.getProperty('GEMINI_API_KEY_2') || '').trim() : '';

  if (k1) {
    keys.push({ slot: 1, key: k1 });
    seen[k1] = true;
  }
  if (k2 && !seen[k2]) {
    keys.push({ slot: 2, key: k2 });
  }
  return keys;
}

/**
 * Szigorú replay-védelem: ts +-60 mp ablak + nonce 180 mp CacheService tárolás.
 * @param {number} ts
 * @param {string} nonce
 * @param {Object=} cacheOverride
 * @return {{ok: boolean, status?: number, error?: string, reason?: string}}
 */
function strict_replay_guard(ts, nonce, cacheOverride) {
  var now = Date.now();
  var numTs = typeof ts === 'number' ? ts : Number(ts);
  if (!Number.isFinite(numTs)) {
    return { ok: false, status: 403, error: 'REPLAY_DETECTED', reason: 'INVALID_TIMESTAMP' };
  }
  if (Math.abs(now - numTs) > REPLAY_WINDOW_MS) {
    return { ok: false, status: 403, error: 'REPLAY_DETECTED', reason: 'TIMESTAMP_OUT_OF_WINDOW' };
  }

  var cleanNonce = typeof nonce === 'string' ? nonce.trim() : '';
  if (cleanNonce.length < 8 || cleanNonce.length > 128) {
    return { ok: false, status: 403, error: 'REPLAY_DETECTED', reason: 'INVALID_NONCE' };
  }

  var cache = cacheOverride || CacheService.getScriptCache();
  var cacheKey = 'mi_nonce_' + cleanNonce;
  var existing = cache.get(cacheKey);
  if (existing !== null && existing !== undefined && existing !== '') {
    return { ok: false, status: 403, error: 'REPLAY_DETECTED', reason: 'NONCE_REUSED' };
  }
  cache.put(cacheKey, '1', NONCE_TTL_SECONDS);
  return { ok: true };
}

/**
 * HTTP GET kérések szigorú tiltása (405 METHOD_NOT_ALLOWED).
 * @param {Object} e
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  return jsonResponse_({
    ok: false,
    status: 405,
    error: 'METHOD_NOT_ALLOWED',
    version: BACKEND_VERSION
  });
}

/**
 * HTTP POST belépési pont (Zero-Trust, 300 KB limit, replay-őr, LockService).
 * @param {Object} e
 * @return {GoogleAppsScript.Content.TextOutput}
 */
function doPost(e) {
  var rawBody = e && e.postData && typeof e.postData.contents === 'string' ? e.postData.contents : '';
  if (!rawBody) {
    return jsonResponse_({ ok: false, status: 400, error: 'EMPTY_BODY' });
  }

  if (getUtf8ByteLength_(rawBody) > MAX_PAYLOAD_BYTES) {
    return jsonResponse_({ ok: false, status: 413, error: 'PAYLOAD_TOO_LARGE' });
  }

  var req;
  try {
    req = JSON.parse(rawBody);
  } catch (err) {
    return jsonResponse_({ ok: false, status: 400, error: 'INVALID_JSON' });
  }

  if (!req || typeof req !== 'object' || Array.isArray(req)) {
    return jsonResponse_({ ok: false, status: 400, error: 'INVALID_REQUEST' });
  }

  var props = PropertiesService.getScriptProperties();
  var configuredSecret = String((props && props.getProperty('APP_ROOM_SECRET')) || '').trim();
  if (!configuredSecret) {
    return jsonResponse_({ ok: false, status: 500, error: 'SERVER_MISCONFIGURED' });
  }

  var providedSecret = typeof req.secret === 'string' ? req.secret : '';
  if (!constantTimeEquals(providedSecret, configuredSecret)) {
    return jsonResponse_({ ok: false, status: 401, error: 'UNAUTHORIZED' });
  }

  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    locked = lock.tryLock(LOCK_TIMEOUT_MS);
  } catch (lockErr) {
    locked = false;
  }

  if (!locked) {
    return jsonResponse_({ ok: false, status: 503, error: 'SERVER_BUSY' });
  }

  try {
    var replayCheck = strict_replay_guard(req.ts, req.nonce);
    if (!replayCheck.ok) {
      return jsonResponse_({
        ok: false,
        status: 403,
        error: 'REPLAY_DETECTED',
        reason: replayCheck.reason
      });
    }

    var action = typeof req.action === 'string' ? req.action.trim() : '';
    var payload = req.payload && typeof req.payload === 'object' ? req.payload : {};
    var result = dispatchAction_(action, payload, props);
    return jsonResponse_(result);
  } catch (dispatchErr) {
    safeLog_('Végponti hiba (' + String(req.action || '') + '): ' + String(dispatchErr && dispatchErr.message ? dispatchErr.message : dispatchErr));
    var code = dispatchErr && dispatchErr.code ? dispatchErr.code : 'INTERNAL_ERROR';
    var status = dispatchErr && dispatchErr.status ? dispatchErr.status : 500;
    return jsonResponse_({ ok: false, status: status, error: code });
  } finally {
    try {
      lock.releaseLock();
    } catch (releaseErr) {
      // Zárolás elengedése hiba esetén sem akadályozza a választ
    }
  }
}

/**
 * Kérés átirányítása a 9 támogatott végpont egyikére.
 * @param {string} action
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function dispatchAction_(action, payload, props) {
  switch (action) {
    case 'ping':
      return handlePing_(props);
    case 'aiStep':
      return handleAiStep_(payload, props);
    case 'aiLetter':
      return handleAiLetter_(payload, props);
    case 'vaultPull':
      return handleVaultPull_(payload, props);
    case 'vaultPush':
      return handleVaultPush_(payload, props);
    case 'vaultReset':
      return handleVaultReset_(payload, props);
    case 'bridgeList':
      return handleBridgeList_(props);
    case 'bridgeSubmit':
      return handleBridgeSubmit_(payload, props);
    case 'bridgeDelete':
      return handleBridgeDelete_(payload, props);
    default:
      return { ok: false, status: 400, error: 'UNKNOWN_ACTION' };
  }
}

/**
 * Profilazonosító validálása (0-PII: kizárólag partner_a vagy partner_b).
 * @param {string} profileId
 * @return {boolean}
 */
function isValidProfileId_(profileId) {
  return VALID_PROFILES.indexOf(profileId) !== -1;
}

/**
 * Üres adattár szerkezet.
 * @return {Object}
 */
function createEmptyStore_() {
  return {
    version: BACKEND_VERSION,
    updatedAt: new Date().toISOString(),
    vaults: {
      partner_a: null,
      partner_b: null
    },
    bridges: {}
  };
}

/**
 * Drive JSON adattároló beolvasása isTrashed() ellenőrzéssel.
 * @param {Object} props
 * @param {boolean=} allowMissingId
 * @return {{file: Object|null, rawText: string, store: Object}}
 */
function readDriveStore_(props, allowMissingId) {
  var fileId = String((props && props.getProperty('DATA_FILE_ID')) || '').trim();
  if (!fileId) {
    if (allowMissingId) {
      return { file: null, rawText: '', store: createEmptyStore_() };
    }
    var errMissing = new Error('DATA_FILE_ID_MISSING');
    errMissing.code = 'DATA_FILE_ID_MISSING';
    errMissing.status = 500;
    throw errMissing;
  }

  var file = DriveApp.getFileById(fileId);
  if (!file) {
    var errNotFound = new Error('DATA_FILE_NOT_FOUND');
    errNotFound.code = 'DATA_FILE_NOT_FOUND';
    errNotFound.status = 500;
    throw errNotFound;
  }

  if (typeof file.isTrashed === 'function' && file.isTrashed()) {
    var errTrashed = new Error('DATA_FILE_TRASHED');
    errTrashed.code = 'DATA_FILE_TRASHED';
    errTrashed.status = 500;
    throw errTrashed;
  }

  var rawText = '';
  if (typeof file.getBlob === 'function') {
    rawText = String(file.getBlob().getDataAsString() || '').trim();
  }

  var store;
  if (!rawText) {
    store = createEmptyStore_();
  } else {
    try {
      store = JSON.parse(rawText);
    } catch (parseErr) {
      var errCorrupt = new Error('DATA_FILE_CORRUPTED');
      errCorrupt.code = 'DATA_FILE_CORRUPTED';
      errCorrupt.status = 500;
      throw errCorrupt;
    }
  }

  if (!store || typeof store !== 'object') {
    store = createEmptyStore_();
  }
  if (!store.vaults || typeof store.vaults !== 'object') {
    store.vaults = { partner_a: null, partner_b: null };
  }
  if (!store.bridges || typeof store.bridges !== 'object') {
    store.bridges = {};
  }

  return { file: file, rawText: rawText, store: store };
}

/**
 * Biztonsági .bak másolat készítése/frissítése írás előtt (törlés nélkül).
 * @param {Object} file
 * @param {string} previousContent
 */
function writeBackupFile_(file, previousContent) {
  if (!file || !previousContent) {
    return;
  }
  var baseName = typeof file.getName === 'function' ? String(file.getName() || 'lelki_tukor_data.json') : 'lelki_tukor_data.json';
  var bakName = baseName + '.bak';

  var parentFolder = null;
  if (typeof file.getParents === 'function') {
    var parents = file.getParents();
    if (parents && typeof parents.hasNext === 'function' && parents.hasNext()) {
      parentFolder = parents.next();
    }
  }

  if (parentFolder && typeof parentFolder.getFilesByName === 'function') {
    var existing = parentFolder.getFilesByName(bakName);
    if (existing && typeof existing.hasNext === 'function' && existing.hasNext()) {
      var bakFile = existing.next();
      if (bakFile && !(typeof bakFile.isTrashed === 'function' && bakFile.isTrashed())) {
        if (typeof bakFile.setContent === 'function') {
          bakFile.setContent(previousContent);
          return;
        }
      }
    }
    if (typeof parentFolder.createFile === 'function') {
      parentFolder.createFile(bakName, previousContent, 'application/json');
      return;
    }
  }

  if (typeof DriveApp !== 'undefined' && typeof DriveApp.getFilesByName === 'function') {
    var rootExisting = DriveApp.getFilesByName(bakName);
    if (rootExisting && typeof rootExisting.hasNext === 'function' && rootExisting.hasNext()) {
      var rootBak = rootExisting.next();
      if (rootBak && !(typeof rootBak.isTrashed === 'function' && rootBak.isTrashed()) && typeof rootBak.setContent === 'function') {
        rootBak.setContent(previousContent);
        return;
      }
    }
    if (typeof DriveApp.createFile === 'function') {
      DriveApp.createFile(bakName, previousContent, 'application/json');
    }
  }
}

/**
 * Mentés előtti tisztítás: klónozza a régi adattárat és kinullázza minden híd rawInputs mezőjét,
 * így a .bak biztonsági mentés SOHA nem tartalmazhat nyers válaszokat.
 * @param {string} previousRawText
 * @return {string}
 */
function sanitizeRawTextForBackup_(previousRawText) {
  var raw = String(previousRawText || '').trim();
  if (!raw) {
    return '';
  }
  try {
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return raw;
    }
    var clone = JSON.parse(JSON.stringify(parsed));
    if (clone.bridges && typeof clone.bridges === 'object') {
      var ids = Object.keys(clone.bridges);
      for (var i = 0; i < ids.length; i++) {
        var b = clone.bridges[ids[i]];
        if (b && typeof b === 'object') {
          b.rawInputs = { partner_a: null, partner_b: null };
        }
      }
    }
    return JSON.stringify(clone);
  } catch (err) {
    return '';
  }
}

/**
 * Drive JSON adattároló írása .bak biztonsági mentéssel (nyers híd-válaszok nélkül).
 * @param {Object} file
 * @param {string} previousRawText
 * @param {Object} nextStore
 */
function writeDriveStore_(file, previousRawText, nextStore) {
  if (!file || typeof file.setContent !== 'function') {
    var errWrite = new Error('DATA_FILE_NOT_WRITABLE');
    errWrite.code = 'DATA_FILE_NOT_WRITABLE';
    errWrite.status = 500;
    throw errWrite;
  }
  if (typeof file.isTrashed === 'function' && file.isTrashed()) {
    var errTrashed = new Error('DATA_FILE_TRASHED');
    errTrashed.code = 'DATA_FILE_TRASHED';
    errTrashed.status = 500;
    throw errTrashed;
  }

  var sanitizedBackup = sanitizeRawTextForBackup_(previousRawText);
  if (sanitizedBackup) {
    writeBackupFile_(file, sanitizedBackup);
  }
  nextStore.updatedAt = new Date().toISOString();
  file.setContent(JSON.stringify(nextStore));
}

/**
 * Gemini API JSON hívás kétkulcsos automatikus átváltással és 404 modell-tartalékkal.
 * @param {string|Object} promptPayload
 * @param {Object=} opts
 * @return {Object}
 */
function callGeminiJson(promptPayload, opts) {
  var options = opts && typeof opts === 'object' ? opts : {};
  var props = options.props || PropertiesService.getScriptProperties();
  var apiKeys = getConfiguredApiKeys(props);
  var primaryModel = String((props && props.getProperty('GEMINI_MODEL')) || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  var maxMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : GEMINI_TIMEOUT_MS;
  var startTime = Date.now();

  if (apiKeys.length === 0) {
    return {
      ok: false,
      error: 'NO_API_KEYS',
      keySlot: null,
      model: primaryModel,
      fallbackUsed: true
    };
  }

  var userPrompt = '';
  var systemPrompt = '';
  var temperature = 0.4;
  if (typeof promptPayload === 'string') {
    userPrompt = promptPayload;
  } else if (promptPayload && typeof promptPayload === 'object') {
    userPrompt = String(promptPayload.prompt || promptPayload.userPrompt || '');
    systemPrompt = String(promptPayload.system || promptPayload.systemPrompt || '');
    if (typeof promptPayload.temperature === 'number') {
      temperature = promptPayload.temperature;
    }
  }

  var activeModel = primaryModel;
  var lastError = 'GEMINI_UNAVAILABLE';

  for (var i = 0; i < apiKeys.length; i++) {
    var keyEntry = apiKeys[i];
    var triedFallbackModelForKey = false;

    while (true) {
      if (Date.now() - startTime >= maxMs) {
        return {
          ok: false,
          error: 'GEMINI_TIMEOUT',
          keySlot: keyEntry.slot,
          model: activeModel,
          fallbackUsed: true
        };
      }

      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(activeModel) + ':generateContent';

      var requestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: temperature,
          responseMimeType: 'application/json'
        }
      };
      if (systemPrompt) {
        requestBody.systemInstruction = {
          parts: [{ text: systemPrompt }]
        };
      }

      var fetchOptions = {
        method: 'post',
        contentType: 'application/json',
        headers: {
          'x-goog-api-key': keyEntry.key
        },
        payload: JSON.stringify(requestBody),
        muteHttpExceptions: true
      };

      var response;
      try {
        response = UrlFetchApp.fetch(url, fetchOptions);
      } catch (netErr) {
        lastError = 'NETWORK_ERROR';
        safeLog_('Gemini hálózati hiba (slot ' + keyEntry.slot + '), azonnali átváltás.');
        break; // azonnali átváltás a következő kulcsra
      }

      var code = response && typeof response.getResponseCode === 'function' ? response.getResponseCode() : 0;
      var text = response && typeof response.getContentText === 'function' ? String(response.getContentText() || '') : '';

      if (code === 404 && activeModel !== FALLBACK_GEMINI_MODEL && !triedFallbackModelForKey) {
        safeLog_('Gemini 404 modell (' + activeModel + '), átlépés tartalék modellre: ' + FALLBACK_GEMINI_MODEL);
        activeModel = FALLBACK_GEMINI_MODEL;
        triedFallbackModelForKey = true;
        continue;
      }

      if (code === 401 || code === 403) {
        lastError = 'AUTH_ERROR_' + code;
        safeLog_('Gemini kulcs jogosultsági hiba (' + code + ', slot ' + keyEntry.slot + '), átugrás.');
        break;
      }

      if (code === 429 || code >= 500 || code < 200 || code >= 300) {
        lastError = 'HTTP_' + code;
        safeLog_('Gemini válasz hiba (' + code + ', slot ' + keyEntry.slot + '), azonnali átváltás.');
        break;
      }

      var parsedOuter;
      var parsedInner;
      try {
        parsedOuter = JSON.parse(text);
        var candidateText = parsedOuter &&
          parsedOuter.candidates &&
          parsedOuter.candidates[0] &&
          parsedOuter.candidates[0].content &&
          parsedOuter.candidates[0].content.parts &&
          parsedOuter.candidates[0].content.parts[0] &&
          parsedOuter.candidates[0].content.parts[0].text;

        if (typeof candidateText !== 'string' || !candidateText.trim()) {
          throw new Error('EMPTY_CANDIDATE_TEXT');
        }
        var cleaned = candidateText.trim()
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        parsedInner = JSON.parse(cleaned);
        if (!parsedInner || typeof parsedInner !== 'object') {
          throw new Error('NON_OBJECT_JSON');
        }
      } catch (jsonErr) {
        lastError = 'INVALID_GEMINI_JSON';
        safeLog_('Érvénytelen Gemini JSON válasz (slot ' + keyEntry.slot + '), azonnali átváltás.');
        break;
      }

      return {
        ok: true,
        data: parsedInner,
        keySlot: keyEntry.slot,
        model: activeModel,
        fallbackUsed: false
      };
    }
  }

  return {
    ok: false,
    error: lastError,
    keySlot: null,
    model: activeModel,
    fallbackUsed: true
  };
}

/**
 * 1. ping végpont
 * @param {Object} props
 * @return {Object}
 */
function handlePing_(props) {
  var apiKeys = getConfiguredApiKeys(props);
  var model = String((props && props.getProperty('GEMINI_MODEL')) || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  var bridgeCount = 0;

  try {
    var storeInfo = readDriveStore_(props, true);
    if (storeInfo && storeInfo.store && storeInfo.store.bridges) {
      bridgeCount = Object.keys(storeInfo.store.bridges).length;
    }
  } catch (err) {
    bridgeCount = 0;
  }

  return {
    ok: true,
    status: 200,
    version: BACKEND_VERSION,
    aiReady: apiKeys.length > 0,
    apiKeyCount: apiKeys.length,
    failoverReady: apiKeys.length >= 2,
    model: model,
    bridgeCount: bridgeCount,
    serverTime: new Date().toISOString()
  };
}

/**
 * Szerveroldali EMK tartalék egy lépés tükrözéséhez.
 * @param {Object} payload
 * @return {Object}
 */
function buildLocalEmkStepFallback_(payload) {
  var lang = payload && payload.lang === 'en' ? 'en' : 'hu';
  var userText = String((payload && payload.userText) || '').trim();
  var hasText = userText.length > 0;

  if (lang === 'en') {
    return {
      reflection: hasText
        ? 'Thank you for pausing to put this into words. It sounds like something important was touched here, and your reaction makes sense when an underlying need asks for care.'
        : 'Take a slow breath. Whenever you are ready, naming what happened without judgment helps clarify what matters most right now.',
      observation: 'A moment occurred that triggered a noticeable inner shift.',
      feeling: 'Possibly tense, unheard, or seeking calm clarity.',
      need: 'Safety, mutual understanding, and space to be heard.',
      followUpQuestion: 'If you strip away blame, what is the single most important need asking for attention right now?'
    };
  }

  return {
    reflection: hasText
      ? 'Köszönöm, hogy megálltál és szavakba öntötted. Úgy tűnik, valami fontos dolog érintődött meg benned, és az érzésed érthető jelzése annak, hogy egy belső szükségleted figyelemre vágyik.'
      : 'Végy egy lassú levegőt. Amikor készen állsz, az ítélkezésmentes megfigyelés segít tisztábban látni, mi a legfontosabb most.',
    observation: 'Történt egy helyzet, amely érezhető belső feszültséget vagy elmozdulást indított el.',
    feeling: 'Feszültség, bizonytalanság vagy a meghallgatottság utáni vágy.',
    need: 'Biztonság, kölcsönös megértés és nyugodt figyelem.',
    followUpQuestion: 'Ha félretesszük a hibáztatást, mi az az egyetlen szükséglet, amely most leginkább figyelmet kér benned?'
  };
}

/**
 * 2. aiStep végpont — egy lépés EMK tükrözése.
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleAiStep_(payload, props) {
  var lang = payload && payload.lang === 'en' ? 'en' : 'hu';
  var userText = String((payload && (payload.userText || payload.answer || payload.text)) || '').trim();
  var stepPrompt = String((payload && (payload.prompt || payload.question)) || '').trim();

  if (!userText) {
    return { ok: false, status: 400, error: 'MISSING_USER_TEXT' };
  }

  var systemInstruction = lang === 'en'
    ? 'You are a calm, non-medical NVC (Nonviolent Communication) reflection mirror. Never diagnose, never blame, never give therapy advice. Return strict JSON with keys: reflection, observation, feeling, need, followUpQuestion.'
    : 'Egy higgadt, ítélkezésmentes, nem-orvosi EMK (Erőszakmentes Kommunikáció) önismereti tükör vagy. Soha ne diagnosztizálj, ne hibáztass, ne adj terápiás tanácsot. Adj vissza kizárólag érvényes JSON objektumot ezekkel a kulcsokkal: reflection, observation, feeling, need, followUpQuestion.';

  var promptText = (stepPrompt ? 'Kérdés/Lépés: ' + stepPrompt + '\n' : '') +
    'Felhasználói megosztás:\n' + userText.slice(0, 4000);

  var aiResult = callGeminiJson({
    system: systemInstruction,
    prompt: promptText,
    temperature: 0.35
  }, { props: props });

  var fallback = buildLocalEmkStepFallback_({ lang: lang, userText: userText });
  var data = aiResult.ok && aiResult.data ? aiResult.data : fallback;

  var followUpText = String(data.followUp || data.followUpQuestion || fallback.followUpQuestion);

  return {
    ok: true,
    status: 200,
    action: 'aiStep',
    reflection: String(data.reflection || fallback.reflection),
    observation: String(data.observation || fallback.observation),
    feeling: String(data.feeling || fallback.feeling),
    need: String(data.need || fallback.need),
    followUp: followUpText,
    followUpQuestion: followUpText,
    aiGenerated: Boolean(aiResult.ok),
    keySlot: aiResult.keySlot || null,
    model: aiResult.model || null,
    fallbackUsed: !aiResult.ok,
    disclaimer: lang === 'en' ? AI_DISCLAIMER_EN : AI_DISCLAIMER_HU
  };
}

/**
 * Szerveroldali EMK tartalék 4 csomópontos Minta-térképhez és összegző levélhez.
 * @param {Object} payload
 * @return {Object}
 */
function buildLocalEmkLetterFallback_(payload) {
  var lang = payload && payload.lang === 'en' ? 'en' : 'hu';
  if (lang === 'en') {
    return {
      patternMap: {
        surface: 'Recurring tension around unspoken expectations in everyday moments.',
        hiddenNeed: 'Need for emotional safety, appreciation, and calm presence.',
        oldPattern: 'Automatic withdrawal or defensive urgency when feeling unheard.',
        firstStep: 'Share one calm I-statement today naming a feeling and a concrete request.'
      },
      letter: 'Looking gently at what surfaced, the friction on the surface points toward a deeply human wish to be seen and understood safely. Instead of repeating the old reflex of rushing or pulling away, a single grounded sentence can open a quieter, more honest conversation today.'
    };
  }

  return {
    patternMap: {
      surface: 'A felszínen megjelenő feszültség a hétköznapi elvárások és a kimondatlanság körül.',
      hiddenNeed: 'Érzelmi biztonság, elismerés és nyugodt, ítélkezésmentes figyelem iránti igény.',
      oldPattern: 'Automatikus visszahúzódás vagy védekező sürgetés, amikor a kapcsolódás sérülékeny.',
      firstStep: 'Egyetlen higgadt én-mondat kimondása ma, hibáztatás nélkül, konkrét kéréssel.'
    },
    letter: 'Ha gyengéden ránézünk arra, ami ebben a körben kirajzolódott, a felszíni feszültség mögött egy nagyon emberi vágy áll: hogy biztonságban, tisztán és nyugodtan lehessetek jelen egymásnak. A régi védekező vagy visszahúzódó kör helyett ma elég egyetlen apró, őszinte lépés a kölcsönös megértés felé.'
  };
}

/**
 * 3. aiLetter végpont — 4 csomópontos Minta-térkép + gyengéd összegző levél.
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleAiLetter_(payload, props) {
  var lang = payload && payload.lang === 'en' ? 'en' : 'hu';
  var rawItems = Array.isArray(payload && payload.entries)
    ? payload.entries
    : (Array.isArray(payload && payload.answers) ? payload.answers : []);
  var summaryInput = rawItems.slice(0, 12).map(function (item, idx) {
    if (typeof item === 'string') {
      var trimmedStr = item.trim();
      return trimmedStr ? (idx + 1) + '. ' + trimmedStr.slice(0, 600) : '';
    }
    if (item && typeof item === 'object') {
      var answerText = String(item.answer || item.userText || item.text || '').trim();
      var promptLabel = String(item.prompt || item.question || '').trim();
      if (!answerText) {
        return '';
      }
      return (idx + 1) + '. ' + (promptLabel ? '[' + promptLabel.slice(0, 120) + '] ' : '') + answerText.slice(0, 600);
    }
    return '';
  }).filter(Boolean).join('\n');

  var systemInstruction = lang === 'en'
    ? 'You are a gentle NVC reflection mirror. Return strict JSON with keys: patternMap (object with surface, hiddenNeed, oldPattern, firstStep) and letter (warm, non-blaming summary string). Non-medical, non-therapeutic.'
    : 'Gyengéd, nem-orvosi EMK tükör vagy. Adj vissza kizárólag érvényes JSON objektumot ezekkel a kulcsokkal: patternMap (objektum: surface, hiddenNeed, oldPattern, firstStep mezőkkel) és letter (meleg hangvételű, vádaskodásmentes összegző levél).';

  var promptText = summaryInput
    ? 'Összegzendő önismereti válaszok:\n' + summaryInput
    : 'Készíts általános, gyengéd EMK minta-térképet és bátorító összegző levelet.';

  var aiResult = callGeminiJson({
    system: systemInstruction,
    prompt: promptText,
    temperature: 0.4
  }, { props: props });

  var fallback = buildLocalEmkLetterFallback_({ lang: lang });
  var data = aiResult.ok && aiResult.data ? aiResult.data : fallback;
  var pm = data.patternMap && typeof data.patternMap === 'object' ? data.patternMap : fallback.patternMap;

  return {
    ok: true,
    status: 200,
    action: 'aiLetter',
    patternMap: {
      surface: String(pm.surface || fallback.patternMap.surface),
      hiddenNeed: String(pm.hiddenNeed || fallback.patternMap.hiddenNeed),
      oldPattern: String(pm.oldPattern || fallback.patternMap.oldPattern),
      firstStep: String(pm.firstStep || fallback.patternMap.firstStep)
    },
    letter: String(data.letter || fallback.letter),
    aiGenerated: Boolean(aiResult.ok),
    keySlot: aiResult.keySlot || null,
    model: aiResult.model || null,
    fallbackUsed: !aiResult.ok,
    disclaimer: lang === 'en' ? AI_DISCLAIMER_EN : AI_DISCLAIMER_HU
  };
}

/**
 * 4. vaultPull végpont — titkosított csomag lekérése (Zero-Trust).
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleVaultPull_(payload, props) {
  var profileId = String((payload && payload.profileId) || '').trim();
  if (!isValidProfileId_(profileId)) {
    return { ok: false, status: 400, error: 'INVALID_PROFILE_ID' };
  }

  var info = readDriveStore_(props, false);
  var entry = info.store.vaults[profileId] || null;
  return {
    ok: true,
    status: 200,
    action: 'vaultPull',
    profileId: profileId,
    pkg: entry && entry.pkg ? entry.pkg : null,
    updatedAt: entry && entry.updatedAt ? entry.updatedAt : null
  };
}

/**
 * 5. vaultPush végpont — titkosított csomag mentése (Zero-Trust, nyílt szöveg nélkül).
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleVaultPush_(payload, props) {
  var profileId = String((payload && payload.profileId) || '').trim();
  if (!isValidProfileId_(profileId)) {
    return { ok: false, status: 400, error: 'INVALID_PROFILE_ID' };
  }

  var pkg = payload ? (payload.pkg || payload.package) : null;
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg) || typeof pkg.ct !== 'string' || typeof pkg.iv !== 'string') {
    return { ok: false, status: 400, error: 'INVALID_ENCRYPTED_PACKAGE' };
  }

  var info = readDriveStore_(props, false);
  var nowIso = new Date().toISOString();
  info.store.vaults[profileId] = {
    pkg: pkg,
    updatedAt: nowIso
  };
  writeDriveStore_(info.file, info.rawText, info.store);

  return {
    ok: true,
    status: 200,
    action: 'vaultPush',
    profileId: profileId,
    updatedAt: nowIso
  };
}

/**
 * 6. vaultReset végpont — titkosított trezor törlése profilhoz.
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleVaultReset_(payload, props) {
  var profileId = String((payload && payload.profileId) || '').trim();
  if (!isValidProfileId_(profileId)) {
    return { ok: false, status: 400, error: 'INVALID_PROFILE_ID' };
  }

  var info = readDriveStore_(props, false);
  info.store.vaults[profileId] = null;
  writeDriveStore_(info.file, info.rawText, info.store);

  return {
    ok: true,
    status: 200,
    action: 'vaultReset',
    profileId: profileId,
    reset: true
  };
}

/**
 * 7. bridgeList végpont — Páros Híd lista (nyers bemenetek soha nem kerülnek kiadásra).
 * @param {Object} props
 * @return {Object}
 */
function handleBridgeList_(props) {
  var info = readDriveStore_(props, false);
  var bridgesObj = info.store.bridges || {};
  var list = Object.keys(bridgesObj).map(function (id) {
    var b = bridgesObj[id];
    var raw = b && b.rawInputs ? b.rawInputs : {};
    var partnerAReady = Boolean(b.partnerAReady || (Array.isArray(raw.partner_a) && raw.partner_a.length === 5));
    var partnerBReady = Boolean(b.partnerBReady || (Array.isArray(raw.partner_b) && raw.partner_b.length === 5));
    var waitingFor = !partnerAReady ? 'partner_a' : (!partnerBReady ? 'partner_b' : null);
    return {
      id: id,
      status: b.status || 'waiting',
      waitingFor: waitingFor,
      createdAt: b.createdAt || null,
      updatedAt: b.updatedAt || null,
      completedAt: b.completedAt || null,
      partnerAReady: partnerAReady,
      partnerBReady: partnerBReady,
      rawInputsDestroyed: Boolean(b.rawInputsDestroyed),
      sharedLetter: b.sharedLetter || null,
      weeklySteps: Array.isArray(b.weeklySteps) ? b.weeklySteps : [],
      aiGenerated: Boolean(b.aiGenerated),
      fallbackUsed: Boolean(b.fallbackUsed)
    };
  });

  return {
    ok: true,
    status: 200,
    action: 'bridgeList',
    bridges: list
  };
}

/**
 * Szerveroldali EMK tartalék a Közös Híd levélhez és a 3 db 7 napos lépéshez.
 * @param {string} lang
 * @return {{sharedLetter: string, weeklySteps: Array<string>}}
 */
function buildLocalBridgeFallback_(lang) {
  if (lang === 'en') {
    return {
      sharedLetter: 'Both perspectives carry care for the relationship and a desire to be heard without defensiveness. Beneath the different rhythms and reactions, there is a shared wish for safety, appreciation, and calm connection. Taking small, concrete steps over the next seven days can rebuild trust gently.',
      weeklySteps: [
        'Days 1-2: Spend 10 unhurried minutes sharing one appreciation and one observation without interrupting.',
        'Days 3-5: Use a calm pause signal whenever tension rises, returning after 15 minutes with an I-statement.',
        'Days 6-7: Review one small moment that felt supportive this week and agree on one habit to keep.'
      ]
    };
  }

  return {
    sharedLetter: 'Mindkét fél megosztásában jelen van a kapcsolat iránti törődés és az a vágy, hogy védekezés nélkül lehessen kapcsolódni. A különböző ritmusok és reakciók mögött közös az igény a biztonságra, a megértésre és a nyugodt figyelemre. A következő hét nap apró, közös lépései segítenek csendesen újraépíteni az összhangot.',
    weeklySteps: [
      '1-2. nap: Töltsetek el 10 zavartalan percet úgy, hogy mindketten egy elismerést és egy ítélkezésmentes megfigyelést osztotok meg.',
      '3-5. nap: Feszültség esetén használjatok közös szünet-jelet, majd 15 perc múlva egy higgadt én-mondattal térjetek vissza.',
      '6-7. nap: Beszéljétek át, melyik apró gesztus adott biztonságot ezen a héten, és válasszatok ki egyet a következő hétre.'
    ]
  };
}

/**
 * 8. bridgeSubmit végpont — Páros Híd beküldés + azonnali nyersadat-megsemmisítés.
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleBridgeSubmit_(payload, props) {
  var bridgeId = String((payload && payload.bridgeId) || 'default_bridge').trim();
  var profileId = String((payload && payload.profileId) || '').trim();
  var lang = payload && payload.lang === 'en' ? 'en' : 'hu';
  var answers = payload && Array.isArray(payload.answers) ? payload.answers : null;

  if (!bridgeId || bridgeId.length > 80) {
    return { ok: false, status: 400, error: 'INVALID_BRIDGE_ID' };
  }
  if (!isValidProfileId_(profileId)) {
    return { ok: false, status: 400, error: 'INVALID_PROFILE_ID' };
  }
  if (!answers || answers.length !== 5) {
    return { ok: false, status: 400, error: 'BRIDGE_REQUIRES_FIVE_ANSWERS' };
  }

  var normalizedAnswers = answers.map(function (a) {
    return String(a || '').trim().slice(0, 1500);
  });
  var hasEmpty = normalizedAnswers.some(function (a) { return !a; });
  if (hasEmpty) {
    return { ok: false, status: 400, error: 'BRIDGE_EMPTY_ANSWER_NOT_ALLOWED' };
  }

  var info = readDriveStore_(props, false);
  var nowIso = new Date().toISOString();
  var bridge = info.store.bridges[bridgeId];
  if (!bridge || typeof bridge !== 'object') {
    bridge = {
      id: bridgeId,
      status: 'waiting_partner',
      createdAt: nowIso,
      updatedAt: nowIso,
      completedAt: null,
      partnerAReady: false,
      partnerBReady: false,
      rawInputsDestroyed: false,
      rawInputsDestroyedAt: null,
      rawInputs: {
        partner_a: null,
        partner_b: null
      },
      sharedLetter: null,
      weeklySteps: [],
      aiGenerated: false,
      fallbackUsed: false
    };
  }

  if (!bridge.rawInputs || typeof bridge.rawInputs !== 'object') {
    bridge.rawInputs = { partner_a: null, partner_b: null };
  }

  bridge.rawInputs[profileId] = normalizedAnswers;
  bridge.updatedAt = nowIso;
  if (profileId === 'partner_a') {
    bridge.partnerAReady = true;
  } else {
    bridge.partnerBReady = true;
  }

  var keySlot = null;
  var bothReady = Array.isArray(bridge.rawInputs.partner_a) &&
    bridge.rawInputs.partner_a.length === 5 &&
    Array.isArray(bridge.rawInputs.partner_b) &&
    bridge.rawInputs.partner_b.length === 5;

  if (bothReady) {
    var systemInstruction = lang === 'en'
      ? 'You are a neutral, non-medical NVC relationship bridge. Synthesize both partners perspectives WITHOUT quoting raw sentences, WITHOUT blaming either side. Return strict JSON with keys: sharedLetter (string) and weeklySteps (array of exactly 3 short 7-day joint action steps).'
      : 'Semleges, nem-orvosi EMK párkapcsolati híd vagy. Összegezd a két fél nézőpontját NYERS IDÉZETEK NÉLKÜL és VÁDASKODÁS NÉLKÜL. Adj vissza kizárólag érvényes JSON objektumot ezekkel a kulcsokkal: sharedLetter (szöveg) és weeklySteps (pontosan 3 elemű tömb a következő 7 nap közös lépéseivel).';

    var promptText = 'Partner A 5 válasza:\n- ' + bridge.rawInputs.partner_a.join('\n- ') +
      '\n\nPartner B 5 válasza:\n- ' + bridge.rawInputs.partner_b.join('\n- ');

    var aiResult = callGeminiJson({
      system: systemInstruction,
      prompt: promptText,
      temperature: 0.4
    }, { props: props });

    var fallback = buildLocalBridgeFallback_(lang);
    var aiData = aiResult.ok && aiResult.data ? aiResult.data : fallback;
    var steps = Array.isArray(aiData.weeklySteps) && aiData.weeklySteps.length >= 3
      ? aiData.weeklySteps.slice(0, 3).map(function (s) { return String(s || ''); })
      : fallback.weeklySteps;

    bridge.sharedLetter = String(aiData.sharedLetter || fallback.sharedLetter);
    bridge.weeklySteps = steps;
    bridge.status = 'completed';
    bridge.completedAt = nowIso;
    bridge.aiGenerated = Boolean(aiResult.ok);
    bridge.fallbackUsed = !aiResult.ok;
    keySlot = aiResult.keySlot || null;

    // KRITIKUS: Nyers válaszok azonnali megsemmisítése
    bridge.rawInputs = { partner_a: null, partner_b: null };
    bridge.rawInputsDestroyed = true;
    bridge.rawInputsDestroyedAt = nowIso;
  } else {
    bridge.status = 'waiting_partner';
    bridge.rawInputsDestroyed = false;
  }

  info.store.bridges[bridgeId] = bridge;
  writeDriveStore_(info.file, info.rawText, info.store);

  var stepsOut = Array.isArray(bridge.weeklySteps) ? bridge.weeklySteps : [];
  return {
    ok: true,
    status: 200,
    action: 'bridgeSubmit',
    bridgeId: bridgeId,
    bridgeStatus: bridge.status,
    bridge: {
      id: bridgeId,
      status: bridge.status,
      sharedLetter: bridge.sharedLetter || null,
      weeklySteps: stepsOut
    },
    partnerAReady: Boolean(bridge.partnerAReady),
    partnerBReady: Boolean(bridge.partnerBReady),
    rawInputsDestroyed: Boolean(bridge.rawInputsDestroyed),
    sharedLetter: bridge.sharedLetter || null,
    weeklySteps: stepsOut,
    aiGenerated: Boolean(bridge.aiGenerated),
    keySlot: keySlot,
    fallbackUsed: Boolean(bridge.fallbackUsed),
    disclaimer: lang === 'en' ? AI_DISCLAIMER_EN : AI_DISCLAIMER_HU
  };
}

/**
 * 9. bridgeDelete végpont — Páros Híd törlése.
 * @param {Object} payload
 * @param {Object} props
 * @return {Object}
 */
function handleBridgeDelete_(payload, props) {
  var bridgeId = String((payload && payload.bridgeId) || '').trim();
  if (!bridgeId) {
    return { ok: false, status: 400, error: 'INVALID_BRIDGE_ID' };
  }

  var info = readDriveStore_(props, false);
  var existed = Boolean(info.store.bridges && info.store.bridges[bridgeId]);
  if (existed) {
    delete info.store.bridges[bridgeId];
    writeDriveStore_(info.file, info.rawText, info.store);
  }

  return {
    ok: true,
    status: 200,
    action: 'bridgeDelete',
    bridgeId: bridgeId,
    deleted: existed
  };
}

/**
 * 1 kattintásos üzembehelyező és jogosultság-ellenőrző a Script Editorhoz.
 * Ellenőrzi a PropertiesService, CacheService, LockService, DriveApp jogosultságokat
 * és a kulcsok számát bármilyen kulcs vagy titok kiírása nélkül.
 * @return {Object}
 */
function elsoJogosultsagTeszt() {
  var props = PropertiesService.getScriptProperties();
  var hasAppSecret = Boolean(String((props && props.getProperty('APP_ROOM_SECRET')) || '').trim());
  var apiKeys = getConfiguredApiKeys(props);
  var model = String((props && props.getProperty('GEMINI_MODEL')) || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  var hasDataFileId = Boolean(String((props && props.getProperty('DATA_FILE_ID')) || '').trim());

  var cacheOk = false;
  try {
    var cache = CacheService.getScriptCache();
    cache.put('mi_perm_test', '1', 10);
    cacheOk = cache.get('mi_perm_test') === '1';
  } catch (cacheErr) {
    cacheOk = false;
  }

  var lockOk = false;
  try {
    var lock = LockService.getScriptLock();
    if (lock.tryLock(1000)) {
      lockOk = true;
      lock.releaseLock();
    }
  } catch (lockErr) {
    lockOk = false;
  }

  var driveOk = false;
  try {
    if (hasDataFileId) {
      var info = readDriveStore_(props, false);
      driveOk = Boolean(info && info.file);
    }
  } catch (driveErr) {
    driveOk = false;
  }

  var summary = {
    ok: hasAppSecret && cacheOk && lockOk && (!hasDataFileId || driveOk),
    status: 200,
    version: BACKEND_VERSION,
    hasAppSecret: hasAppSecret,
    apiKeyCount: apiKeys.length,
    failoverReady: apiKeys.length >= 2,
    model: model,
    hasDataFileId: hasDataFileId,
    cacheOk: cacheOk,
    lockOk: lockOk,
    driveOk: driveOk
  };

  safeLog_('elsoJogosultsagTeszt -> ok=' + summary.ok +
    ', apiKeyCount=' + summary.apiKeyCount +
    ', failoverReady=' + summary.failoverReady +
    ', cacheOk=' + summary.cacheOk +
    ', lockOk=' + summary.lockOk +
    ', driveOk=' + summary.driveOk);

  return summary;
}
