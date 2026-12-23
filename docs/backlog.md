# Backlog

Nápady, které zatím neděláme.

## Multiplayer po WLAN
Hrát ve víc lidech na jedné Wi-Fi (zadáno 9. 12. 2026, zatím jen k promyšlení).

Co je potřeba rozhodnout a vyřešit:
- **Spojení:** hra je statická stránka na GitHub Pages bez serveru. Prohlížeče se samy v síti nenajdou, takže buď WebRTC (potřebuje aspoň malý signalizační server nebo ruční předání kódu/QR), nebo malý lokální server (např. Node + WebSocket) spuštěný na jednom počítači, ke kterému se ostatní připojí přes `http://<ip>:port`.
- **Režim:** kooperace (dva hráči hledají předměty), nebo asymetrie (jeden hraje nestvůru: Billa, Zrzka, Billy)?
- **Synchronizace:** kdo je autorita nad nestvůrou, předměty a cutscénami. Nejjednodušší je „host počítá všechno, ostatní posílají vstup a pozici“.
- **Kód:** stav hry je dnes v globálních proměnných pro jednoho hráče (`player`, `state`). Bylo by potřeba oddělit stav světa od lokálního hráče a přidat model druhého hráče.

## Obtížnosti kapitol
Lehká (dnešní hra), těžká a extrémní (zadáno 17. 12. 2026). Těžší obtížnost = víc bodů do žebříčku.

- **Násobič skóre:** lehká ×1, těžká ×1,5, extrémní ×2,5. Násobí celé skóre kapitoly.
- **Co se mění (nápady):** rychlejší a pozornější nepřátelé, méně předmětů, v kap. 4 hustší halucinace a menší zdraví (extrémní: jeden zásah = konec), v kap. 5 méně granátů, v extrémní kratší schovávání ve skříni.
- **Žebříček s tím už počítá:** každý zápis nese obtížnost, tabulky jsou zvlášť pro každou kapitolu a obtížnost, tabulka Celá hra jen pro průchod na stejnou obtížnost.
- **Volba:** na titulní obrazovce před startem kapitoly; odemčení těžké/extrémní třeba až po dohrání nižší.

## Katalog příšer
Bestiář všech nepřátel na jedné obrazovce, vidět jsou jen ti, které hráč už objevil (zadáno 21. 12. 2026, plán schválen týž den).

**Obrazovka:** ve stylu HIGH SCORE (černá, scanlines, pixelový nadpis KATALOG PŘÍŠER). Mřížka 10 karet podle levelů:
Kap 1 Bill · Kap 2 Zrzek čaroděj, Bílý pes · Kap 3 Billy · Kap 4 Halucinace · Les Medřich Bedřich, Krnec, Arnošt · Kap 5 Drzek, Mrzek.
Na počítači 5 × 2 karty na jednu obrazovku, na mobilu karty pod sebou.

**Karta:**
1. pixelová ikona (animovaný sprite z galerie u žebříčku, `SPRITES` v `index.html`),
2. 3D model ze hry: pomalu se otáčí a hýbe (krok, křídla, hlava), nasvícený jako ve hře,
3. text: jméno a kapitola, jedna věta Billovým hlasem, „Jak na něj“ (co vidí nebo slyší, kde se schovat), u dohrané kapitoly razítko PORAŽEN.

**Jen objevené:** neobjevená příšera je černý stín (3D i ikona), jméno ??? a „Ještě jsi ho nepotkal“. Objevení zatím podle kapitol jako galerie (`isUnlocked`, les podle `mb:videl-les`). Později přesněji: `mb:videno:<jméno>` v `localStorage` při prvním setkání.

**Vstup:** tlačítko ☠ KATALOG PŘÍŠER pod odznakem HIGH SCORE vpravo nahoře na titulní obrazovce.

**Technicky:**
- Stavitele postav vytáhnout z podmínek `CHx ? (function buildX() {…})() : null` do pojmenovaných funkcí s parametrem cílové scény (`scene.add` → `target.add`). Ve hře beze změny (`const zrzek = CH2 ? buildZrzek(scene) : null`), katalog si postaví vlastní kopie.
- Odpojit od kapitoly i to, co stavitelé potřebují: `drzekFace`, `mrzekFace` (dvě malé textury) a nastavení zvířat pro `buildBeast` (`BEAST_DEFS`). Zrzkův paprsek kletby jde dnes rovnou do `scene`, i ten musí jít do cílové scény. `makeHallucination` jde použít už dnes.
- Jedno WebGL plátno za kartami, každá příšera ve své scéně a vykreslená do výřezu karty (`setScissor`/`setViewport`, three.js „multiple elements“). Ne 10 samostatných pláten.
- Katalog se staví až při prvním otevření, vykresluje se jen při otevřeném katalogu, hra mezitím stojí.
- Riziko: zásah do stavitelů se týká celé hry. Po úpravě proklikat každou kapitolu (start, honička, výhra).

**Měření:** `katalog` (otevření) a `katalog-<jméno>`, zapsat do `docs/kpi.md`.

**Texty:** krátce a vtipně, jako by o příšeře vyprávěl vyléčený Bill (stejně jako v tutoriálu). Napíše Claude, Olaf/Jakub je pak upraví. Fakta brát ze hry (vzkazy, README), nevymýšlet.
Ukázky, které se líbí:
- Zrzek: „Kdysi můj kamarád. Teď má hůl, špatnou náladu a hlavně mě proklel.“
- Billy: „Moje holka. Zrzek ji proklel se mnou. Nevidí nic, ale slyší úplně všechno. Dýchej potichu.“
- Krnec: „Kanec. Když se rozběhne, nezastaví ho ani strom. Uhni mu.“
- Bill popíše i sám sebe (kapitola 1, prokletý Bill s drahokamem) a svoji vilu, třeba: „To jsem já, než mě vyléčili. Drahokam viděl všechno… a já taky.“

**Později:** klik na kartu otevře zvětšený detail; počítadlo, kolikrát tě příšera chytila.

## Sezónní eventy: Vánoce a Halloween
Hotovo 23. 12. 2026 (zadáno týž den). Oba eventy jsou v `index.html`, adresa `?event=vanoce` / `?event=halloween`, hrát jdou jen v sezóně
(Vánoce v prosinci, Halloween v říjnu), v debugu kdykoli. Bez bodů do žebříčku. Měření v `docs/kpi.md`.

- **Vánoce, Dárek s bombou:** vila z kapitoly 1, stromeček v obýváku, 15 dárků (barva papíru × mašle, velikost, místnost), Zrzkovy lístečky s vylučovacími indiciemi (každá hra jiné, vždy dohromady určí jeden dárek). 3 minuty, Bill vidí a Billy slyší, chycení = −30 s. Pak jeden pokus. Bomba netiká.
- **Halloween, Bludiště příšer:** bludiště ze živého plotu, pokaždé jiné. Straší všech 12 oblud (Bill, Zrzek, pes, Billy, 3 halucinace, Medřich Bedřich, Krnec, Arnošt, Drzek, Mrzek), každá se chová jako ve své kapitole a hlídkuje svůj kus bludiště. Paprsek na L (3×, 1 s) ukáže cestu k východu. Chycení = nové bludiště (stránka se znovu načte), u východu gratulace.
- **Nápady na později:** Halloween je těžký, kdyby to bylo moc, ubrat halucinace nebo zmenšit bludiště (`HALL_LW`, `HALL_LH`).
