# MI - a lelki tükör (v3.0)

Önismereti és párkapcsolati reflexiós PWA (**Zero-Trust**, **0-PII**, build-mentes böngésző-natív ES modulok).

> **Fontos nyilatkozat (EU AI Act 50. cikk & Nem-terápiás garancia):**  
> A `MI - a lelki tükör` önismereti és kommunikációs segédeszköz. **Nem orvosi eszköz, nem pszichológiai diagnózis és nem pszichoterápia.** Akut lelki krízis esetén hívd a `112` (EU) vagy `116-123` (Magyarország, Lelki Elsősegély) számot. A felhős AI és a helyi tükörmotor által generált visszajelzések a felületen minden pillanatban egyértelműen jelölve vannak.

---

## 5 perces mobil beüzemelési útmutató

### 1. Google Apps Script (Zero-Trust kétkulcsos backend) telepítése
1. Nyiss egy új projektet a [Google Apps Script](https://script.google.com/) felületén.
2. Másold be a [`backend/LelkiTukor_Backend.gs`](backend/LelkiTukor_Backend.gs) teljes tartalmát a kódszerkesztőbe, majd mentsd el.
3. A bal oldali menüben nyisd meg a **Projektbeállítások -> Szkripttulajdonságok (`PropertiesService`)** részt, és add hozzá az alábbi kulcsokat:
   - `APP_ROOM_SECRET`: tetszőleges hosszú, véletlenszerű titkos jelsorozat (ezt adod meg majd az alkalmazásban is).
   - `GEMINI_API_KEY`: az elsődleges Google AI Studio / Gemini API-kulcsod.
   - `GEMINI_API_KEY_2`: *(opcionális, erősen ajánlott)* a tartalék Gemini API-kulcsod; `429` vagy hiba esetén a backend automatikusan átvált rá.
4. A kódszerkesztő tetején válaszd ki az `elsoJogosultsagTeszt` függvényt, és kattints a **Futtatás** gombra az egyszeri Drive/URLFetch jogosultságok jóváhagyásához.
5. Kattints az **Üzembe helyezés -> Új üzembe helyezés** gombra:
   - Típus: **Webalkalmazás**
   - Végrehajtás: **Én**
   - Hozzáférés: **Bárki**
6. Másold ki a kapott `/exec` végpont URL-jét.

### 2. GitHub Pages bekapcsolása (`public/`)
1. A GitHub repó **Settings -> Pages** menüjében válaszd a GitHub Actions vagy ág-alapú közzétételt a `public/` könyvtárra (vagy szolgáld ki statikusan a `public/` mappát HTTPS felett).
   - *Tipp:* Ha helyben próbálod ki, ne `file://` útvonalon nyisd meg, hanem indíts egy helyi HTTPS/HTTP szervert (pl. `npx serve public`), hogy a Service Worker és a Web Crypto API teljes körűen működjön.
2. Nyisd meg a publikált URL-t a telefonod böngészőjében, és válaszd a **Hozzáadás a kezdőképernyőhöz** opciót a `MI` PWA telepítéséhez.

### 3. 1 kattintásos `#setup=` meghívó link két telefon között
1. Az első telefonon nyisd meg a **Beállítások** fület:
   - Add meg az Apps Script `/exec` URL-t és a `APP_ROOM_SECRET` kulcsot.
   - Állítsd be a két profil helyi megjelenített nevét (`partner_a` és `partner_b`) — ezek soha nem kerülnek beégetésre a kódba.
   - Válaszd ki profilonként a 30 másodperces segítő nyitány módját:
     - **`lelassulas` (`Lassíts le`):** 30 mp-es nyugtató légző- és fókuszgyűrű, ha feszültebb a helyzet.
     - **`kimondas` (`Mondd ki most`):** 30 mp-es bátorító, ítéletmentes kezdőlökés 3 gyors nyitómondattal, ha nehéz elindulni.
   - Kattints a **Kapcsolat mentése**, majd a **Kapcsolat próbája** gombra.
2. Kattints a **Meghívó link másolása** gombra, és küldd át a másik telefonra (pl. üzenetben).
3. A `#setup=` töredéket a szerver soha nem látja; a másik telefonon az alkalmazás beolvassa a beállításokat, és `history.replaceState` segítségével azonnal törli a címsorból.

---

## Későbbi skálázási lépések (v3.0 Termék-Mag -> Éles termék)
- **Google Play Store (TWA `.aab` + Play Billing):** A `public/manifest.webmanifest` és a `PlayBillingAdapter` (`Digital Goods API`) készen áll a Trusted Web Activity csomagolásra és a Google Play előfizetések kezelésére.
- **Dedikált felhős backend (`CloudAdapter`):** A `public/src/adapters/backendAdapter.js` tartalmazza a `CloudAdapter` (`Authorization: Bearer ...` REST) vázát Cloudflare Workers + D1 vagy más multi-tenant backend bekötéséhez.
- **Webes fizetés (`WebBillingAdapter`):** Kizárólag a hivatalos `stripe_hu` (Stripe belföldi e-számlával) és `paddle_mor` (Paddle Merchant of Record) csatornák támogatottak — a `BASE_FREE_FEATURES` alapfunkciók fizetés nélkül is mindig elérhetők (`0-P2W`).
- **Bővíthető tartalomcsomagok (`public/src/packs/`):** Új önismereti és párkapcsolati szobák a `roomsRegistry.js` `registerPack()` szerződésén keresztül adhatók hozzá.

---

## Fejlesztői ellenőrzés (0 külső függőség)
```bash
node tests/smoke.mjs
```
