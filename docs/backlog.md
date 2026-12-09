# Backlog

Nápady, které zatím neděláme.

## Multiplayer po WLAN
Hrát ve víc lidech na jedné Wi-Fi (zadáno 9. 12. 2026, zatím jen k promyšlení).

Co je potřeba rozhodnout a vyřešit:
- **Spojení:** hra je statická stránka na GitHub Pages bez serveru. Prohlížeče se samy v síti nenajdou, takže buď WebRTC (potřebuje aspoň malý signalizační server nebo ruční předání kódu/QR), nebo malý lokální server (např. Node + WebSocket) spuštěný na jednom počítači, ke kterému se ostatní připojí přes `http://<ip>:port`.
- **Režim:** kooperace (dva hráči hledají předměty), nebo asymetrie (jeden hraje nestvůru: Billa, Zrzka, Billy)?
- **Synchronizace:** kdo je autorita nad nestvůrou, předměty a cutscénami. Nejjednodušší je „host počítá všechno, ostatní posílají vstup a pozici“.
- **Kód:** stav hry je dnes v globálních proměnných pro jednoho hráče (`player`, `state`). Bylo by potřeba oddělit stav světa od lokálního hráče a přidat model druhého hráče.
