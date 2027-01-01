# Termék-Ütemterv — MI - a lelki tükör (v3.0 -> v3.2)

Ez a dokumentum rögzíti a `MI - a lelki tükör` 3 lépcsős eladási, skálázási és nemzetközi növekedési útvonalát `Fehér-Üzem v2.0`, `0-P2W` és `0-PII` elvek mentén.

---

## 1. Lépcső — v3.0 Saját Béta (Aktív Termék-Mag)
- **Költségkeret:** `0 Ft` (GitHub Pages statikus PWA + Google Apps Script Web App + 2 Google-fiókos ingyenes Gemini API failover).
- **Architektúra:**
  - Build-mentes, böngésző-natív ES modul PWA (`public/src/{core,adapters,packs,i18n,ui}/`).
  - Zero-Trust kliensoldali titkosítás (`PBKDF2` 120 000 + `AES-GCM` 256 bit), profilonkénti PIN és automatikus háttérbe tételi zár.
  - `GasAdapter` + 100% lokális `LocalMirrorEngine` tartalék (offline is teljes értékű alapélmény).
  - `config.monetizationMode = "beta_unlocked"`: bétatesztelők számára a felület korlátozás nélkül próbálható, miközben a `PlayBillingAdapter` és `WebBillingAdapter` szerződések már készen állnak.
- **Értékajánlat:** 4 alapszoba (Mély Tükör, Villám-Tükör, Páros Híd, Erőforrás Tükör), profilonkénti 30 mp-es segítő nyitány (`lelassulas` / `kimondas`), SVG Minta-térkép és Hőmérő Trendgrafikon.

---

## 2. Lépcső — v3.1 Android Kiadás (Google Play Store)
- **Terjesztés:** Google Play Store **TWA (Trusted Web Activity)** csomagolás (`.aab`) belső tesztelési (*Internal Testing*), majd éles kiadási csatornán — a PWA `manifest.webmanifest` és `sw.js` rétege újraírás nélkül fut.
- **Monetizáció (`0-P2W`):**
  - Elsődleges csatorna: **Google Play Billing** (Merchant of Record az Android ökoszisztémán belül) a `PlayBillingAdapter` és Digital Goods API rétegen keresztül.
  - `config.monetizationMode = "freemium"`: a 4 alapszoba, lokális trezor, kettős 30 mp-es segítő mód és Minta-radar örökre ingyenes; a `pro` sáv a felhős AI-elemzést, többeszközös Páros Hidat és extra tartalomcsomagokat nyitja.
- **Multi-tenant háttér (`CloudAdapter`):**
  - 1 soros konfig-váltás a `GasAdapter`-ről a `CloudAdapter`-re.
  - Célplatform: **Cloudflare Workers + D1** (vagy Supabase) szoba-azonosítós és `Bearer` tokenes izolációval, azonos 9 végpontos API-szerződéssel és azonnali `rawInputs` megsemmisítéssel.

---

## 3. Lépcső — v3.2 Webes & Nemzetközi Bővítés
- **Webes fizetési sáv (`WebBillingAdapter`, Lemon Squeezy nélkül):**
  - **Belföldi magyar piac (`provider: "stripe_hu"`):** Stripe fizetés + automata magyar e-számlázási integráció (NAV-kompatibilis számlakiállítás).
  - **Nemzetközi piac (`provider: "paddle_mor"`):** Paddle Merchant of Record (ÁFA/VAT, adóbevallás és globális megfelelés kiszervezve).
- **Nemzetköziesítés és Tartalom-ökoszisztéma:**
  - Teljes angol (`en.js`) és további nyelvi szótárak bekapcsolása.
  - Bővíthető kártya- és szobacsomag-piactér (`public/src/packs/`), pl. **Konfliktus utáni újrakezdés**, **Szülői szövetség**, **Hétvégi feltöltődés** — kód-átírás nélküli csomagregisztrációval.
  - Offline edge AI felkészítés: a `LocalMirrorEngine` interfészének bővítése lokális on-device (pl. Gemma 4 LiteRT-LM) tükörmotorral.
