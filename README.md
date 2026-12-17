# Mrtvolný Bill

3D hororová stealth hra v prohlížeči (Three.js, jeden HTML soubor).

**Hru vymyslel a vytvořil Olaf. 5. level (Továrna) vymyslel Diviš.**

**Hrát:** https://mrtvolnybill.cz

Bill měl obří vilu na kraji města. Měl. Je prokletý, má zašité oči a vidí jen skrz drahokam na klobouku.
Sežeň **šumák**, **limču** a **tatarku**, dej je na **mixér** a hotový lék mu podej. Nenech se chytit.

## Ovládání
- **WASD** pohyb, **myš** rozhlížení (nejdřív klikni do hry)
- **Shift** běh, **C** plížení
- **E** / levé tlačítko: sebrat, použít, schovat se do skříně, podat lék
- **F** baterka
- **G** / pravé tlačítko: hodit limču (Bill si sedne a pije, mezitím je slepý), v dalších kapitolách kost, plechovku nebo granát
- **Esc** pauza

Hraj se sluchátky.

## Lokálně
Otevři `index.html` v prohlížeči, nebo spusť `python3 -m http.server` a jdi na `http://localhost:8000`.

## Kapitoly
1. **Mrtvolný Bill** (vila): uvař lék a podej ho Billovi.
2. **Zrzek čaroděj** (sklep, `?kapitola=2`): slep klíč, vypusť psa a schovej se.
3. **Půda** (`?kapitola=3`): najdi dřevo, plátno a držadlo, na pracovním stole stluč rogalo a vyskoč kulatým oknem. Hlídá tu slepá Billy, která jde po zvuku: plížení (C) je tiché, běh a vrzající prkna tě prozradí, hozená plechovka ji odláká.
4. **Halucinace** (`?kapitola=4`): rogalo letí samo nocí a deštěm, ty uhýbáš halucinacím (temní vrabci s dračími křídly a ocasem a žhnoucíma očima) přes **WASD**, **šipky** nebo **myš**. Každý zásah ubere třetinu pruhu zdraví, který se nedoplňuje; třetí zásah rogalo shodí. Po 90 sekundách do tebe uhodí blesk a spadneš…
5. **Továrna** (`?kapitola=5`, vymyslel Diviš): propadneš střechou do továrny bratrů **Drzka** a **Mrzka**. Jako v předchozích kapitolách tě dotek kteréhokoli z nich hned dostane. Poraz je **granátem** (G / pravé tlačítko; bouchne za 2 s a odhodí i tebe): drzého Drzka, když se zastaví a dělá ksichty, znetvořeného Mrzka, když se rozběhne a narazí do zdi. Granátem odpal i ocelové dveře do kotelny, kde Mrzek spí. Každý upustí půlku medailonku; s oběma se otevře brána ven. Hořlavé sudy vybuchují taky. Když granáty dojdou, objeví se nový. Po útěku následují titulky.

Mezi kapitolami běží krátké cutscény v enginu hry (mezerník nebo klik je přeskočí).

## Tutoriál
Na titulce každé kapitoly je tlačítko **TUTORIÁL**: slideshow mechanik té kapitoly, kterou provází vyléčený Bill. Pod textem běží živá scéna ze hry (Bill s drahokamem, Zrzek, pes, Billy, Drzek, Mrzek…). Klik, mezerník nebo → = další slide, ← = zpět, Esc = zavřít; poslední slide spustí kapitolu. Slidy jsou v `TUT_SLIDES` v `index.html`.

## Žebříček
Během hry se skóre neukazuje. Po dohrání kapitoly se ukáže rozpis bodů (dokončení, rychlost, styl, napoprvé) a top 10. Kdo se vejde, zapíše přezdívku; za sprosté jméno se výsledek smaže. Po kapitole 5 je navíc tabulka **Celá hra** (kapitoly 1–5 za sebou). Server je Cloudflare Worker + D1 v [leaderboard/](leaderboard/README.md), body počítá jen on.

## Debug režim
`index.html?debug` (nic se neměří, všechny kapitoly jsou odemčené). Funguje jen lokálně (`localhost`, `127.0.0.1`, soubor z disku); na webu se `?debug` ignoruje a `?kapitola=N` pustí jen kapitolu, kterou si hráč odemkl dohráním té předchozí.
- **Debug menu** vlevo dole (když není zamčená myš): pro každou kapitolu jde spustit hru, intro, tutoriál, závěrečnou cutscénu, obrazovku výhry i prohry, v kapitole 1 navíc vyléčení Billa. Scéna z jiné kapitoly se otevře jako `?kapitola=N&debug&scena=hra|intro|tutorial|vyleceni|cutscena|vyhra|prohra` a spustí se prvním klikem.
- **P** nesmrtelnost, **O** předměty, **I** teleport, **K** splnit kapitolu (spustí závěrečnou cutscénu), **L** další kapitola. V kapitole 4: **O** doplní zdraví, **I** skočí 10 s před blesk, **K** blesk hned. V kapitole 5: **O** 3 granáty, **I** k ocelovým dveřím (po odpálení k bráně), **J** další cíl (poraz Drzka → odpal dveře → poraz Mrzka), **K** útěk a titulky.

Nápady na později: [docs/backlog.md](docs/backlog.md).
