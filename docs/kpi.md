# Měření návštěvnosti — Mrtvolný Bill

Návštěvnost měříme přes [GoatCounter](https://www.goatcounter.com): bez cookies, bez IP adres, bez cookie lišty.

- Dashboard: https://mrtvolnybill.goatcounter.com (samostatný web pod účtem `siderro`, od 2. 12. 2026)
- Skript: `<head>` v `index.html` (`https://gc.zgo.at/count.js`, počítá na `https://mrtvolnybill.goatcounter.com/count`)
- Helpery `track` / `trackOnce`: sekce „MĚŘENÍ“ na začátku modulu v `index.html`
- Před `count.js` je `window.goatcounter = { path: () => location.pathname }`, aby UTM parametry nevznikaly jako samostatné stránky. Kampaň GoatCounter čte zvlášť z query.
- Zobrazení stránky počítá `count.js` sám. Hra je jedna stránka bez routování a bez odkazů, takže se nepočítají přechody ani kliky.
- Na `localhost` GoatCounter nepočítá. S `?debug` v URL se neodesílají ani události (debug režim jde zapnout jen lokálně).

## Soukromí
Posíláme jen název události. Nikdy text, obsah formulářů, e-maily ani jiná osobní data.

## Události

| Událost (path) | Kdy se odešle | Title | Četnost |
|---|---|---|---|
| `hra-start` | klik „Vstup do vily“ | = path | 1× za relaci |
| `predmet-sumak` | první sebrání šumáku | = path | 1× za relaci |
| `predmet-limca` | první sebrání limči | = path | 1× za relaci |
| `predmet-tatarka` | první sebrání tatarky | = path | 1× za relaci |
| `vzkaz-kuchyn`, `vzkaz-knihovna`, `vzkaz-loznice`, `vzkaz-hala` | přečtení daného vzkazu | = path | 1× za relaci na vzkaz |
| `limca-hod` | první hozená limča | = path | 1× za relaci |
| `skrin` | první schování ve skříni | = path | 1× za relaci |
| `lek-hotovy` | mixér dokončí lék | = path | 1× za relaci |
| `bill-chytil` | prohra (Bill chytí hráče) | = path | při každé prohře |
| `bill-vylecen` | výhra (podání léku) | = path | při každé výhře |
| `nova-hra` | restart z obrazovky prohry (z výhry se pokračuje do kapitoly 2) | = path | 1× za relaci |
| `cutscena-dvere-preskocena` | hráč přeskočil cutscénu se dveřmi a schody do sklepa | = path | při každém přeskočení |

„1× za relaci“ = klíč v `sessionStorage` (záložně `Set` v paměti), takže číslo ≈ počet návštěv, ne počet akcí.

**Trychtýř:** návštěvy → `hra-start` → `predmet-*` → `lek-hotovy` → `bill-vylecen`.
**Obtížnost:** poměr `bill-chytil` : `bill-vylecen`.

### Kapitola 2 (Zrzek čaroděj, `?kapitola=2`)
Kapitola 2 je stejná stránka s parametrem `?kapitola=2`. Kvůli `path: () => location.pathname` se její zobrazení počítá do `/` spolu s kapitolou 1. Kolik lidí do ní došlo, ukazuje `kap2-start`.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `kap2-pokracovat` | klik na obrazovce výhry kapitoly 1 (přechod do kapitoly 2) | 1× za relaci |
| `kap2-start` | klik „Sejdi do sklepa“ | 1× za relaci |
| `predmet-klic1`, `predmet-klic2`, `predmet-lepidlo`, `predmet-kost` | první sebrání daného předmětu | 1× za relaci |
| `vzkaz-doupe`, `vzkaz-sklad`, `vzkaz-kotec`, `vzkaz-dilna`, `vzkaz-sklep` | přečtení daného vzkazu | 1× za relaci na vzkaz |
| `klic-slepeny` | klíč slepený na ponku | 1× za relaci |
| `kost-hod` | první hozená kost | 1× za relaci |
| `pes-vypusten` | odemčení kotce | 1× za relaci |
| `mapa` | první otevření mapy (M) | 1× za relaci |
| `nightmare` | první zapnutí nightmare módu (N) | 1× za relaci |
| `skrin` | sdílené s kapitolou 1 | 1× za relaci |
| `zrzek-otrok` | prohra: kletba, dotek Zrzka, nebo tě viděl vlézt do skříně | při každé prohře |
| `pes-kousl` | prohra: pes tě rozkousal | při každé prohře |
| `zrzek-porazen` | výhra (pes rozkousal Zrzka) | při každé výhře |
| `cutscena-zrzek-preskocena` | hráč přeskočil „dead cam“ (pes a Zrzek) | při každém přeskočení |
| `kap2-nova-hra` | restart kapitoly 2 po prohře (z výhry se pokračuje do kapitoly 3) | 1× za relaci |

**Trychtýř kapitoly 2:** `kap2-start` → `predmet-klic*` → `klic-slepeny` → `pes-vypusten` → `zrzek-porazen`.
**Obtížnost:** `zrzek-otrok` + `pes-kousl` : `zrzek-porazen`.

### Kapitola 3 (Půda, `?kapitola=3`)
Stejná stránka s parametrem `?kapitola=3`, zobrazení se počítá do `/`. Kolik lidí do ní došlo, ukazuje `kap3-start`.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `kap3-pokracovat` | klik na obrazovce výhry kapitoly 2 (přechod na půdu) | 1× za relaci |
| `kap3-start` | klik „Vylez na půdu“ | 1× za relaci |
| `predmet-drevo`, `predmet-platno`, `predmet-drzadlo`, `predmet-plechovka` | první sebrání daného předmětu | 1× za relaci |
| `vzkaz-billy`, `vzkaz-rogalo`, `vzkaz-okno` | přečtení daného vzkazu | 1× za relaci na vzkaz |
| `plechovka-hod` | první hozená plechovka | 1× za relaci |
| `kap3-rogalo` | rogalo stlučené na pracovním stole | 1× za relaci |
| `skrin` | sdílené s kapitolami 1 a 2 | 1× za relaci |
| `billy-chytila` | prohra: Billy tě nahmatala nebo slyšela vlézt do skříně | při každé prohře |
| `kap3-utek` | výhra (skok oknem s rogalem) | při každé výhře |
| `cutscena-let-preskocena` | hráč přeskočil let na rogalu | při každém přeskočení |
| `kap3-nova-hra` | restart kapitoly 3 po prohře (z výhry se pokračuje do kapitoly 4) | 1× za relaci |

**Trychtýř kapitoly 3:** `kap3-start` → `predmet-drevo|platno|drzadlo` → `kap3-rogalo` → `kap3-utek`.
**Obtížnost:** `billy-chytila` : `kap3-utek`.

### Kapitola 4 (Halucinace, `?kapitola=4`)
Let na rogalu mezi halucinacemi, na konci uhodí blesk. Stejná stránka s parametrem `?kapitola=4`, zobrazení se počítá do `/`.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `kap4-pokracovat` | klik na obrazovce výhry kapitoly 3 (přechod do letu) | 1× za relaci |
| `kap4-start` | klik „Leť“ | 1× za relaci |
| `kap4-pad` | třetí zásah halucinací vyčerpá pruh zdraví, rogalo se zřítí do lesa (od 20. 12. 2026 to není prohra, pokračuje se kapitolou 4½) | při každém pádu |
| `kap4-blesk` | dokončení: vydržel 90 s, uhodil blesk | při každém dokončení |
| `cutscena-blesk-preskocena`, `cutscena-pad-preskocena` | hráč přeskočil blesk / pád | při každém přeskočení |
| `kap4-nova-hra` | restart kapitoly 4 po prohře (z dokončení se pokračuje do kapitoly 5) | 1× za relaci |

**Trychtýř kapitoly 4:** `kap4-start` → `kap4-blesk`.
**Obtížnost:** `kap4-pad` : `kap4-blesk`.

### Kapitola 4½ (Les, `?kapitola=4.5`)
Sem se padá z rogala, ve výběru kapitol není. Pro skóre a odemykání je to kapitola 4 (stejný tutoriál `tutorial-kap4`, prohry v `mb:prohry4`).
Bez pádu (`sessionStorage` `mb:les`) se adresa otevře jako kapitola 4.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `kap45-start` | klik „Utíkej“ | 1× za relaci |
| `medved-chytil`, `vlk-chytil`, `kanec-chytil` | prohra: chytil tě Medřich Bedřich / Arnošt / Krnec | při každé prohře |
| `kap45-zpet-na-let` | klik na obrazovce prohry, návrat na rogalo (kapitola 4) | 1× za relaci |
| `kap45-tovarna` | doběhl k továrně | při každém doběhnutí |
| `cutscena-tovarna-preskocena` | hráč přeskočil příchod k továrně | při každém přeskočení |

**Trychtýř lesa:** `kap4-pad` → `kap45-start` → `kap45-tovarna` → `kap5-pokracovat`.
**Obtížnost:** `medved-chytil` + `vlk-chytil` + `kanec-chytil` : `kap45-tovarna`.

### Kapitola 5 (Továrna, `?kapitola=5`, level vymyslel Diviš)
Poslední kapitola: Drzek, Mrzek, granáty a útěk branou, pak titulky. Stejná stránka s parametrem `?kapitola=5`, zobrazení se počítá do `/`.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `kap5-pokracovat` | klik na obrazovce po blesku v kapitole 4 (přechod do továrny) | 1× za relaci |
| `kap5-start` | klik „Vstaň“ | 1× za relaci |
| `predmet-granat`, `predmet-medail1`, `predmet-medail2` | první sebrání granátu / Drzkovy / Mrzkovy půlky medailonku | 1× za relaci |
| `vzkaz-satna`, `vzkaz-drzek`, `vzkaz-dvere`, `vzkaz-mrzek`, `vzkaz-brana` | přečtení daného vzkazu | 1× za relaci na vzkaz |
| `granat-hod` | první hozený granát | 1× za relaci |
| `drzek-porazen` | Drzka zasáhl granát | 1× za relaci |
| `dvere-odpaleny` | odpálené ocelové dveře do kotelny | 1× za relaci |
| `mrzek-porazen` | Mrzka zasáhl granát | 1× za relaci |
| `medailonek-cely` | sebrané obě půlky, brána se otevírá | 1× za relaci |
| `skrin` | sdílené s kapitolami 1–3 | 1× za relaci |
| `drzek-chytil`, `mrzek-chytil` | prohra: chytil tě Drzek / Mrzek | při každé prohře |
| `kap5-vybuch` | *zrušeno 17. 12. 2026* (dřív prohra vlastním granátem; výbuch teď jen odhodí) | |
| `kap5-utek` | výhra: útěk branou ven | při každé výhře |
| `konec-hry` | zobrazení titulků | 1× za relaci |
| `titulky-dokoukane` | titulky dojely až do konce (nebyly přeskočené) | 1× za relaci |
| `cutscena-pad5-preskocena`, `cutscena-utek-preskocena`, `cutscena-vybuch-preskocena` | hráč přeskočil pád střechou / útěk / vlastní výbuch | při každém přeskočení |
| `kap5-nova-hra` | restart kapitoly 5 po prohře (z titulků se jde na kapitolu 1) | 1× za relaci |

**Trychtýř kapitoly 5:** `kap5-start` → `predmet-granat` → `drzek-porazen` → `dvere-odpaleny` → `mrzek-porazen` → `kap5-utek` → `titulky-dokoukane`.
**Obtížnost:** `drzek-chytil` + `mrzek-chytil` + `kap5-vybuch` : `kap5-utek`.

## Duch Billa (kapitoly 2–5)

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `lekacka` | první lekačka od ducha Billa (výkřik) | 1× za relaci |

## Žebříček z titulní obrazovky (všechny kapitoly)

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `zebricek` | otevření žebříčku tlačítkem na titulní obrazovce | 1× za relaci |

## Tutoriál (všechny kapitoly)

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `tutorial-kap1` … `tutorial-kap5` | otevření tutoriálu dané kapitoly | 1× za relaci |
| `tutorial-kap1-konec` … `tutorial-kap5-konec` | hráč došel na poslední slide | 1× za relaci |

## Vánoční event (Dárek s bombou, `?event=vanoce`, jen v prosinci)
Od 23. 12. 2026. Event se nepočítá do žebříčku ani do proher kapitoly 1.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `event-vanoce-start` | klik „Hledej“ na úvodu | 1× za relaci |
| `event-vanoce-indicie` | první přečtený Zrzkův lísteček | 1× za relaci |
| `event-vanoce-vsechny-indicie` | hráč našel všechny lístečky | 1× za relaci |
| `event-vanoce-chycen` | Bill nebo Billy hráče chytili (−30 s) | při každém chycení |
| `event-vanoce-hadani` | začátek hádání (vypršel čas, nebo hráč hádá u stromečku) | při každé hře |
| `event-vanoce-vyhra` | správný dárek, bomba zneškodněna | při každé výhře |
| `event-vanoce-bum` | špatný dárek, bouchlo to | při každé prohře |
| `event-vanoce-nova-hra` | nová hra po výhře nebo prohře | 1× za relaci |
| `tutorial-event-vanoce`, `tutorial-event-vanoce-konec` | otevření a dokončení tutoriálu eventu | 1× za relaci |

## Halloweenský event (Bludiště příšer, `?event=halloween`, jen v říjnu)
Od 23. 12. 2026 (poprvé naostro v říjnu 2027). Do žebříčku ani proher kapitoly 1 se nepočítá.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `event-halloween-start` | klik „Vstup do bludiště“ | 1× za relaci |
| `event-halloween-paprsek` | použití paprsku (L) | při každém použití |
| `event-halloween-chycen` | obluda hráče chytila | při každé prohře |
| `event-halloween-vyhra` | hráč došel k východu | při každé výhře |
| `event-halloween-nova-hra` | nové bludiště po výhře nebo prohře | 1× za relaci |
| `tutorial-event-halloween`, `tutorial-event-halloween-konec` | otevření a dokončení tutoriálu eventu | 1× za relaci |

## Žebříček (všechny kapitoly)
Body a jména jsou v D1 žebříčku (`leaderboard/`), sem jde jen to, že se něco stalo.

| Událost (path) | Kdy se odešle | Četnost |
|---|---|---|
| `skore-odeslano` | server spočítal body za kapitolu nebo celou hru | při každém dohrání (za každou tabulku) |
| `rekord-zapsan` | hráč se vešel do top 10 a zapsal jméno | při každém zápisu |
| `sprosty-zapis` | pokus o sprosté jméno, výsledek byl smazán (text jména se neposílá) | při každém pokusu |

## UTM konvence
Odkazy, které sami šíříme:

```
https://mrtvolnybill.cz/?utm_source=<kde>&utm_medium=<typ>&utm_campaign=<akce>
```

| Parametr | Hodnoty |
|---|---|
| `utm_source` | `whatsapp`, `instagram`, `discord`, `skola` |
| `utm_medium` | `chat`, `social`, `qr` |
| `utm_campaign` | `spoluzaci`, další akce jako `vanoce-2026` |

Příklady:
- WhatsApp spolužákům: `https://mrtvolnybill.cz/?utm_source=whatsapp&utm_medium=chat&utm_campaign=spoluzaci`
- QR kód ve škole: `https://mrtvolnybill.cz/?utm_source=skola&utm_medium=qr&utm_campaign=spoluzaci`

## API
Token jen pro čtení (User → API → „Read statistics“) patří uživateli, takže platí pro všechny weby účtu. Je uložený mimo repo v `~/.config/mrtvolnybill/tokens.env`:

```
GOATCOUNTER_CODE=mrtvolnybill
GOATCOUNTER_TOKEN=...
```

Volání (časy v UTC; `stats/total` bere jen datum `YYYY-MM-DD`, s časem vrací chybu):

```
source ~/.config/mrtvolnybill/tokens.env
curl -H "Authorization: Bearer $GOATCOUNTER_TOKEN" \
  "https://$GOATCOUNTER_CODE.goatcounter.com/api/v0/stats/total?start=2026-12-01&end=2026-12-31"
```

Další endpointy: `/api/v0/stats/hits` (stránky a události; zde funguje i formát s časem), `/api/v0/stats/toprefs` (odkud lidé přišli, UTM kampaně).

> Historie: 1.–2. 12. 2026 se hra počítala do webu `siderro`, sdíleného s rodinnevstupne. Těch pár (převážně testovacích) dat zůstalo tam; od 2. 12. má hra vlastní web `mrtvolnybill`.
