# Täglicher Social-Media-Check (ROADMAP 5.6d)

Angelegt 2026-12-12. Julian: „wir brauchen einen thread, der als social media manager agiert und jeden tag checkt, ob wir auf einer der plattformen kontaktiert wurden oder es andere nennenswerte ereignisse gibt“.

Eine geplante Aufgabe weckt jeden Tag den Thread „Set up daily social media check“ im Projekt. Der Thread liest die Konten in Julians Chrome (Claude in Chrome, angemeldet) und schreibt Julian **nur, wenn etwas zählt**, kurz und auf Deutsch.

## Regeln

- **Nur lesen.** Nie posten, antworten, liken, folgen, entfolgen, melden, löschen, keine DMs öffnen, die eine Lesebestätigung auslösen könnten, ohne dass es für den Bericht nötig ist; keine Zugangsdaten eintippen, kein Konto anlegen. Eine Antwort entwirft der Thread höchstens als Vorschlag im Bericht; gepostet wird nur mit Julians Wort je Beitrag (PLAN-5.6c, Antwortzettel §7).
- **Lesen setzt Benachrichtigungen auf gelesen** (X und Bluesky, gesehen 2026-12-12): der rote Zähler in Julians App ist danach weg. Der Bericht ist darum die Liste, die zählt.
- Nicht angemeldet oder Chrome nicht erreichbar: die Plattform im Bericht als „heute nicht gelesen“ nennen, nie nach dem Login fragen. Ist der Mac aus, still auslassen und am nächsten Tag wieder.
- Bekanntes nicht zweimal melden: was gemeldet wurde, steht in `/mnt/project-files/social-check/state.json` (Ids der Beiträge, Benachrichtigungen, Follower-Zahlen je Tag, letzter Lauf).
- Werkzeuge und Fallen je Plattform: [umgang.md](umgang.md) §5 (X, Bluesky) und §15 (Pinterest). Auf X `read_page`, nicht `get_page_text` (liefert nur den ersten Beitrag).

## Konten und Quellen

| Plattform | Konto | Was gelesen wird |
|---|---|---|
| X | @buyitscovers | `x.com/notifications` (All, Mentions), `x.com/i/chat` (DMs, Anfragen), Profil: Follower und Aufrufe der letzten Beiträge; Suche `buyitscovers.com` (Latest) für Links ohne Erwähnung |
| Bluesky | @buyitscovers.com | `bsky.app/notifications`, `bsky.app/messages`, Profil-Zahlen; `api.bsky.app/xrpc/app.bsky.feed.searchPosts?q=buyitscovers` |
| Mastodon | @buyitscovers@mastodon.social | `mastodon.social/notifications`, wenn angemeldet; sonst nur das öffentliche Profil |
| Pinterest | @buyitscovers | Benachrichtigungen und Kommentare, `analytics.pinterest.com/overview/` (Trend der Impressions, Saves, Klicks) |
| Reddit | u/buyitscovers | Posteingang, wenn angemeldet; Suche nach `buyitscovers` |
| Hacker News | — | `hn.algolia.com/api/v1/search_by_date?query=buyitscovers` |
| Instagram | @buyitscovers | als Bot gesperrt seit 2026-10-04; einmal die Woche (sonntags) nachsehen, ob das Profil wieder erreichbar ist |

Mail an `mail@buyitscovers.com` (Proton) gehört nicht dazu, solange Julian es nicht will.

## Was zählt

Gemeldet wird, nach Gewicht geordnet:

1. **Ärger:** Beschwerde, Rechte- oder Löschforderung, Sperre oder Warnung einer Plattform, falsche Angabe über die Seite, die sich verbreitet.
2. **Kontakt:** jede Antwort, Erwähnung, jedes Zitat, jede DM oder Nachrichtenanfrage, jeder Kommentar von jemandem außer Julian (@heissjl).
3. **Nennenswerte Follower:** ab 1.000 Followern, oder Verlag, Gestalter, Illustrator, Autor, Buchhandlung, Bibliothek, Medium.
4. **Reichweite:** ein Beitrag mit dem Dreifachen des Medians der letzten zehn eigenen Beiträge oder über 1.000 Aufrufen; Follower +5 oder mehr an einem Tag, oder ein Verlust von drei oder mehr in einer Woche (ein einzelner Entfolger ist Rauschen, geändert 2026-12-14 nach dem ersten Fall: Bluesky 5 → 4); ein Link auf die Seite in einem fremden Beitrag, Thread oder Forum (auch HN, Reddit); auf Pinterest ein Pin, der in der Statistik deutlich vorne liegt.

Nicht gemeldet: „Recent post from“-Hinweise, Likes von Julian, ein einzelner Like oder Follower ohne Gewicht, Werbung.

## Bericht

**Jeden Tag eine Nachricht im Thread** (Julian, 2026-12-21: „ich möchte dass eine kurzzusammenfassung vom täglichen check im hauptchat geschrieben wird“; die Koordination trägt sie in den Projekt-Chat). Ohne Befund ein bis zwei Zeilen: nichts Neues, Follower auf X und Bluesky, auffällige Pinterest-Aktivität in einem Halbsatz. Mit Befund höchstens etwa zehn Zeilen: je Ereignis Plattform, wer (mit Follower-Zahl, wenn sie das Gewicht erklärt), was in einem Satz, Link. Dazu, wo es passt, ein Vorschlag (antworten, ignorieren, beobachten), nie eine gepostete Antwort. Zum Schluss eine Zeile mit Plattformen, die heute nicht gelesen wurden.  Lief der Check nicht (Mac oder Chrome nicht erreichbar), eine Zeile dazu.

## Erster Lauf, 2026-12-13 (gesehen)

- **X-DMs nicht lesbar:** `x.com/i/chat` leitet auf `/i/chat/pin/recovery` (Passcode der verschlüsselten Chats); den PIN gibt nur Julian ein. Bis dahin fehlen DMs im Check.
- **Reddit gesperrt:** Claude in Chrome lehnt `reddit.com` ab („not allowed due to safety restrictions“); Reddit fällt aus, bis es einen anderen Weg gibt.
- **Mastodon nicht angemeldet** in Chrome; `mastodon.social/api/v1/accounts/lookup?acct=buyitscovers` gibt ohne Login Follower und Beitragszahl (0 / 1).
- **Bluesky:** `get_page_text` ist auf `bsky.app` leer; `document.querySelector('main').innerText` liest die Benachrichtigungen. Profile und Beiträge fremder Konten ohne Login über `api.bsky.app/xrpc/app.bsky.actor.getProfile` und `…feed.getAuthorFeed` per `fetch` aus der Bluesky-Seite.
- **HN:** die Algolia-Adresse direkt öffnen und `document.body.innerText` parsen; ein `fetch` aus einer fremden Seite (Mastodon) scheitert an deren CSP.
- **Pinterest:** `/notifications/` leitet auf `de.pinterest.com` und listet Saves, Reaktionen und Kommentare; die Statistik braucht nach dem Laden rund fünf Sekunden, bevor die Zahlen stehen.

## Antwortzettel jeden zweiten Tag (seit 2026-12-24)

Julian, 2026-12-23: „können wir den social media check jeden 2. tag mit dem antwortzettel-run verbinden?“ Der tägliche Check bleibt. Liegt der letzte Zettel (`lastZettel` in `state.json`) zwei Tage oder länger zurück, baut derselbe Lauf danach den Zettel nach dem Skill `antwortzettel`, für beide Plattformen über 48 Stunden. Die Tagesnachricht bekommt eine Zeile dazu: Zahl der Einträge, die zwei stärksten in je einem Halbsatz, der Pfad.

**Seit 2026-12-27 ohne Remote Control** (Julian: „warum geht der antwortzettel nicht mit beidem?“; die Remote-Control-Karte vom 24.12. lief nach 24 h unbeantwortet ab, und jeder Lauf hätte ein „Allow“ gebraucht): alles in Julians Chrome — Bluesky über `api.bsky.app` aus einem bsky.app-Tab, X-Suche eingeloggt, die Seite über buyitscovers.com im selben Chrome (`/api/search` mit 5 s Abstand, als Hintergrundschleife, weil ein `javascript_tool`-Aufruf nach 45 s abbricht; Karten `/book/<id>/opengraph-image` ansehen). Die Datei schreibt der Lauf über den Ordnerzugriff auf `/Users/claude-m1/projects` nach `beautifulbooks/docs/antwortzettel/<datum>.md` (die VM auf dem Mac hat kein Netz, nur Dateien). Kein Commit, kein Push. Erster Zettel so: `2026-12-27.md` (drei Einträge).

Gepostet wird weiter nur auf Julians Wort je Eintrag.
