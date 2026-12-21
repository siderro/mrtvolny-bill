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
Bestiář všech nepřátel, ve kterém jsou vidět jen ti, které hráč už potkal (zadáno 21. 12. 2026). Zatím jen plán.

- **Kde:** tlačítko „☠ KATALOG PŘÍŠER“ na titulní obrazovce vedle tutoriálu a žebříčku. Obrazovka ve stejném arkádovém stylu jako žebříček (HIGH SCORE).
- **Řazení podle levelů:** Kapitola 1 Bill · Kapitola 2 Zrzek čaroděj, bílý pes · Kapitola 3 Billy · Kapitola 4 halucinace · Les (4½) Medřich Bedřich, Krnec, Arnošt · Kapitola 5 Drzek, Mrzek.
- **Objevení:** příšera se odkryje, až ji hráč opravdu uvidí, ne až když se kapitola odemkne. Hra zapíše `mb:videno:<jméno>` do `localStorage` v první chvíli, kdy je příšera hráči na očích (nebo na začátku její kapitoly, když je to jednodušší). Neobjevené jsou černý stín s ???, celé neodemčené kapitoly jen zamčená řádka „KAPITOLA 3 · ???“.
  Galerie u žebříčku (`SPRITES` v `index.html`) dnes odkrývá podle odemčené kapitoly (`isUnlocked`), les podle `mb:videl-les`. Až bude katalog, má galerie použít stejné pravidlo.
- **Karta příšery:** velký animovaný pixelový sprite (stejný jako v galerii, jen zvětšený), jméno, kapitola, jedna věta Billovým hlasem („Zrzek. Kdysi můj kamarád. Teď má hůl a špatnou náladu.“), a hlavně **jak na ni**: co slyší a vidí, kde se schovat, čím ji porazit (bez spoilerů, dokud kapitolu nedohraješ).
- **Navíc za odměnu:** u dohrané kapitoly kolikrát tě příšera chytila (počítadlo v `localStorage`), u poražených razítko PORAŽEN.
- **Později:** místo spritu otáčející se 3D model ze hry. To ale znamená vytáhnout stavitele postav (`buildBill`, `buildZrzek`, …) z podmínek `CHx ? … : null`, aby šli postavit v kterékoli kapitole. Je to větší úprava.
- **Měření:** `katalog` (otevření) a `katalog-<jméno>` (rozkliknutá karta), zapsat do `docs/kpi.md`.

## Rekord přímo během hraní
Ukázat HIGH SCORE (nápis a znělku z žebříčku) už ve chvíli, kdy hráč během kapitoly překoná rekord, ne až po dohrání (zadáno 21. 12. 2026).

- **Problém:** body dnes počítá jen server (`leaderboard/worker.js`) a hra během kapitoly žádné skóre neukazuje. Rekord se proto pozná až po odeslání výsledku na konci kapitoly.
- **Řešení:** zkopírovat vzorec bodů do hry (jen pro zobrazení, platné body dál počítá server) a na začátku kapitoly si stáhnout top 10 (`GET /tabulka`). Během hry počítat „skóre, kdybys teď skončil“ a při překonání 10. nebo 1. místa spustit `hiscoreBanner`.
- **Háček:** rychlost se počítá z času dohrání, takže body s časem klesají. Rekord se tedy dá spíš ztratit než získat. Lepší je ukazovat „jsi na rekordním tempu“ (ukazatel v HUD), a nápis HIGH SCORE nechat až na potvrzení serveru.
- **Pozor:** dva vzorce (hra a server) se musí měnit spolu. Při změně zvednout `VERZE` v obou.
