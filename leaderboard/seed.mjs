// Výchozí žebříčky: postavy ze hry, ať tabulky nejsou prázdné a je koho překonat.
// Body počítá stejný vzorec jako u hráčů (spocitej z worker.js), statistiky jsou vymyšlené.
// Použití: node seed.mjs > seed.sql && npx wrangler d1 execute mrtvolnybill --remote --file seed.sql
import { spocitej } from './worker.js';

const POSTAVY = ['Bill', 'Billy', 'Zrzek', 'Drzek', 'Mrzek', 'Medřich B.', 'Arnošt', 'Krnec', 'Bílý pes', 'Babi Billová'];
// v každé kapitole vede její padouch
const VEDE = { kap1: 'Bill', kap2: 'Zrzek', kap3: 'Billy', kap4: 'Arnošt', kap5: 'Drzek', hra5: 'Medřich B.' };
const PAR = { 1: 300, 2: 420, 3: 360, 5: 480 };
// i-tý nejlepší výsledek (0 = nejlepší): s pořadím roste čas, honičky i prohry
function kapitola(n, i) {
  if (n === 4) { i += 2; return { cas: 90 + i * .4, prohry: Math.floor(i / 3), zasahy: Math.min(3, Math.floor((i + 1) / 3)), zdravi: Math.round((1 - Math.min(3, Math.floor((i + 1) / 3)) / 3) * 1000) / 1000 }; }
  return { cas: Math.round(PAR[n] * (1.05 + i * .12)), prohry: Math.floor(i / 4), honicky: Math.min(3, Math.floor((i + 1) / 3)) };
}
const radky = [];
const den = Date.UTC(2026, 11, 21);
// v každé obtížnosti stejné postavy, body podle jejího násobiče
for (const o of ['ultra', 'easy', 'lehka', 'hard', 'xtreme']) for (const t of Object.keys(VEDE)) {
  const jmena = [VEDE[t], ...POSTAVY.filter(j => j !== VEDE[t])];
  jmena.forEach((jmeno, i) => {
    const stats = t === 'hra5' ? { kapitoly: [1, 2, 3, 4, 5].map(n => kapitola(n, Math.min(9, i + (n % 3)))) } : kapitola(+t.slice(3), i);
    const r = spocitej(t, o, stats, false);
    if (r.chyba) throw new Error(`${t} ${jmeno}: ${r.chyba}`);
    const q = s => `'${String(s).replace(/'/g, "''")}'`;
    radky.push(`(${q(t)}, ${q(o)}, 1, ${r.body}, ${r.cas}, ${q(JSON.stringify(stats))}, ${q(jmeno)}, ${den + radky.length}, 'postava')`);
  });
}
console.log(`-- vygenerováno: node seed.mjs\nDELETE FROM vysledky WHERE ip_hash = 'postava';\nINSERT INTO vysledky (tabulka, obtiznost, verze, body, cas, stats, jmeno, vytvoreno, ip_hash) VALUES\n${radky.join(',\n')};`);
