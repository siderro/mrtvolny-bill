# Mrtvolný Bill

3D hororová stealth hra v prohlížeči (Three.js, jeden HTML soubor).

**Hru vymyslel a vytvořil Olaf.**

**Hrát:** https://mrtvolnybill.cz

Bill měl obří vilu na kraji města. Měl. Je prokletý, má zašité oči a vidí jen skrz drahokam na klobouku.
Sežeň **šumák**, **limču** a **tatarku**, dej je na **mixér** a hotový lék mu podej. Nenech se chytit.

## Ovládání
- **WASD** pohyb, **myš** rozhlížení (nejdřív klikni do hry)
- **Shift** běh, **C** plížení
- **E** / levé tlačítko: sebrat, použít, schovat se do skříně, podat lék
- **F** baterka
- **G** / pravé tlačítko: hodit limču (Bill si sedne a pije, mezitím je slepý)
- **Esc** pauza

Hraj se sluchátky.

## Lokálně
Otevři `index.html` v prohlížeči, nebo spusť `python3 -m http.server` a jdi na `http://localhost:8000`.

## Kapitoly
1. **Mrtvolný Bill** (vila): uvař lék a podej ho Billovi.
2. **Zrzek čaroděj** (sklep, `?kapitola=2`): slep klíč, vypusť psa a schovej se.
3. **Půda** (`?kapitola=3`): najdi dřevo, plátno a držadlo, na pracovním stole stluč rogalo a vyskoč kulatým oknem. Hlídá tu slepá Billy, která jde po zvuku: plížení (C) je tiché, běh a vrzající prkna tě prozradí, hozená plechovka ji odláká.

Mezi kapitolami běží krátké cutscény v enginu hry (mezerník nebo klik je přeskočí).

## Debug režim
`index.html?debug` (nic se neměří, všechny kapitoly jsou odemčené). Funguje jen lokálně (`localhost`, `127.0.0.1`, soubor z disku); na webu se `?debug` ignoruje a `?kapitola=N` pustí jen kapitolu, kterou si hráč odemkl dohráním té předchozí.
- **Debug menu** vlevo dole (když není zamčená myš): pro každou kapitolu jde spustit hru, intro, závěrečnou cutscénu, obrazovku výhry i prohry, v kapitole 1 navíc vyléčení Billa. Scéna z jiné kapitoly se otevře jako `?kapitola=N&debug&scena=hra|intro|vyleceni|cutscena|vyhra|prohra` a spustí se prvním klikem.
- **P** nesmrtelnost, **O** předměty, **I** teleport, **K** splnit kapitolu (spustí závěrečnou cutscénu), **L** další kapitola.

Nápady na později: [docs/backlog.md](docs/backlog.md).
