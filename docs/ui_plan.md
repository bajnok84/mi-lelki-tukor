# UI/UX Terv — MI - a lelki tükör v3.0 (2 Lépcsős Anti-Sablon Terv)

## 1. Lépcső — Márka, Paletta, Tipográfia és Elrendezés

### Márkahasználat
- **Hivatalos név minden felületen (`<title>`, fő fejléc, `manifest.webmanifest`):** `MI - a lelki tükör`
- **Rövid név (főképernyő ikon, manifest `short_name`):** `MI`
- **Hangulat:** Meleg szerkesztőségi önismereti tér, nyugodt könyvlap-ritmus, nulla klinikai hidegség és nulla generikus SaaS-zaj.

### Kettős Színpaletta (nevesített hex tokenek)

| Szerep | Nappali Pergamen (`data-theme="light"`) | Esti Gyertyafény (`data-theme="dark"`) |
|---|---|---|
| Vászon háttér (`--bg-canvas`) | `#F7F3EC` | `#141210` |
| Papír felület (`--bg-surface`) | `#FFFDF9` | `#1E1B18` |
| Meleg kiemelt felület (`--bg-elevated`) | `#EFE8DC` | `#28241F` |
| Fő tintaszín (`--text-primary`) | `#2C2621` | `#EDE6DC` |
| Terrakotta akcentus (`--accent-warm`) | `#B85D3B` | `#D9825B` |
| Zsálya nyugalom akcentus (`--accent-calm`) | `#5C7262` | `#7E9685` |

- `color-scheme: light dark` + explicit `data-theme` váltó a böngésző natív görgetősávjainak és űrlapelemeinek illesztéséhez.
- Minden szöveg/háttér páros minimum WCAG AA (`>= 4.5:1`) kontrasztot biztosít.

### Tipográfia
- **Címsorok:** `Fraunces` (optikai szerif, emberi és szerkesztőségi karakter), rendszer tartalék: `Georgia, serif`.
- **Folyószöveg és felület:** `Plus Jakarta Sans` (tiszta, olvasható), rendszer tartalék: `system-ui, -apple-system, sans-serif`.
- **Skálázás és olvashatóság:** Fluid `clamp()` méretezés, maximális szövegszélesség `min(100%, 72ch)`, `line-height: 1.6`.

### Egykezes Mobil Elrendezés (1 mondat + Drótváz)
Egyetlen nyugodt szerkesztőségi oszlop fókuszált napi művelettel, alul hüvelykujj-zónába helyezett, Haze-ihletett meleg üveghatású lebegő navigációs sávval (`backdrop-filter: blur(14px)` + szolid háttér tartalék és `env(safe-area-inset-bottom)` védelem).

```text
+------------------------------------------+
| MI - a lelki tükör      [Partner] [Téma] |  <- Kompakt fejléc + élő 4-állapotú AI jelző
+------------------------------------------+
|  (ha file://) Figyelmeztető sáv          |
|                                          |
|  [Aktív nézet — max 72ch középre zárva]  |
|   - Szobák: 4 alapszoba + 1 Pro előnézet |
|   - Aktív Szoba:                         |
|       * Villám-Tükör elején:             |
|         30 mp Segítő Nyitány             |
|         (Lassíts le / Mondd ki most)     |
|       * 1-10 Érzelmi hőmérő              |
|       * Lépés + gyengéd visszakérdezés   |
|       * Diktálás (hu-HU)                 |
|       * SVG Minta-térkép (4 csomópont)   |
|   - Minta-radar:                         |
|       * Interaktív SVG Hőmérő Trend      |
|       * Mentett ülések, Export/Import    |
|   - Páros Híd:                           |
|       * Kéttelefon-szinkron + Közös Híd  |
|   - Beállítások:                         |
|       * URL, Szobakód, Partner A/B név   |
|       * Segítő mód (A/B), Nyelv, Trezor  |
|       * Mentés, Próba, Meghívó link      |
|                                          |
|  [EU AI Act 50. cikk + Nem-terápiás sáv] |
+------------------------------------------+
| [ Szobák ] [ Híd ] [ Radar ] [ Beáll. ]  |  <- Meleg üveghatású egykezes alsó sáv
+------------------------------------------+
```

---

## 2. Lépcső — Relatív Egyediség- és AI-Klisé Ellenőrzés

### Miért nem generikus AI-sablon?
- A meleg pergamen és gyertyafényes paletta, a `Fraunces` szerif címsorok és az oszlopos napló-szerű ritmus kézzelfogható jegyzetfüzet-érzetet ad a hideg lila/kék SaaS-kártyák helyett.
- Egyetlen erős fókuszpont nézetenként (pl. az aktív kérdés vagy a 30 mp-es légző/kimondó gyűrű), nem 6 egyforma lebegő doboz.

### Szigorú Tiltólista (automatikus teszt is ellenőrzi)
- **0 db** csupa nagybetűs szemöldökcímke (`text-transform: uppercase` díszcímkék tiltva).
- **0 db** egy-szavas dőlt/színes kiemelés címsorokban.
- **0 db** `·` középpontos meta-lánc.
- **0 db** gombvégi `→` nyíl (pontos aktív magyar CTA-k: pl. `Kapcsolat mentése`, `Kapcsolat próbája`, `Meghívó link másolása`, `Tükör indítása`).
- **0 db** lebegő SaaS-kártya dömping.

### Modern Web & Akadálymentességi Padló
- Natív `<dialog>` (`showModal()`, Esc/háttér bezárás, fókuszcsapda) a PIN-trezorhoz és a visszaállítási megerősítéshez.
- `prefers-reduced-motion: reduce` esetén minden gyűrű- és átmenet-animáció nyugodt, statikus állapotra vált, a haptikus `navigator.vibrate` kikapcsol.
- Látható `:focus-visible` kontúr minden interaktív elemen; minden űrlapmezőhöz társított `<label>`.

---

## 3. Lépcső — 4 Teljesen Eltérő Modern Skin / Elrendezési Sablon & Játékos Önfejlesztés
- **`data-template="editorial"` (Pergamen Napló):** Alapértelmezett meleg, egyoszlopos könyvlap-elrendezés.
- **`data-template="playful"` (Játékos Stúdió):** Élénk korall (`#E05A47`) és menta (`#1F8A70`) modern, `22px` lekerekítésű kártyák, kapszula gombok és 2 oszlopos rács (`>= 560px`).
- **`data-template="bento"` (Bento Műszerfal):** Aszimmetrikus CSS Grid (első kártya teljes szélesség, alatta 2 oszlopos csemperács), kobalt (`#2E5AAC`) és borostyán (`#C7781F`) hangsúlyok, `1.5px` kontúr.
- **`data-template="zen"` (Minimalista Fókusz):** Skandináv csend, keskeny (`64ch`) levegős olvasóoszlop, finom hajszálvonalak, eukaliptusz/pala paletta.
- **Játék fül (`view-play`):** Közös páros + egyéni XP-szint sáv (`partner_a` + `partner_b`), 4 önismereti és páros kvíz azonnali visszajelzéssel, „Közös Út” 16 mezős interaktív SVG társasjáték-tábla 2 bábuval és dobókockával, 6 elérendő cél/küldetés, valamint 8 szűrhető, 3 lépéses önismereti tudáskártya.
