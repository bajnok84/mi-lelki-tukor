# Adatvédelmi Alapelvek és Felhasználási Feltételek — MI - a lelki tükör

**Hatályos verzió:** `v3.0`  
**Alkalmazás hivatalos neve:** `MI - a lelki tükör`

---

## 1. Zero-Trust és 0-PII Adatvédelmi Alapelv
1. **Helyi elsőbbség:** A személyes önismereti bejegyzések alapértelmezés szerint a felhasználó saját eszközén maradnak, kliensoldali titkosítással (`Web Crypto API`, `PBKDF2` 120 000 iteráció + `AES-GCM` 256 bit).
2. **Nincs beégetett személyes adat (`0-PII`):** A forráskód és az alkalmazáscsomag nem tartalmaz neveket, e-mail címeket vagy előre beégetett API-kulcsokat. A profilok belső azonosítója `partner_a` és `partner_b`; a megjelenített nevek kizárólag helyben tárolódnak.
3. **Biztonságos meghívó link (`#setup=`):** A két eszköz közötti beállítás-átadás URL-töredékben (`#setup=`) történik, amelyet a szerver nem lát, az alkalmazás pedig a beolvasás után legfeljebb 100 ms-on belül eltávolít a böngésző címsorából (`history.replaceState`).
4. **Automatikus Trezor-zár:** A feloldott PIN-es trezor háttérbe tételkor (`visibilitychange`) a felhasználó által választott időzítéssel (Azonnal / 2 perc / 5 perc) automatikusan lezár.
5. **Páros Híd azonnali nyersadat-megsemmisítés:** A két fél egyéni válaszait a szerver kizárólag a közös, vádaskodásmentes összefoglaló elkészítéséig tartja átmenetileg; a Közös Híd levél létrejöttekor a nyers válaszok (`rawInputs`) azonnal megsemmisítésre kerülnek (`{ partner_a: null, partner_b: null }`), és a `.bak` biztonsági mentés is kizárólag `rawInputs`-mentes állapotot tárol. *Béta-üzem megjegyzés:* a Google Drive fájlok saját verzióelőzményei a felhasználó saját Drive-fiókjában külön megőrizhetnek korábbi mentési pillanatképeket; érzékeny használatnál javasolt a Drive verzióelőzmény időszakos ürítése vagy a későbbi multi-tenant `CloudAdapter` (v3.1) használata.
6. **Visszajátszás-védelem:** A szerveroldali kéréseket időbélyeg (`±60 mp`) és egyszer használatos `nonce` (`180 mp`) védi, a GET kéréseket a végpont elutasítja (`405`).
7. **Külső szolgáltatások átláthatósága:** Ha élő felhős AI-mód aktív (`GEMINI_API_KEY` beállítva), a tükrözésre küldött szöveg a Google Gemini API végpontjára továbbítódik (a Google ingyenes API-sávjának mindenkori adatkezelési feltételei szerint — ezért `0-PII` elv alapján javasolt kerülni a teljes nevek vagy azonosítók beírását). Offline/helyi módban (`LocalMirrorEngine`) egyetlen karakter sem hagyja el az eszközt. A webes tipográfia opcionálisan betöltheti a Google Fonts (`OFL-1.1` nyílt licencű `Fraunces` és `Plus Jakarta Sans`) fájljait; offline vagy korlátozott hálózaton az alkalmazás külső kérés nélkül rendszer-betűtípusokra esik vissza.

---

## 2. EU AI Act 50. cikk szerinti átláthatósági nyilatkozat
- Az alkalmazás egyes szöveges visszajelzéseit, tükrözéseit és a Páros Híd összefoglalóit mesterséges intelligencia (vagy offline módban helyi szabályalapú tükörmotor) generálja.
- Az Európai Unió Mesterséges Intelligencia Rendeletének (EU AI Act) 50. cikke alapján minden AI-által előállított válasz egyértelműen jelölt a felületen, és a felhasználó minden pillanatban láthatja, hogy élő felhős AI vagy helyi tükörmotor aktív.

---

## 3. Nem-orvosi és Nem-terápiás Nyilatkozat (Áruházi Megfelelés)
- A `MI - a lelki tükör` önismereti, kommunikációs és párkapcsolati reflexiós segédeszköz.
- **Az alkalmazás NEM orvosi eszköz, NEM pszichológiai diagnózis, NEM pszichoterápia és NEM válságintervenciós szolgáltatás.**
- Akut lelki krízis, önveszélyeztetés, bántalmazás vagy egészségügyi vészhelyzet esetén haladéktalanul fordulj képzett szakemberhez vagy a helyi segélyhívó szolgálathoz (EU egységes segélyhívó: `112`; Magyarországon Lelki Elsősegély: `116-123`).

---

## 4. Előfizetések és 0-P2W Garancia
- Az alapvető önismereti és kommunikációs funkciók (4 alapszoba, helyi titkosított trezor, kettős 30 mp-es segítő nyitány, Minta-radar) fizetés nélkül is használhatók.
- A későbbi fizetős kiegészítések (felhős AI-kapacitás, többeszközös szinkron, extra csomagok) kizárólag hivatalos, átlátható fizetési csatornákon (Google Play Billing, Stripe belföldi e-számlával vagy Paddle MoR) keresztül érhetők el, rejtett előfizetési trükkök nélkül.
