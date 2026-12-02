# Měření návštěvnosti — Mrtvolný Bill

Návštěvnost měříme přes [GoatCounter](https://www.goatcounter.com): bez cookies, bez IP adres, bez cookie lišty.

- Dashboard: https://mrtvolnybill.goatcounter.com (samostatný web pod účtem `siderro`, od 2. 12. 2026)
- Skript: `<head>` v `index.html` (`https://gc.zgo.at/count.js`, počítá na `https://mrtvolnybill.goatcounter.com/count`)
- Helpery `track` / `trackOnce`: sekce „MĚŘENÍ“ na začátku modulu v `index.html`
- Před `count.js` je `window.goatcounter = { path: () => location.pathname }`, aby UTM parametry nevznikaly jako samostatné stránky. Kampaň GoatCounter čte zvlášť z query.
- Zobrazení stránky počítá `count.js` sám. Hra je jedna stránka bez routování a bez odkazů, takže se nepočítají přechody ani kliky.
- Na `localhost` GoatCounter nepočítá. S `?debug` v URL se neodesílají ani události.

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
| `nova-hra` | restart z obrazovky výhry/prohry | = path | 1× za relaci |

„1× za relaci“ = klíč v `sessionStorage` (záložně `Set` v paměti), takže číslo ≈ počet návštěv, ne počet akcí.

**Trychtýř:** návštěvy → `hra-start` → `predmet-*` → `lek-hotovy` → `bill-vylecen`.
**Obtížnost:** poměr `bill-chytil` : `bill-vylecen`.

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
