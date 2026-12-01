# Mrtvolný Bill — PRD


## 1. Vize
Krátká (10–20 min) first-person hororová stealth hra ve stylu low-poly / PS1. Strašidelná, ale s absurdním humorem (limča, tatarka, šumák, nápis ICU).

## 2. Příběh a postava
- **Bill** vlastnil obří vilu na kraji města — „měl“, teď je z ní zchátralá ruina a Bill je v ní uvězněný kletbou.
- Vzhled: vysoká vyzáblá postava, šedá kůže, **sešité oči** (černé křížky), bílá špinavá košile s nápisem **„ICU“**, klobouk s **zářícím drahokamem**.
- Bill je slepý — **vidí jen skrz drahokam**: z drahokamu vychází viditelný kužel světla, to je jeho zorné pole.
- Slabost: **miluje limču**. Když ji uvidí, jde k ní, sedne si a vypije ji.
- Úvodní text (intro obrazovka) + vzkazy na zdech/papírcích ve vile dovypráví, jak k prokletí došlo a že lék = šumák + limča + tatarka v mixéru.

## 3. Cíl hry
1. Najít **šumák**, **limču** a **tatarku** (rozmístěné po vile).
2. Položit všechny tři na **mixér** v kuchyni → mixér zahučí → hráč dostane **lék**.
3. Přiblížit se k Billovi a **podat mu lék** (nejlépe když pije limču / sedí) → Bill je vyléčen → výherní obrazovka (oči se rozešijí, vila se rozsvítí).

Prohra: Bill hráče chytí → jumpscare → obrazovka „Bill tě dostal“ → restart.

## 4. Herní mechaniky
| Mechanika | Popis |
|---|---|
| Pohyb | WASD, myš (pointer lock), Shift = běh (hlučný, omezená výdrž), C = plížení (držet) (tiché, pomalé) |
| Baterka | F zap/vyp; Bill si všimne světla baterky ve svém kuželu dřív/z větší dálky |
| Interakce | E = sebrat / položit na mixér / podat lék; text „[E] Sebrat šumák“ při pohledu na předmět |
| Inventář | HUD s ikonami: šumák, tatarka, limči (počet), lék |
| Limča – návnada | G nebo pravé tlačítko = hodit limču; Bill hozenou limču uvidí → dojde k ní → sedne si → pije ~8 s (v tu dobu nevidí). Limčí ukryté ve vile si nevšímá. |
| Limči | 4 kusy ve vile; jedna je potřeba na lék, zbytek návnady. Pokud hráč vyhodí všechny, jedna se „objeví“ znovu ve sklepní lednici (soft-lock pojistka) |
| Schovávání | Skříně: E = vlézt/vylézt; ve skříni tě Bill nevidí, pokud tě do ní neviděl vlézt |
| Hluk | Běh, rozbité sklo na zemi, padající předměty → Bill jde prověřit místo hluku |

## 5. AI Billa (stavový automat)
- **Hlídka** — chodí po trasách mezi místnostmi, šourá se, mumlá.
- **Podezření** — zaslechl hluk / zahlédl na okraji kuželu → jde prověřit, drahokam bliká žlutě.
- **Hon** — vidí hráče (v kuželu + bez překážky) → běží, drahokam červený, hudba zrychlí. Ztratí-li hráče na ~5 s, vrací se k hlídce.
- **Limča** — uvidí limču → jde k ní, sedne si, pije (drahokam zhasne = slepý). Nejlepší okno pro podání léku nebo proběhnutí.
- **Vyléčen** — konec hry.
Zorné pole: kužel ~60°, dosah ~12 m (s baterkou hráče +50 %), raycast proti zdem.

## 6. Mapa — vila
Jedno patro + sklep, cca 10 místností: vstupní hala, obývák s krbem, jídelna, **kuchyně (mixér)**, knihovna, koupelna, ložnice, chodby, **sklep** (lednice s limčou), spíž. Předměty se rozmístí z několika možných míst náhodně → znovuhratelnost.

## 7. Atmosféra
- Tma, mlha, blikající světla, prach; PS1 styl (nízké rozlišení renderu, pixelace, jemný dither/grain, vignette).
- Zvuk generovaný přes Web Audio (bez souborů): ambientní drone, kroky hráče i Billa (prostorově), šourání, mumlání „ICU…“, tlukot srdce při blízkosti Billa, srkání limči, hučení mixéru, jumpscare skřek.

## 8. UI / obrazovky
Titulní obrazovka (název, ovládání, „Klikni pro start“) → intro text → hra (HUD: inventář, interakční nápověda, výdrž, indikátor „Bill tě vidí“) → výhra / prohra → restart. Pauza na Esc. Veškeré texty česky.

## 9. Technické požadavky
- Jediný soubor `index.html`, Three.js z CDN (`three@0.160.0` přes importmap z jsdelivr/unpkg). Otevře se dvojklikem, bez serveru a bez instalace.
- Všechna grafika procedurální (geometrie + canvas textury), všechny zvuky syntetizované.
- Cíl 60 FPS na běžném notebooku.
- **Distribuce: GitHub Pages.** Čistě statický web (`index.html` v kořeni repa), žádný build krok, jen relativní cesty, Three.js z CDN s pevnou verzí → funguje stejně lokálně i na `https://<uživatel>.github.io/<repo>/`.

## 10. Mimo rozsah (v1)
Multiplayer, ukládání pozice, více úrovní, mobilní ovládání, externí 3D modely.

## 11. Kritéria úspěchu
Hru jde dohrát od startu do výhry; Bill reaguje na zrak/hluk/limču podle tabulky; prohra a restart fungují; žádný soft-lock.

---
