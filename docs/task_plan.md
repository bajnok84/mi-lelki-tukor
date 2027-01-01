# Feladatterv — MI - a lelki tükör v3.0 (Termék-Mag)

## 5 soros Tervkivonat (`Vezénylő`)
- **CÉL:** A `MI - a lelki tükör` v3.0 eladható, skálázható, offline-képes PWA termék-mag, a kétkulcsos Zero-Trust Apps Script backend, az automatizált ESM tesztkapu és a Fail-Closed CI elkészítése a `feat/mi-product-core-v3` ágon, PR-ig jutva a `JÓVÁHAGYÁS` STOP-kapuig.
- **HÁTTÉR:** Üres, dedikált projekt-repó (`mi-lelki-tukor`), ahol a repó gyökere a projekt gyökere (`public/`, `backend/`, `tests/`, `docs/`, `.github/workflows/`).
- **KORLÁTOK:** `0-PII`, `0 Ft` (MIT/Apache-2.0/CC0), build-mentes ES modulok, 0 Lemon Squeezy, 0 Tiltott AI-klisé, 0 direkt `main` push, 40 karakteres SHA-pin minden Actionre, Fail-Closed `KAIP_KILL_SWITCH`, 100% magyar dokumentációs jelölésrendszer, független modell-szintű `Ellenőr` audit.
- **BIZONYÍTÉK:** `node tests/smoke.mjs` kilépési kódja `0` (minden szintaxis-, 0-PII-, RT-19-, anti-sablon-, adapter-, failover-, `rawInputs`-törlés-, Play/Web Billing- és RT-20 edge-case teszt `SIKERES`), 0 TAB a `.yml`/`.json`/`.webmanifest` fájlokban, érvényes 5 oszlopos `rule-tests.tsv` magyar `SIKERES` állapotokkal, vak `Ellenőr` `JÓVÁHAGYVA` ítélet, zöld CI és nyitott magyar PR.
- **ELAKADÁS ESETÉN:** 2× azonos hiba esetén azonnali STOP és 5 soros `Szünet` helyzetjelentés; külső vagy P0 ütközésnél `BLOKKOLVA` megjelölés és emberi `INDÍT` kérése.

---

## Modul- és Fájlsáv-kiosztás (`/swarm`, nem átfedő sávok)

| Szerepkör | Modell-sáv | Fájlsáv (kizárólagos tulajdon) | Fő feladat |
|---|---|---|---|
| `Vezénylő` | Mély elemző (Orchestrator) | `AGENTS.md`, `docs/*` | 5 soros Tervkivonat, tervdokumentáció, szerződés-rögzítés, koordináció, PR |
| `Munkás-1` | Gyors sáv (`gemini-4-hydrogen-medium`) | `public/src/core/*`, `public/src/adapters/*`, `public/src/packs/*`, `public/src/i18n/*` | Zero-Trust titkosítás, jogosultsági/Billing kapu, backend adapterek, csomagmotor, HU/EN i18n |
| `Munkás-2` | Gyors sáv (`gemini-4-hydrogen-medium`) | `backend/LelkiTukor_Backend.gs` | Zero-Trust kétkulcsos GAS backend, replay-őr, failover, Páros Híd `rawInputs` megsemmisítés |
| `Munkás-3` | Gyors sáv (`gemini-4-hydrogen-medium`) | `public/index.html`, `public/manifest.webmanifest`, `public/sw.js`, `public/src/ui/*` | Anti-sablon editorial PWA, üveghatású mobil navigáció, kettős 30 mp-es segítő mód, SVG grafikonok |
| `Munkás-4` | Gyors sáv (`gemini-4-hydrogen-medium`) | `tests/smoke.mjs`, `.github/workflows/mi-product-ci.yml`, `rule-tests.tsv`, `README.md` | ESM füst- és RT-20 tesztek, SHA-pin CI + `KAIP_KILL_SWITCH`, regressziós sor, mobil beüzemelési README |
| `Ellenőr` | Külön mély elemző modell (`gemini-4-neon-high`) | Csak olvasás (0 beleírás) | 4 rétegű vak audit + 3 soros „Miben tévedhetek?” blokk |
| `Jegyző` | Vezénylő záró fázis | `AGENTS.md` (`Hibák`), `rule-tests.tsv`, PR | 1–3 ellenőrzött tanulság, +1 regressziós teszt, PR nyitás és STOP a `JÓVÁHAGYÁS` kapunál |

---

## Rögzített Modul- és API-Szerződés (Munkás-1 <-> Munkás-2 <-> Munkás-3 <-> Munkás-4)

### 1. `public/src/core/crypto.js`
- `PBKDF2_ITERATIONS` (`120000`)
- `VAULT_LOCK_MODES` (`['immediate', '2m', '5m']`)
- `isValidPin(pin)` -> `boolean` (pontosan 4 számjegy)
- `encryptVault(plainObj, pin)` -> `Promise<{ v: 1, alg: 'AES-GCM', iter: 120000, salt: string, iv: string, ct: string }>`
- `decryptVault(pkg, pin)` -> `Promise<{ ok: true, data: any } | { ok: false, error: 'INVALID_PACKAGE' | 'WRONG_PIN_OR_CORRUPTED' }>` (sérült csomagnál soha nem dob kezeletlen kivételt)
- `createVaultSessionManager({ onLock, getTimeoutMode })` -> `{ attach(), detach(), resetTimer(), lockNow(), isLocked() }` (`visibilitychange` kezelés: `immediate` -> 0 ms, `2m` -> 120000 ms, `5m` -> 300000 ms)
- `validatePinResetConfirmation(confirmA, confirmB, expectedPhrase)` -> `boolean`
- `encodeSetupFragment(configObj)` -> `string` (`#setup=...` Base64Url)
- `decodeSetupFragment(hashStr)` -> `{ ok: boolean, data?: object, error?: string }` (csak engedélyezett mezők + `helperMode` normalizálás)

### 2. `public/src/core/entitlement.js`
- `MONETIZATION_MODES` (`['beta_unlocked', 'freemium']`)
- `TIERS` (`['free', 'pro', 'beta_unlocked']`)
- `BASE_FREE_FEATURES` (`['rooms_core_4', 'local_vault', 'dual_helper_30s', 'pattern_radar']`)
- `PRO_FEATURES` (`['cloud_ai', 'multi_device_bridge', 'extra_packs']`)
- `BILLING_METHODS` (`['checkEntitlement', 'restorePurchases', 'getCatalog']`)
- `PlayBillingAdapter` (`checkEntitlement`, `restorePurchases`, `getCatalog` — Digital Goods API / Google Play Billing szerződés)
- `WebBillingAdapter` (`provider`: `'stripe_hu'` | `'paddle_mor'`, `checkEntitlement`, `restorePurchases`, `getCatalog`)
- `createEntitlementManager({ monetizationMode, provider, initialTier })` -> `{ getTier(), getMode(), setMode(mode), canAccess(target), checkEntitlement(), restorePurchases(), getCatalog() }`

### 3. `public/src/adapters/backendAdapter.js`
- `ADAPTER_METHODS` (`['ping', 'aiStep', 'aiLetter', 'vaultPull', 'vaultPush', 'vaultReset', 'bridgeList', 'bridgeSubmit', 'bridgeDelete']`)
- `GasAdapter` (`{ url, secret, timeoutMs = 15000, fetchImpl }` — `text/plain;charset=utf-8` POST, `ts`, `nonce`, `AbortController`, 9 metódus)
- `CloudAdapter` (`{ baseUrl, bearerToken, roomId, timeoutMs = 15000, fetchImpl }` — `Authorization: Bearer ...` REST váz, 9 metódus)
- `LocalMirrorEngine` (100% lokális EMK tükör-motor, későbbi Gemma 4 edge bővítési pont, 9 metódus)
- `createBackendAdapter(config)` -> aktív adapter példány (offline vagy hálózati hiba esetén automatikus helyi tartalék)

### 4. `public/src/packs/roomsRegistry.js`
- `CORE_PACKS` (5 csomag):
  1. `deep_mirror` (`tier: 'free'`, 8 lépés)
  2. `flash_mirror` (`tier: 'free'`, 4 lépés)
  3. `couple_bridge` (`tier: 'free'`, 5 lépés)
  4. `resource_mirror` (`tier: 'free'`, 4 lépés)
  5. `post_conflict_restart` (`tier: 'pro'`, 4 lépés)
- `validatePack(pack)` -> `{ ok: boolean, errors: string[] }`
- `createRoomsRegistry(initialPacks)` -> `{ listPacks(), getPack(id), registerPack(pack), isPackUnlocked(packId, entitlement) }`

### 5. `public/src/i18n/` (`hu.js`, `en.js`, `index.js`)
- `hu.js` (`export const hu = { ... }`): `appName: 'MI - a lelki tükör'`, `shortName: 'MI'`, minden UI szöveg, 4-állapotú AI státusz, mindkét 30 mp-es segítő mód és a 3 nyitómondat.
- `en.js` (`export const en = { ... }`): 100%-ban azonos kulcskészletű angol szótár.
- `index.js`: `SUPPORTED_LANGS`, `getDictionary(lang)`, `t(lang, path, vars)`.

### 6. `backend/LelkiTukor_Backend.gs`
- Egységes JSON válaszséma minden végponton (`{ ok, status, ... }`).
- `doGet` -> `405 / METHOD_NOT_ALLOWED`.
- `doPost` -> 300 KB limit, állandó idejű `secret`, `strict_replay_guard` (`ts` ±60 mp, `nonce` 180 mp `CacheService`), `LockService`, `isTrashed()`, `.bak`.
- `getConfiguredApiKeys` + `callGeminiJson`: 15 mp limit, `429`/`5xx`/JSON/hálózati hibánál 2. kulcs (`keySlot: 2`), `401`/`403` átugrás, `404` -> `gemini-2.0-flash`.
- `ping`: `{ ok, version: '3.0', aiReady, apiKeyCount, failoverReady, model, bridgeCount, serverTime }`.
- `bridgeSubmit`: mindkét fél (`partner_a` + `partner_b`) 5 válaszának beérkezésekor EMK „Közös Híd” levél + 3 db 7 napos lépés, majd azonnali `rawInputs: { partner_a: null, partner_b: null }` törlés.
- `elsoJogosultsagTeszt()`: 1 kattintásos üzembehelyező és jogosultság-ellenőrző.
