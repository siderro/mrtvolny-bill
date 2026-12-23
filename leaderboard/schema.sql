-- Výsledky žebříčku Mrtvolného Billa (Cloudflare D1)
-- Každé dohrání je jeden řádek. Jméno má jen ten, kdo se vešel do top 10 a zapsal se.
CREATE TABLE IF NOT EXISTS vysledky (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tabulka TEXT NOT NULL,          -- kap1 … kap5, hra5 (celá hra s 5 kapitolami)
  obtiznost TEXT NOT NULL,        -- ultra, easy, lehka (= NORMAL), hard, xtreme
  verze INTEGER NOT NULL,         -- verze vzorce, podle které se počítaly body
  body INTEGER NOT NULL,
  cas REAL NOT NULL,              -- při rovnosti bodů vyhrává kratší čas
  stats TEXT NOT NULL,            -- surová čísla ze hry (JSON), aby šly body přepočítat
  jmeno TEXT,
  token TEXT,                     -- tajný klíč k zápisu jména, po zápisu se smaže
  vytvoreno INTEGER NOT NULL,     -- ms od epochy
  ip_hash TEXT NOT NULL           -- SHA-256(IP + denní sůl), jen na omezení počtu požadavků
);
CREATE INDEX IF NOT EXISTS idx_tabulka ON vysledky (tabulka, obtiznost, body DESC, cas ASC);
CREATE INDEX IF NOT EXISTS idx_ip ON vysledky (ip_hash, vytvoreno);
