// Žebříček Mrtvolného Billa: Cloudflare Worker + D1.
// Hra posílá jen surová čísla (čas, honičky, prohry, …), body počítá výhradně tenhle soubor.
// Když se vzorec změní, zvedne se VERZE a ze sloupce stats jde všechno přepočítat.
//
// POST /vysledek {tabulka, obtiznost, stats}  → uloží výsledek bez jména, vrátí body a jestli se vešel do top 10
// POST /jmeno    {id, token, jmeno}           → zapíše jméno (sprosté jméno = výsledek se smaže)
// GET  /tabulka?t=kap3&o=lehka                → top 10

const VERZE = 1;
const TOP = 10;
const TOKEN_MS = 10 * 60 * 1000;
const LIMIT_ZA_HODINU = 30;

// Definice kapitol. Nová kapitola = nový řádek; tabulka celé hry se pak jmenuje hra6 a hra5 zůstane jako síň slávy.
// par = čas (s), za který je polovina bodů za rychlost; min = rychleji to nejde (ochrana proti podvádění).
// Par časy jsou první odhad, doladí se podle skutečného hraní.
const KAPITOLY = {
  1: { par: 300, min: 75 },
  2: { par: 420, min: 105 },
  3: { par: 360, min: 90 },
  4: { let: true, min: 85, les: 40 },   // let trvá vždy 90 s: místo rychlosti se hodnotí zdraví; les = pád z rogala, min. čas letu + lesa
  5: { par: 480, min: 120 },
};
const POCET_KAPITOL = Object.keys(KAPITOLY).length;
const TABULKA_HRY = 'hra' + POCET_KAPITOL;
// obtížnosti: ultra easy, easy, normal (historicky „lehka“, ať zůstanou staré rekordy), hard, xtreme; každá má vlastní top 10
const NASOBIC = { ultra: .5, easy: .75, lehka: 1, hard: 1.5, xtreme: 2.5 };
const BONUS_BEZ_PROHRY = 500;

const ORIGINS = [/^https:\/\/(www\.)?mrtvolnybill\.cz$/, /^https:\/\/siderro\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];

// ===================================================================
// BODY
// ===================================================================
const clamp01 = v => Math.max(0, Math.min(1, v));
const cislo = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;

// ověří statistiky jedné kapitoly, vrátí text chyby nebo null
function chybaStatistik(n, s, test) {
  const k = KAPITOLY[n];
  if (!k || !s || typeof s !== 'object') return 'neznámá kapitola';
  if (!cislo(s.cas, 0, 36000) || !cislo(s.prohry, 0, 10000)) return 'špatná data';
  // les (kapitola 4½): trestný level, jen pro kapitolu, která ho má, a jen v celé hře
  if (s.les !== undefined) {
    if (s.les !== true || !k.les) return 'špatná data';
    return !test && s.cas < k.les ? 'to nejde tak rychle' : null;
  }
  if (!test && s.cas < k.min) return 'to nejde tak rychle';
  if (k.let) { if (!cislo(s.zasahy, 0, 5) || !cislo(s.zdravi, 0, 1)) return 'špatná data'; }
  else if (!cislo(s.honicky, 0, 10000)) return 'špatná data';
  return null;
}
function skoreKapitoly(n, s, nasobic) {
  const k = KAPITOLY[n];
  if (s.les) return { body: 0, rozpis: [['Spadl do lesa', 0]], cas: s.cas };
  const rozpis = [['Dokončení', 1000]];
  if (k.let) {
    rozpis.push(['Zdraví', Math.round(400 * s.zdravi)]);
    rozpis.push(['Styl', Math.max(0, 300 - 100 * Math.round(s.zasahy))]);
  } else {
    rozpis.push(['Rychlost', Math.round(400 * clamp01(k.par / Math.max(1, s.cas) - .5))]);
    rozpis.push(['Styl', Math.max(0, 300 - 100 * Math.round(s.honicky))]);
  }
  rozpis.push(['Napoprvé', Math.max(0, 300 - 100 * Math.round(s.prohry))]);
  const zaklad = rozpis.reduce((a, [, b]) => a + b, 0);
  if (nasobic !== 1) rozpis.push([`Obtížnost ×${nasobic}`, Math.round(zaklad * nasobic) - zaklad]);
  return { body: Math.round(zaklad * nasobic), rozpis, cas: s.cas };
}
// vrátí { body, rozpis, cas } nebo { chyba }
function spocitej(tabulka, obtiznost, stats, test) {
  const nasobic = NASOBIC[obtiznost];
  if (!nasobic) return { chyba: 'neznámá obtížnost' };
  const m = /^kap(\d+)$/.exec(tabulka);
  if (m) {
    const n = +m[1], ch = chybaStatistik(n, stats, test);
    if (!ch && stats.les) return { chyba: 'za les nejsou body' };
    return ch ? { chyba: ch } : skoreKapitoly(n, stats, nasobic);
  }
  if (tabulka === TABULKA_HRY) {
    const kap = stats?.kapitoly;
    if (!Array.isArray(kap) || kap.length !== POCET_KAPITOL) return { chyba: 'neúplná hra' };
    let body = 0, cas = 0;
    const rozpis = [];
    for (let i = 0; i < POCET_KAPITOL; i++) {
      const ch = chybaStatistik(i + 1, kap[i], test);
      if (ch) return { chyba: ch };
      const r = skoreKapitoly(i + 1, kap[i], nasobic);
      rozpis.push([`Kapitola ${i + 1}`, r.body]); body += r.body; cas += r.cas;
    }
    if (kap.every(s => s.prohry === 0 && !s.les)) { rozpis.push(['Bez jediné prohry', BONUS_BEZ_PROHRY]); body += BONUS_BEZ_PROHRY; }
    return { body, rozpis, cas };
  }
  return { chyba: 'neznámá tabulka' };
}

// ===================================================================
// SPROSTÁ SLOVA
// Porovnává se bez diakritiky, bez mezer a znaků, s náhradami 0→o, 1→i, … a se sloučenými zdvojenými písmeny,
// aby nešlo psát „k0k0t“, „k.o.k.o.t“ nebo „koookot“.
// ===================================================================
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i', '€': 'e', y: 'i' };
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[0134578@$!|€y]/g, c => LEET[c]).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
const SPROSTA = [
  // česky
  'kokot', 'kurva', 'kurev', 'kurvi', 'pica', 'pice', 'picu', 'pico', 'picus', 'picak', 'picovin', 'kunda', 'curak', 'cural',
  'mrdat', 'mrdk', 'mrdn', 'zmrd', 'jebat', 'jebe', 'jebn', 'jebk', 'pojeb', 'vyjeb', 'zajeb', 'hovno', 'hovad', 'sracka', 'sraci',
  'chcan', 'prdel', 'debil', 'kreten', 'buzna', 'buzik', 'buzerant', 'gej', 'cigos', 'cikan', 'cigan', 'negr', 'retard', 'kurvit',
  // anglicky
  'fuck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'whore', 'slut', 'fag', 'gay', 'nigg', 'niga', 'nazi', 'hitler',
  'penis', 'vagina', 'bastard', 'asshole', 'porn', 'wank',
].map(normalize);
// nevinná slova, která by jinak spadla do filtru (Picasso, Dickens, …)
const NEVINNA = ['picaso', 'picol', 'spice', 'dickens', 'hancock', 'scunthorpe', 'gejzir', 'gejza', 'sergej', 'again', 'gaia', 'gaius'].map(normalize);
function sproste(jmeno) {
  let n = normalize(jmeno);
  for (const ok of NEVINNA) n = n.split(ok).join('');
  return SPROSTA.some(w => n.includes(w));
}
// povolené znaky: písmena, číslice, mezera, - _ .
const cisteJmeno = s => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '';
const platneJmeno = s => s.length >= 3 && s.length <= 12 && /^[\p{L}\p{N} ._-]+$/u.test(s);

// ===================================================================
// DATABÁZE
// ===================================================================
async function poradi(db, tabulka, obtiznost, body, cas) {
  const r = await db.prepare(`SELECT COUNT(*) AS n FROM vysledky WHERE tabulka = ? AND obtiznost = ? AND jmeno IS NOT NULL
    AND (body > ? OR (body = ? AND cas < ?))`).bind(tabulka, obtiznost, body, body, cas).first();
  return r.n + 1;
}
async function top10(db, tabulka, obtiznost, mojeId) {
  const { results } = await db.prepare(`SELECT id, jmeno, body FROM vysledky WHERE tabulka = ? AND obtiznost = ? AND jmeno IS NOT NULL
    ORDER BY body DESC, cas ASC, id ASC LIMIT ?`).bind(tabulka, obtiznost, TOP).all();
  return results.map((r, i) => ({ poradi: i + 1, jmeno: r.jmeno, body: r.body, ...(r.id === mojeId ? { ja: true } : {}) }));
}
async function ipHash(req, env) {
  const ip = req.headers.get('CF-Connecting-IP') || '?';
  const den = new Date().toISOString().slice(0, 10);
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + '|' + den + '|' + (env.SALT || 'mrtvolnybill')));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}

// ===================================================================
// ENDPOINTY
// ===================================================================
async function vysledek(req, env, db) {
  const { tabulka, obtiznost = 'lehka', stats } = await req.json();
  const test = env.TEST === '1';
  const r = spocitej(tabulka, obtiznost, stats, test);
  if (r.chyba) return [400, { chyba: r.chyba }];
  const ip = await ipHash(req, env);
  if (!test) {
    const n = await db.prepare('SELECT COUNT(*) AS n FROM vysledky WHERE ip_hash = ? AND vytvoreno > ?').bind(ip, Date.now() - 3600e3).first();
    if (n.n >= LIMIT_ZA_HODINU) return [429, { chyba: 'moc pokusů, zkus to za chvíli' }];
  }
  const token = crypto.randomUUID();
  const row = await db.prepare(`INSERT INTO vysledky (tabulka, obtiznost, verze, body, cas, stats, token, vytvoreno, ip_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`)
    .bind(tabulka, obtiznost, VERZE, r.body, r.cas, JSON.stringify(stats), token, Date.now(), ip).first();
  const p = await poradi(db, tabulka, obtiznost, r.body, r.cas);
  const top = await top10(db, tabulka, obtiznost);
  const doTabulky = p <= TOP;
  return [200, {
    id: row.id, token: doTabulky ? token : undefined, body: r.body, rozpis: r.rozpis, poradi: p, doTabulky,
    chybi: doTabulky ? 0 : Math.max(1, top[TOP - 1].body - r.body + 1), top,
  }];
}
async function jmeno(req, env, db) {
  const { id, token, jmeno: surove } = await req.json();
  const row = await db.prepare('SELECT * FROM vysledky WHERE id = ?').bind(id).first();
  if (!row || !row.token || row.token !== token || row.jmeno || Date.now() - row.vytvoreno > TOKEN_MS) return [403, { chyba: 'zápis už nejde' }];
  const j = cisteJmeno(surove);
  if (sproste(j)) {
    // trest: výsledek i body zmizí
    await db.prepare('DELETE FROM vysledky WHERE id = ?').bind(id).run();
    return [200, { potrestan: true }];
  }
  if (!platneJmeno(j)) return [400, { chyba: 'jméno musí mít 3 až 12 písmen nebo číslic' }];
  const p = await poradi(db, row.tabulka, row.obtiznost, row.body, row.cas);
  if (p > TOP) {
    await db.prepare('UPDATE vysledky SET token = NULL WHERE id = ?').bind(id).run();
    return [200, { zapsano: false, top: await top10(db, row.tabulka, row.obtiznost) }];
  }
  await db.prepare('UPDATE vysledky SET jmeno = ?, token = NULL WHERE id = ?').bind(j, id).run();
  return [200, { zapsano: true, poradi: p, top: await top10(db, row.tabulka, row.obtiznost, row.id) }];
}
async function tabulka(url, db) {
  const t = url.searchParams.get('t') || '', o = url.searchParams.get('o') || 'lehka';
  if (!/^(kap|hra)\d+$/.test(t)) return [400, { chyba: 'neznámá tabulka' }];
  return [200, { top: await top10(db, t, o) }];
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = ORIGINS.some(r => r.test(origin))
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' }
      : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    let status, body;
    try {
      if (req.method === 'POST' && +(req.headers.get('Content-Length') || 0) > 8192) [status, body] = [413, { chyba: 'moc dat' }];
      else if (req.method === 'POST' && url.pathname === '/vysledek') [status, body] = await vysledek(req, env, env.DB);
      else if (req.method === 'POST' && url.pathname === '/jmeno') [status, body] = await jmeno(req, env, env.DB);
      else if (req.method === 'GET' && url.pathname === '/tabulka') [status, body] = await tabulka(url, env.DB);
      else [status, body] = [404, { chyba: 'nic tu není' }];
    } catch (e) {
      [status, body] = [400, { chyba: 'špatný požadavek' }];
    }
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });
  },
};

// pro testy
export { spocitej, sproste, normalize };
