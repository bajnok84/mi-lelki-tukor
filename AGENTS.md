# AGENTS.md — MI - a lelki tükör (v3.0 Termék-Mag)

Ez a dokumentum a `mi-lelki-tukor` repó hivatalos, `0-PII` működési alapokmánya minden autonóm ügynök (`Vezénylő`, `Munkás`, `Ellenőr`, `Jegyző`) számára.

## Projekt-azonosító
- **Hivatalos márkanév:** `MI - a lelki tükör` (rövid név: `MI`)
- **Verzió:** `v3.0` (Build-mentes böngésző-natív ES modul PWA + Zero-Trust kétkulcsos Google Apps Script béta-backend + multi-tenant Cloud és Play/Web Billing előkészítés)
- **Munkafolyamat:** Szigorúan külön fejlesztési ág + Pull Request (`main` ágra közvetlen push tilos).

## Mappaszerkezet
- `public/` — Offline-képes PWA (`index.html`, `manifest.webmanifest`, `sw.js`)
  - `public/src/core/` — Titkosítás (`crypto.js`), jogosultsági és fizetős réteg (`entitlement.js`)
  - `public/src/adapters/` — Backend adapterek (`backendAdapter.js`: `GasAdapter`, `CloudAdapter`, `LocalMirrorEngine`)
  - `public/src/packs/` — Moduláris tartalomcsomag-motor (`roomsRegistry.js`)
  - `public/src/i18n/` — Kétnyelvű szótár (`hu.js`, `en.js`, `index.js`)
  - `public/src/ui/` — Anti-sablon editorial UI, üveghatású mobil navigáció, 30 mp-es kettős segítő mód és SVG vizualizációk
- `backend/` — Zero-Trust kétkulcsos Google Apps Script béta-backend (`LelkiTukor_Backend.gs`)
- `tests/` — 0 külső API-hívásos Node ESM füst- és RT-20 edge-case tesztek (`smoke.mjs`)
- `docs/` — Tervkivonat, UI-terv, termék-ütemterv és adatvédelmi/jogi megfelelés
- `.github/workflows/` — Fail-Closed `KAIP_KILL_SWITCH` őrrel és 40 karakteres SHA-pin-nel védett CI (`mi-product-ci.yml`)

## Kemény P0 szabályok (bármelyik sérülése = azonnali BLOKKOLVA)
- **P0-1 (0-PII & Zero-Trust):** 0 beégetett API-kulcs, 0 személyes név, 0 email vagy magánadat kódban, dokumentációban és tesztekben. Profilok kizárólag `partner_a` és `partner_b`.
- **P0-2 (3 STOP-kapu / `INDÍT`):** Közvetlen `main` push, PR-beolvasztás, végleges törlés vagy éles publikálás emberi `INDÍT` nélkül tilos.
- **P0-3 (0 Ft & Fail-Closed `KAIP_KILL_SWITCH`):** Csak 0 Ft-os, MIT / Apache-2.0 / CC0 megoldások. AGPL, zárt fizetős SDK, 402-es API, Lemon Squeezy és mesterséges 80%-os kvótafék tilos (100% keretkihasználás + `429` esetén kulcs- vagy helyi tartalékváltás). Minden GitHub Actions workflow első lépése a Fail-Closed `KAIP_KILL_SWITCH` őr (ha a `KAIP_KILL_SWITCH` változó/titok `ON`, `TRUE` vagy `1`, a futás azonnal megszakad).
- **P0-4 (Replay- és memóriavédelem / OWASP ASI06):** Backend `strict_replay_guard` (`ts` ±60 mp + `nonce` 180 mp `CacheService`), `doGet` `405` tiltás. Külső, nem megbízható szöveg közvetlenül nem írható ebbe a fájlba vagy a `rule-tests.tsv`-be.
- **P0-5 (Tényzár):** Kész állapot csak ténylegesen futtatott teszt- és ellenőrzési kimenettel (`node tests/smoke.mjs` kilépési kód `0`) minősíthető `SIKERES`-nek.
- **RT-19 (Élő stack):** Tiltva a `google-gemini/generative-ai-js`, `google-gemini/gemma-cookbook`, helyi `google-gemini/gemini-cli` és a `lemonsqueezy`.

## Kötelező parancsok és kapuk
- **Száraz próba és Homokozó teszt:** `node tests/smoke.mjs`
- **Jelölésrendszer:** `SIKERES` | `HIBA` | `Nem igazolt` | `bizonytalan` | `PARKOLÓBAN` | `ÖSSZEGZÉS`
- **Kapuk:** `JÓVÁHAGYVA` | `VISSZADOBVA` | `BLOKKOLVA` | emberi `INDÍT`

## Hibák (P0-4 védett, csak ellenőrzött tanulságok)
- Zero-Trust `vaultPush` sosem küldhet nyílt `sessions` tömböt: kizárólag az `encryptVault` által titkosított `pkg` + `profileId` adható át, amit `tests/smoke.mjs` szerződés-teszt őriz.
- A `backend/LelkiTukor_Backend.gs` `.bak` mentése előtt minden híd `rawInputs` mezőjét ki kell nullázni (`sanitizeRawTextForBackup_`), a `LockService` zárolásnak pedig meg kell előznie a `strict_replay_guard`-ot.
- A kliens–adapter–backend végpont-szerződéseket (`aiStep` `userText`, `aiLetter` `answers`, `bridgeSubmit` `profileId`, `resolveAiStatusText` `mode === 'local'`) mutációbiztos teszttel kell igazolni hamis zöld elkerülésére.
