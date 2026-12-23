# Žebříček Mrtvolného Billa

Cloudflare Worker + D1. Hra (`index.html`, sekce „SKÓRE A ŽEBŘÍČEK“) posílá po dohrání kapitoly jen surová čísla, body počítá `worker.js`.

## Skóre kapitoly (verze 1)
| Složka | Body | Výpočet |
|---|---|---|
| Dokončení | 1 000 | za dohrání |
| Rychlost | 0–400 | `400 × clamp(par/čas − 0,5, 0, 1)`; kap. 4 místo toho **Zdraví** `400 × zdraví` |
| Styl | 0–300 | `300 − 100 × honičky` (kap. 4: `− 100 × zásahy`) |
| Napoprvé | 0–300 | `300 − 100 × prohry` v kapitole před výhrou |
| Obtížnost | ×0,5 až ×2,5 | ULTRA EASY ×0,5, EASY ×0,75, NORMAL ×1 (klíč `lehka`), HARD ×1,5, XTREME ×2,5 (`NASOBIC`); každá obtížnost má vlastní tabulky |

**Celá hra** (`hra5`): kapitoly 1 → 5 za sebou (hra si průchod drží v `localStorage` `mb:beh`), součet kapitol + 500 za průchod bez prohry.
**Les** (kapitola 4½, pád z rogala) je trestný level: kapitola 4 má v celé hře 0 bodů a ruší bonus za průchod bez prohry. Do tabulky `kap4` se les neposílá (server ho odmítne).
Par a minimální časy jsou v `KAPITOLY` ve `worker.js`. Nová kapitola = nový řádek; tabulka celé hry se pak jmenuje `hra6` a `hra5` zůstane jako síň slávy.
Při změně vzorce zvedni `VERZE`; surová data jsou ve sloupci `stats`, takže jdou body přepočítat.

## API
- `POST /vysledek {tabulka, obtiznost, stats}` → `{id, token, body, rozpis, poradi, doTabulky, chybi, top}`
- `POST /jmeno {id, token, jmeno}` → `{zapsano, top}`, nebo `{potrestan: true}` (sprosté jméno = řádek se smaže). Token platí 10 minut.
- `GET /tabulka?t=kap3&o=lehka` → `{top}`

Ochrana: minimální čas kapitoly, kontrola rozsahů, 30 výsledků za hodinu z jedné IP (ukládá se jen hash IP s denní solí), CORS jen pro mrtvolnybill.cz a localhost.

## Lokální testování
```
cd leaderboard
npx wrangler d1 execute mrtvolnybill --local --file schema.sql
npx wrangler dev --local --port 8787 --var TEST:1     # TEST vypne minimální časy a limit
```
Hra s `?debug` volá `http://localhost:8787`, takže jde dohrát kapitolu klávesou K a vyzkoušet zápis.

## Nasazení
1. Účet na Cloudflare (zdarma), pak `npx wrangler login`.
2. `npx wrangler d1 create mrtvolnybill` a vrácené `database_id` zapsat do `wrangler.toml`.
3. `npx wrangler d1 execute mrtvolnybill --remote --file schema.sql`
4. `npx wrangler secret put SALT` (libovolný náhodný text)
5. `npx wrangler deploy` a vypsanou adresu `https://mrtvolnybill-zebricek.<účet>.workers.dev` zapsat do `const API` v `index.html`.

**Výchozí tabulky:** v každé tabulce je 10 postav ze hry (Bill, Billy, Zrzek, …; v každé kapitole vede její padouch), ať je koho překonat. Body jim počítá stejný vzorec jako hráčům.
Generuje je `seed.mjs` (řádky mají `ip_hash = 'postava'` a dají se kdykoli nahradit): `node seed.mjs > seed.sql && npx wrangler d1 execute mrtvolnybill --remote --file seed.sql`.

Smazání řádku (např. testovacího): `npx wrangler d1 execute mrtvolnybill --remote --command "DELETE FROM vysledky WHERE id = 1"`.
