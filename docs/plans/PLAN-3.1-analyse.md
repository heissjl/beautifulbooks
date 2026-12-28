# Plan 3.1: Kennzahlen und Analyse-Ansicht

Stand: 2026-10-04, **gebaut und deployt** (`599996c`), mit K13 (Fotos und Kosten) und der Regel in CLAUDE.md, die bei jeder Änderung nach den Folgen für die Analyse fragt; (3.1a, 3.1b und die Händlersuchen über `/go/`). Abweichungen vom Plan stehen jeweils dabei. Ort entschieden 2026-10-04 (online, §8). Julian: „mache erst einen plan was für kpis du bauen würdest und wie das analyse-dashboard aussieht". Ersetzt die Skizze in ROADMAP 3.1 und den Abschnitt nach B4 in [PLAN-B](PLAN-B.md). Mock-up mit **Beispieldaten**: [PLAN-3.1-analyse-mockup.html](PLAN-3.1-analyse-mockup.html) (im Browser öffnen; hell und dunkel).

## 1. Grundsatz

**Keine Kennzahl ohne die Entscheidung, die sie auslöst.** Absprungrate, Sitzungsdauer und Seiten je Besuch fehlen deshalb mit Absicht: keine davon ändert, was gebaut wird. Jede Zeile in §3 nennt die Entscheidung und eine Schwelle, ab der sie fällig wird.

**Nichts über den Leser** (E14, N11, F5): keine Kennung, kein Cookie, keine IP, kein User-Agent, kein Referrer im Speicher. Gespeichert werden **Summen je Tag**, keine Ereignisliste. Was nicht gespeichert wird, kann nicht verknüpft werden — darum trägt jedes Ereignis alles, was es braucht, selbst (§4).

## 2. Eine Korrektur vorweg: was der Server zählen kann

Am selben Tag in ROADMAP 3.1 stand, die Hälfte der Fragen brauche keinen Code im Browser. **Das stimmt nicht.** `/api/search`, `/api/works/[id]` und `/api/isbn/[isbn]` antworten mit `s-maxage=86400` (gelesen in den Routen), Vercels CDN beantwortet also jede Wiederholung derselben Anfrage einen Tag lang selbst; ein Zähler in der Route sähe nur die Fehltreffer des Caches — eine beliebte Suche zählte einmal am Tag. Die Buchseite selbst ist ISR (`revalidate = 86400`), dasselbe Problem. **Exakt zählt der Server nur `/go/`** (`no-store`, jede Weiterleitung läuft durch die Funktion). Alles andere kommt aus dem Browser.

Das ist kein Nachteil: ein Signal aus dem Browser braucht JavaScript, Crawler senden es fast nie, und der `/go/`-Zähler dient als Eichung — die Zahl der Buchseiten-Besuche „mit Klick zum Händler" aus dem Browser muss nahe an den Klicks aus `/go/` liegen; der Abstand ist der Verlust der Signale (§7).

## 3. Die Kennzahlen

Wöchentlich gelesen, Zeitraum wählbar (7 / 30 / 90 Tage), Vergleich mit dem Zeitraum davor.

| # | Kennzahl | Definition | Quelle | Entscheidung, die sie auslöst |
|---|---|---|---|---|
| **K1** | **Klickrate der Buchseite** (die Leitzahl) | Buchseiten-Besuche mit ≥ 1 Klick zum Händler ÷ Buchseiten-Besuche — seit 3.1i (2026-10-18) nur aus Signalen, die ein Mensch sein können (§4, „Wächter“) | Signal `book` | Trägt der Shop-Modus? Unter 2 % nach vier Wochen mit ≥ 500 Besuchen: Händlerliste und Verdikt ansehen, bevor Partnerprogramme beworben werden. Ist die Zahl, die eine Bewerbung bei Awin oder Amazon glaubwürdig macht |
| K2 | Buchseiten-Besuche | Anzahl Signale `book`, die der Wächter durchließ (3.1i) | Signal `book` | Nenner von K1; Herkunft (K9) |
| K3 | Klicks zum Händler je Händler × Markt × Linkart (Produkt, Suche nach ISBN, Titelsuche) | Zähler in `/go/` — nach dem Umbau in §4 auch für Titelsuchen; seit 3.1i nur eine Navigation, die ein Leser auslöst, aus einem zeitgemäßen Browser | Server, exakt | Reihenfolge der Händler (1.2, 3.3); welches Programm zuerst (4.1–4.3). Ein Händler unter 2 % Anteil nach 90 Tagen wandert hinter die Klappe |
| K4 | Weg zum Kauf | Besuch → Wand geladen (≥ 1 Seite) → Cover gewählt → Klick zum Händler, je als Anteil | Signal `book` | Wo der Weg bricht: vor „Cover gewählt" ist es die Wand (6.3 Laden, Faltung), danach die Händlerliste |
| K5 | Suche ohne Ergebnis | Anteil Suchen mit 0 Treffern, **getrennt** von Suchen, deren Quelle ausfiel | Signal `search` | Leer → Kuratierung, Tippfehler (6.5); ausgefallen → Open Library (1.4, N12). Ausgefallen über 3 % an einem Tag ist ein Betriebsfehler |
| K6 | Klickposition in der Suche | Verteilung 1 / 2 / 3 / 4–10 / mehr / kein Klick | Signal `search` | Ranking (alte §9.3 Schritt 10): Liegt Position 1 unter 50 %, stimmt die Reihenfolge nicht |
| K7 | Cover gesehen vor dem Verlassen | Verteilung der im Bild gewesenen Kacheln je Besuch, in Klassen; dazu Anteil „nur Seite 0" | Signal `book` | Paging und Faltung (6.3, 6.4): Verlässt die Mehrheit nach unter 13 Covern, ist die erste Reihe die ganze Seite — dann zählt die erste Reihe (Startseite, 6.17), nicht die Vollständigkeit |
| K8 | Verdikt und Kauf | je Verdikt (`same`, `differs`, `unknown`, `unavailable`): Auswahlen und Klickrate danach | Signal `book` | Wird das Verdikt gelesen? Liegt die Klickrate nach `differs` nicht unter der nach `same`, wirkt der Satz nicht — Wortlaut (`lib/verdicts.ts`) überdenken |
| K9 | Herkunft der Buchseiten-Besuche | Startseite / Suche / Sammlung / Shelf-Portrait (seit 5.18b, 2026-10-05) / andere Buchseite / Suchmaschine / sozial / andere / direkt | Signal `book`, im Browser zur Klasse verdichtet | Welche Gattung trägt (5.7); ob 2.5 wirkt |
| K10 | Werke | Top 20 nach Besuchen, mit K1 je Werk; dazu Suchbegriffe ohne Ergebnis (§6) | Signale `book`, `search` | Liste für die Kuratierung (5.1, 6.18) |
| K11 | Betrieb | Google-Tagesstopps (`dailyLimitExceeded`), Ausfälle Open Library je Tag | Server, exakt (zählt Ereignisse, nicht Anfragen) | 0.3, 0.7, 4.5. **Den Google-Verbrauch selbst kann der Code nicht zählen** (Datencache, CLAUDE.md) — er steht in der Cloud-Konsole (0.13); die Ansicht verlinkt dorthin, statt eine falsche Zahl zu zeigen |
| K12 | Gemeinschaft | Stimmen im Spiel, neue Sammlungen, Vorschläge je Tag | Bestand in Redis | 5.8b, das Tor aus 5.13a (30 Sammlungen mit ≥ 6 Covern in vier Wochen) |
| K13 | Regalfoto → Sammlung: Verbrauch und Kosten (2026-10-04, Julian: „füge noch eine kpi hinzu die den verbrauch von der photo-analyse beim collection erstellen trackt. und auch die kosten“) | Fotos gelesen / gescheitert / am Tageslimit abgewiesen / bei stummem Speicher abgewiesen (`store`, 2.18h) / bei ausgelasteter Instanz abgewiesen (`busy`, 2.18h), Bücher erkannt und gefunden, Tokens je Modell, Kosten in USD zu Listenpreisen (`lib/insights/prices.ts`), je Tag und je Foto, Hochrechnung aufs Tageslimit | Server, exakt: die Foto-Route zählt nach der Antwort des Modells (`countPhoto`) | Ob das Tageslimit (`PHOTOS_PER_DAY`, 300) und der Modellwechsel (Sonnet → Opus nur bei Fehler) tragen; Schwelle als Vorschlag, von Julian zu bestätigen: steigen die Kosten je Foto über 5 ct oder je Tag über 5 USD, das Limit senken oder das Modell wechseln. Julians eigene Fotos zählen mit, sie kosten dasselbe |
| K14 | Rechenzeit der Funktionen (2026-10-05, ROADMAP 2.18l; Julian: „nimm das in das analyse-tool auf“) | CPU-Zeit je Route × Abrufer-Klasse und je Tag, Läufe, ms je Lauf | Server, selbst gemessen (`lib/insights/cpu.ts`): Prozess-CPU, gleichmäßig auf laufende Anfragen verteilt; ohne den Proxy | Welche Route und welcher Crawler die Rechenzeit verbraucht: ab der Hälfte der Summe bei einer Klasse handeln (robots, Cache, Route umbauen; 2.18n). Seit 2026-10-07 hat das Shelf-Portrait drei eigene Klassen (2.18r): `portrait-picture` (Story, Post, Link-Karte), `portrait` (seine API), `page-portrait` (Editor und geteilte Bretter); vorher lief es unter „Sonstiges“ |
| K15 | Kosten im Zeitraum (2026-10-05, ROADMAP 2.18m; Julian: „nimm außerdem einen kostentracker in das analysetool auf. vercel, anthropic-kosten etc“) | Feste Kosten anteilig, Vercel-Nutzung zum Listenpreis abzüglich Guthaben, Anthropic; USD und EUR getrennt | Tabelle `FIXED_COSTS`, K14 und K13 (`lib/insights/costs.ts`); keine Rechnung | Über 30 USD Nutzung im Monat die größte Zeile ansehen; ein neu gebuchter Tarif kommt als Zeile in die Tabelle. Seit 2026-10-06 steht das Max-Abo (100 USD/Monat seit 2026-09-04) unter den festen Kosten; daneben die Usage Credits mit 8,03 USD im Monat (Kontostand vom 2026-10-06, als Monatsbetrag angenommen). |
| K16 | Kanäle (2026-10-04; gebaut als K14, umbenannt beim Zusammenführen am 2026-10-05, weil K14 und K15 inzwischen Rechenzeit und Kosten sind, ROADMAP 5.6a, [PLAN-5.5-5.6-kanaele.md](PLAN-5.5-5.6-kanaele.md) §3) | Einstiege je Kanal, davon mit geöffnetem Buch, Buchbesuche und davon mit Klick zum Händler; Einstiege von außen je Tag; Besuche je Einstiegsseite — seit 3.1i nur aus Signalen, die der Wächter durchließ; Bot-Tage grau | Browser, Klasse: Plattform aus dem Referrer oder `?via=`, einmal je Tab im Speicher; Signal `landing` für Seiten ohne eigenes Signal | Welcher Kanal weiterläuft und welcher eingestellt wird; Schwellen je Kanal in PLAN-5.5-5.6 §5, von Julian zu bestätigen. Buchbesuche vor 5.6a tragen keinen Kanal und werden als solche ausgewiesen |
| K17 | Shelf-Portraits gemacht (2026-10-10, ROADMAP 5.18b; Julian: „kannst du rausfinden ob mittlerweile shelfportraits von anderen personen außer mir erstellt wurden?“, dann „ja, bau beides“) | Je Tag, wie viele Boards zum ersten Mal einen Kurzlink bekamen — `portrait-made` ohne, `portrait-mine` mit Julians Admin-Cookie; dasselbe Board zweimal geteilt zählt einmal. Dazu die Liste aller Kurzlinks aus dem Speicher (Datum, Name auf dem Bild, neun kleine Cover), auch vor dem Zähler gemachte | `app/api/inspiration/link` → Ops-Hash; `list` in `lib/inspiration/store.ts` (SCAN, nur für Julian); `/admin/insights`, `/api/inspiration/links` | Machen andere Leute Boards? Wenn ja: das Shelf-Portrait weiter ausbauen und verbreiten; wenn nach Wochen nein: nicht weiter hineinstecken. Kein Satz in der Datenschutzerklärung — Julian, 2026-10-10: „wir brauchen den satz nicht, die funktion bleibt“ |
| K18 | Bot-Tage (2026-10-18, ROADMAP 3.1i; seit 2.18t, 2026-11-08, aus der Anzeige herausgerechnet) | Je Tag und Route, ob ein Scraper die Zahl gefüllt hat: mindestens 50 abgewiesen (`BOT_DAY_MIN_REJECTED`) und mehr als gezählt, oder in `KNOWN_BOT_DAYS` (16.–20.10., 4. und 30.11., und Tage im Dezember, aus `vercel metrics`); für die Klicks seit 2026-12-03 außerdem: mindestens 100 gezählte Klicks (`BOT_DAY_MIN_CLICKS`) und mehr als 10 je Buchbesuch (`CLICKS_PER_VISIT_BOT`, `clicksOutrunVisits`) — fängt einen Scraper, der den Wächter besteht; für die Signale seit 2026-12-03: mindestens 300 am Tag und mehr als das Fünfzehnfache des Median-Tags im Zeitraum (`SIGNAL_SPIKE_MIN`, `SIGNAL_SPIKE_FACTOR`, `signalsSpike`). Gespeichert wird weiter je Tag, Route und Grund (`go`/`seen` × `old-browser`, `headless`, `not-a-click`, `not-own-page`, seit 2026-12-28 `self-named` und `not-our-link`; die zwei neuen machen keinen Bot-Tag, weil sie jede Anfrage einzeln sicher erkennen); die Seite zeigt die Abweisungszahlen nicht mehr, nur die Tage | Server, exakt: Hash `guard`; `summarizeGuard`, `withoutDays` | Bot-Tage fehlen in K1–K3 und K16 je Zählung (Klicks oder Signale), im Zeitraum und im Vergleichszeitraum; der Speicher bleibt unberührt, die Morgenmail zählt sie noch mit. Steigt das Abgewiesene auf einer Route über das Gezählte, obwohl kein Scraper läuft, stimmt die Regel nicht (zuerst `Sec-Fetch-User` bei Safari prüfen) |

**Nicht hier, mit Grund:** Aufrufe, Länder, Geräte, Referrer im Einzelnen — das zeigt Vercel Web Analytics schon (2.1), nachbauen wäre doppelt. Suchanfragen *bei Google* und Positionen dort — Search Console (2.5). **Umsatz** — nur die Partner-Dashboards kennen ihn; mit dem Shop-Modus kommt eine Spalte „Provision je 100 Klicks" je Händler dazu, monatlich von Hand übertragen (3.3), nicht im Repository.

## 4. Die Signale

Zwei Signale aus dem Browser, je **eines pro Seitenbesuch**, gesendet beim Verlassen (`visibilitychange` → `hidden`, einmal je Besuch, `navigator.sendBeacon`), plus der Zähler in `/go/`. Ein Signal fasst den Besuch zusammen; deshalb lassen sich K4, K7 und K8 ohne Kennung berechnen.

**Der Wächter (3.1i, 2026-10-18, `lib/insights/human.ts`).** Bevor ein Signal oder ein Klick gezählt wird, prüft der Server zwei oder drei Header der Anfrage und behält keinen: `/go/` zählt nur `Sec-Fetch-Mode: navigate` mit `Sec-Fetch-User: ?1` (ein Klick setzt beides, ein `fetch`, ein `curl`, ein Headless-Treiber nicht), `/api/seen` nur `Sec-Fetch-Site: same-origin`; beide nur mit einem User-Agent, dessen Browser-Hauptversion aus diesem oder dem letzten Jahr stammt — die Schwelle aus dem Datum berechnet (Anker Chrome 120 / Firefox 121 im Dezember 2023, zwölf je Jahr), Safari ein Jahr mehr, Unbekanntes passiert —, nie `HeadlessChrome` oder `Lightpanda`. Abgewiesenes wird als Tageszahl je Route und Grund gezählt (K18), die Antwort ist dieselbe. Anlass: der Scraper vom 16.–18.10. ([Historie](../history.md#2026-10-17--reichweite-zweiter-anlauf-die-zahlen-nach-zwölf-tagen-posten-und-ein-scraper-in-der-eigenen-analyse-roadmap-56c-31i)).

**`book`** — `components/BookDetail.tsx`, ein Besuch der Buchseite:

| Feld | Werte |
|---|---|
| `work` | Open-Library-Werk-ID (öffentlich, keine Person) |
| `from` | `home`, `search`, `collection`, `book`, `engine`, `social`, `other`, `direct` — im Browser aus `document.referrer` bestimmt; der Referrer selbst verlässt den Browser nicht |
| `market` | `us`, `uk`, `de` |
| `pages` | geladene Seiten der Wand: 1, 2, 3, 4+ |
| `seen` | Kacheln, die zu ≥ 50 % im Bild waren (IntersectionObserver): `0–12`, `13–40`, `41–100`, `101–250`, `250+` |
| `picked` | ein Cover gewählt: ja/nein |
| `verdict` | das letzte gezeigte Verdikt oder keins |
| `bought` | ≥ 1 Klick zum Händler: ja/nein |

**`search`** — die Startseite mit `?q=` oder `?author=`:

| Feld | Werte |
|---|---|
| `outcome` | `results`, `empty`, `failed` |
| `count` | `1`, `2–5`, `6–20`, `20+` |
| `clicked` | Position der angeklickten Karte: `1`, `2`, `3`, `4–10`, `11+`, `none` |
| `mode` | `title`, `author`, `isbn` |
| `q` | **nur bei `empty`**: die normalisierte Anfrage (Kleinbuchstaben, ≤ 80 Zeichen) |

**`/go/`** — der vorhandene `recordClick` zählt zusätzlich `provider|market|kind` in Redis; die Logzeile `bb.click` bleibt.

**Was als „Klick zum Händler" zählt, und wie** (Julian, 2026-10-04: „wie zählen wir den kaufklick"). Das Wort im Mock-up war falsch: **gezählt wird ein Klick auf einen Händler-Link, kein Kauf.** Ob gekauft wurde, weiß nur der Händler; im Shop-Modus steht es im Partner-Dashboard (3.3). Die Ansicht heißt die Stufe deshalb „Klick zum Händler".

Heute laufen **nur die Links, die aus einer ISBN gebaut sind,** über `/go/` (`ShopLink` in `components/BookDetail.tsx`, `counted`). Gelesen am 2026-10-04, **ungezählt** sind:
- die **Titelsuchen** bei Händlern (`searchLinksFor`, `-title`-Provider) — gerade für Drucke ohne ISBN, also die alten Ausgaben, und im Shop-Modus tragen sie die Partnerkennung mit (`searchUrl(query, affiliate)`): Klicks, die Geld bringen können, ohne gezählt zu werden;
- „Or read it in another edition" (`plan.anyEdition`);
- „Find this exact cover" (AbeBooks, eBay, Lens, TinEye, WorldCat), die lokalen Buchhandlungen (5.12) und Google-Vorschau.

Daraus zwei Wege, je nach Art des Links (Aufwand zusammen etwa zwei Stunden, ohne Entscheidung Julians; Vorschlag 2026-10-04: AbeBooks und eBay unter „Find this exact cover“ sind Händler und laufen wie Weg 1 über `/go/`, Lens, TinEye und WorldCat nicht):
1. **Händler-Links ohne ISBN durch `/go/` schicken** (Server, exakt): `/go/<provider>/title?q=<Titel Autor>&market=<m>`. Die Route baut das Ziel mit `searchUrl` aus der Tabelle — Host und Pfad kommen aus `lib/buylinks.ts`, aus der Anfrage nur der Suchtext, der als Parameter kodiert wird; damit bleibt es **keine offene Weiterleitung** (CLAUDE.md). Gezählt als `kind=title`. Ein Test: ein Suchtext mit `//`, `@` oder einer URL landet als Suchtext beim Händler, nie als Ziel.
2. **Alles, was kein Händler ist** (Find this cover, lokale Läden, Vorschau), zählt nur das Signal `book` im Browser, als eigenes Feld `found` (ja/nein), nicht als Klick zum Händler.

**Wie der Browser den Klick merkt:** ein Listener auf der Buchseite für `click` und `auxclick` (Mittelklick, „in neuem Tab öffnen" über Tastatur) auf Links, deren `href` mit `/go/` beginnt, setzt `bought=1` im Besuch; gesendet wird beim Verlassen wie alles andere. Ein Rechtsklick → „Link kopieren" zählt nicht, ein Doppelklick einmal im Signal, zweimal in `/go/` (zwei Weiterleitungen).

**Warum beide Zahlen, Server und Browser:** `/go/` zählt Klicks exakt, kennt aber den Besuch nicht (keine Kennung) — er sagt „287 Klicks", nicht „in wie vielen Besuchen". Das Signal kennt den Besuch, verliert aber Meldungen. Die Klickrate (K1) kommt aus dem Signal; der Abgleich beider ist die Erfassungsquote. Crawler fallen bei `/go/` fast ganz heraus (`robots.txt` sperrt `/go/`, `target=_blank`-Links werden nicht vorgeladen).

**Im Shop-Modus** kommt eine Herkunftsangabe *an den Händler* dazu, wo das Programm sie erlaubt (Awin `clickref`, Impact `subId`, Amazon eigene Tracking-IDs je Seitentyp): nur der **Seitentyp** (`book`, `collection`, `decades`), nie etwas über den Leser. Dann zeigt das Dashboard des Partners, welche Seitenart Käufe bringt, und 3.3 kann Klicks und Käufe je Händler und Seitentyp nebeneinanderlegen.

**Der Empfänger** `POST /api/seen` (bewusst kein Name wie `track`, `event`, `analytics`, den Werbeblocker-Listen sperren): nimmt nur JSON bis 1 KB, prüft jedes Feld gegen die feste Liste oben und verwirft alles andere stumm (204), Rate-Limit-Bucket `seen` (60/min je IP, wie die übrigen pro Instanz), antwortet immer 204 — auch wenn der Speicher schweigt, denn ein Leser darf nie merken, dass gezählt wird oder nicht. Nur in Production (`VERCEL_ENV`), nie unter `next dev` und nie in Previews; dort ein `DEBUG`-Log.

**Julians eigene Besuche** zählen nicht, solange sein Admin-Cookie `bb_admin` gilt: `/api/seen` und `/go/` prüfen es auf dem Server. *Gebaut anders als geplant (2026-10-04):* der Plan wollte einen Schalter `bb.self` in `localStorage` — aber dafür hätte die Seite auf **jedem** Gerät `localStorage` auslesen müssen, und genau das ist der Zugriff, den § 25 TDDDG meint. Das Cookie gibt es ohnehin nur auf Julians Geräten.

**Geschrieben wird gebündelt (2.18d, 2026-10-17):** `/api/seen` und `/go/` zählen nicht mehr je Ereignis, sondern in einen Puffer je Funktionsinstanz (`lib/insights/buffer.ts`, `queueSignal` und `queueClick` in `lib/insights/store.ts`); die erste Anfrage nach zehn Sekunden schreibt die Summen als **einen** `EVAL` je Tages-Hash (`HINCRBY` aller Felder und `EXPIRE` in einem Befehl, `hIncrByMany`), nachdem ihre Antwort fort ist (`flushInsights` in `after()`). Vorher kostete ein Signal vier Befehle und ein Klick zwei — bei zehn Seitenaufrufen je Sekunde vierzig Befehle allein für die Analyse, gemessen 2.18b. Die Summen bleiben dieselben: `lib/__tests__/insights-buffer.test.ts` rechnet beide Wege gegeneinander. Was eine Instanz in ihren letzten zehn Sekunden zählte, geht mit ihr verloren, und die Ansicht sagt das; ein Schreibfehler legt die Summen zurück in den Puffer, nichts wird doppelt gezählt. `INSIGHTS=off` stellt jede Zählung ab (auch Ereignisse, Fotos und CPU), die Ansicht zeigt den Schalter unter „Betrieb".

## 5. Speicher

Die Redis des Spiels (F7.3), über `commandsFromEnv` aus `lib/hotornot/store.ts`; ein neues Modul `lib/insights/` mit reinem Teil (Prüfen der Felder, Schlüssel bauen; getestet) und Serverteil (Schreiben).

- Je Tag (UTC) ein Hash je Signal: `ins:<yyyy-mm-dd>:book`, Feld = die Kombination der Klassen (`from=search|pages=2|seen=13-40|picked=1|verdict=same|bought=0|market=de`), Wert = Anzahl, `HINCRBY`. Die Kombinationen sind endlich (einige Hundert), der Hash bleibt klein. Werk-IDs in einem eigenen Hash `ins:<tag>:works` (`<id>|bought`).
- `ins:<tag>:clicks` (`provider|market|kind`), `ins:<tag>:search`, `ins:<tag>:empty` (Anfrage → Anzahl), `ins:<tag>:ops` (`google-stop`, `ol-failed`).
- Aufbewahrung: `EXPIRE` 400 Tage auf jedem Tageshash, **90 Tage** auf `empty`.
- Je Signal ein Pipeline-Aufruf mit 2–3 Befehlen. Bei 1.000 Besuchen am Tag rund 3.000 Befehle und unter 1 MB im Jahr — vor dem Bau am Konto der Redis ablesen, welches Kontingent gilt (die Verbindung ist eine direkte `redis://`-Adresse, `STORAGE_REDIS_URL`).
- Ausgelesen wird nur über `GET /api/insights?from=&to=` hinter dem Admin-Cookie `bb_admin` (die Seite) bzw. dem Admin-Passwort als Bearer (das Cockpit), `no-store`; summiert die Tage auf dem Server und liefert fertige Kennzahlen.

## 6. Datenschutz

Was den Browser verlässt, steht vollständig in §4; nichts davon bezieht sich auf eine Person, und gespeichert wird nur die Summe. Die IP sieht die Funktion wie bei jeder Anfrage, sie wird weder gespeichert noch geloggt. Satz für die Datenschutzerklärung (Entwurf, Julian prüft):

> When you leave a book page or a search, your browser sends one anonymous summary — for example which book, how many covers came into view, whether a shop link was used — and the site adds it to daily totals. No identifier, cookie, IP address or referrer is stored, so a summary cannot be linked to you or to another visit. Searches that found nothing are kept as text for 90 days to improve the catalogue.

**Kein Einwilligungsbanner, nach Claudes Einschätzung (2026-10-04, keine Rechtsberatung):** § 25 TDDDG verlangt eine Einwilligung, wenn auf dem Gerät des Lesers Informationen *gespeichert* oder dort gespeicherte *ausgelesen* werden. Das Signal speichert nichts auf dem Gerät (kein Cookie, kein localStorage) und liest nur, was die Seite ohnehin im Speicher hat (welche Kacheln im Bild waren, ob geklickt wurde); `document.referrer` wird im Browser zur Klasse verdichtet. Wer es strenger liest, könnte das Auslesen des Referrers als Zugriff werten; dann fiele die Herkunft (K9) weg, der Rest bliebe. Gegen [docs/recht-hobbyseite.md](../recht-hobbyseite.md) §4 gehalten (2026-10-04): dieselbe Begründung trägt dort Vercel Web Analytics, das den Referrer ebenfalls im Browser liest; das Signal steht dort jetzt als eigene Zeile.

**Der Satz auf Deutsch** (für `lib/i18n/de.ts`, Entwurf): „Wenn du eine Buchseite oder eine Suche verlässt, schickt dein Browser eine anonyme Zusammenfassung — etwa welches Buch, wie viele Cover zu sehen waren, ob ein Shop-Link benutzt wurde —, und die Seite zählt sie zu Tagessummen. Eine Kennung, ein Cookie, die IP-Adresse oder der Referrer werden nicht gespeichert; eine Zusammenfassung lässt sich also weder dir noch einem anderen Besuch zuordnen. Suchen ohne Ergebnis werden 90 Tage als Text aufbewahrt, um den Katalog zu verbessern."

**Seit 5.6a (gebaut 2026-10-04, Satz wartet auf Julians Freigabe):** die Herkunft ist feiner (Plattform statt „sozial“), ein Kanal je Tab kommt dazu, und Startseite, Suche und Sammlungen senden ein drittes Signal ohne ID. Am Grundsatz ändert das nichts: weiterhin eine Klasse aus einer festen Liste, nie die Adresse. Der neue Satz steht in `app/privacy/page.tsx` und `lib/i18n/de.ts` (Wortlaut in [PLAN-5.5-5.6-kanaele.md](PLAN-5.5-5.6-kanaele.md) §3).

**Seit 2026-10-06 (Satz freigegeben am selben Tag, Julian: „ja, freigegeben“):** ein geteiltes Shelf-Portrait (`/shelfportrait/<id>`, `/shelfportrait/board`) sendet beim Verlassen dasselbe `landing`-Signal wie Startseite und Sammlungen — Kanal des Tabs, ob es die erste Seite war, ob ein Buch geöffnet wurde; der Editor nicht (er schreibt seine Adresse bei jedem Buch neu). Dazu tragen die Teilen-Knöpfe des Shelf-Portraits `?via=x|threads|bluesky|whatsapp|telegram`. Der Satz der Erklärung nennt die Seite: „When you leave a book page, a search, the home page, a collection or a shared Shelf-Portrait, your browser sends one anonymous summary …“ / „Wenn du eine Buchseite, eine Suche, die Startseite, eine Sammlung oder ein geteiltes Shelf-Portrait verlässt, …“.

**Die Suchbegriffe ohne Ergebnis sind die einzige freie Eingabe**, die gespeichert wird; ein Leser könnte einen Namen eintippen. Deshalb nur bei `empty`, nur 90 Tage, und die Ansicht zeigt einen Begriff erst ab **zwei** gleichen Anfragen. Julian entscheidet, ob das bleibt (§9).

## 7. Grenzen, ehrlich

- **Verlust der Signale:** `sendBeacon` beim Verlassen geht auf Telefonen öfter verloren (Tab im Hintergrund getötet). Gemessen wird der Verlust, nicht geschätzt: `bought=1` aus den Signalen gegen die Klicks aus `/go/`. Die Ansicht zeigt den Abstand als „Signale erfasst: ~x %".
- **Werbeblocker** blockieren eine Anfrage an die eigene Domain mit neutralem Pfad selten; nicht null.
- **Bots** führen selten JavaScript aus — bis einer mit echtem Browser kam (16.–18.10., rund 1.000–1.800 Beacons am Tag). Seit 3.1i zählt der Wächter nur, was ein Mensch sein kann, und die Ansicht markiert Bot-Tage statt sie zu verbergen; das Rate-Limit begrenzt den Rest. Seit 2026-12-28 (2.18t) sendet eine Seite, die niemand berührt hat, gar kein Signal.
- **Kleine Zahlen** sind keine Befunde: unter 100 Besuchen im Zeitraum zeigt die Ansicht Anteile grau und mit „zu wenig Daten" (N12 sinngemäß: ein Rauschen ist kein Ergebnis).

## 8. Die Ansicht

**Wo: online, unter `/admin/insights`** (Julian, 2026-10-04: „ich glaub ich will es schon auch online" — die Empfehlung „nur im Cockpit" ist damit verworfen; Grund war das Telefon). Dafür ist fast alles schon da:
- **Anmeldung: der vorhandene Admin-Zugang.** `/curate` setzt nach dem Admin-Passwort (`SUGGEST_ADMIN_PASSWORD`) das Cookie `bb_admin`, sieben Tage gültig, HMAC über das Ablaufdatum, ohne Angabe über die Person (`lib/suggest/auth.ts`, `adminSignedIn()` in `session.ts`); `/create/review` (5.13d) und das Veröffentlichen aus `/curate` (5.10g) prüfen es schon. Die Analyse prüft dasselbe — **kein neues Passwort, kein `INSIGHTS_TOKEN`, keine neue Anmeldeseite.** Ohne gültiges Cookie antwortet die Seite **404**, nicht 401, damit sie sich nicht ankündigt; `noindex`, `force-dynamic`, `Cache-Control: no-store`, nicht in der Sitemap, `/admin/` in `robots.txt` gesperrt.
- **Eine Kopplung, die vorher zu lösen ist:** `adminSessionValid` verlangt heute zusätzlich `SUGGEST_PASSWORD` (das Passwort der Freunde) — ohne `/suggest` gäbe es also keine Analyse. Claude trennt das: eine Funktion `adminEnabled()` hängt nur an `SUGGEST_ADMIN_PASSWORD`; `/suggest` und `/curate` behalten ihre eigene Bedingung. Ein Test hält beides fest.
- **Daten:** die Seite ist eine Server-Komponente und liest Redis direkt (ein Pipeline-Aufruf mit `HGETALL` je Tag und Hash, bei 90 Tagen rund 500 Befehle je Aufruf; Ergebnis 5 Minuten im Speicher der Funktion). Der JSON-Endpunkt `/api/insights` bleibt für das Cockpit, mit dem Admin-Passwort als Bearer, wie das Cockpit die Produktion schon heute fragt.
- **Das Telefon** ist der Grund für online: die Ansicht folgt N14 (390 × 844 und 1280 × 800); das Mock-up ist bei beiden Breiten angesehen, ohne seitliches Scrollen.
- **Eigene Besuche:** zählen nicht, solange das Admin-Cookie gilt (sieben Tage nach der Anmeldung auf `/curate`); auf einem Gerät ohne Anmeldung zählt Julian wie ein Leser.
- **Was das Risiko ist:** die Analyse zeigt nur Summen und Suchbegriffe ohne Ergebnis, nichts über Leser; ein erratenes Admin-Passwort öffnete aber auch `/curate` und die Moderation — das gilt schon heute, die Analyse vergrößert es nicht. Das Passwort lang wählen; die Anmeldung läuft durch das Rate-Limit der Login-Route.

**Aufbau** (Mock-up: [PLAN-3.1-analyse-mockup.html](PLAN-3.1-analyse-mockup.html)), von oben nach unten in der Reihenfolge, in der eine Woche gelesen wird:

1. **Filterzeile**: Zeitraum (7 / 30 / 90 Tage), Markt (alle / US / UK / DE). Gilt für alles darunter.
2. **Leitzahl K1** groß, mit Veränderung zum Vorzeitraum; daneben vier Kacheln: Buchseiten-Besuche, Klicks zum Händler, Suchen, Suche ohne Ergebnis — je mit Verlauf als kleine Linie.
3. **Verlauf je Tag**: Besuche und Klicks zum Händler als zwei Diagramme übereinander mit gemeinsamer Zeitachse (keine zweite y-Achse).
4. **Weg zum Kauf** (K4): vier Balken, Anteil je Stufe, der größte Abfall benannt.
5. **Händler** (K3): Tabelle mit Balken je Zeile — Händler, Markt, Klicks, Anteil, Produkt- vs. Suchlink; später „Provision je 100 Klicks".
6. **Suche** (K5, K6): Klickposition als Balken; leer und ausgefallen getrennt; Liste der Begriffe ohne Ergebnis.
7. **Wand und Verdikt** (K7, K8): Cover gesehen als Verteilung; Tabelle Verdikt → Auswahlen → Klickrate.
8. **Werke und Herkunft** (K9, K10).
9. **Betrieb und Gemeinschaft** (K11, K12): Statuszeilen mit Symbol und Wort, Link zur Cloud-Konsole für den Google-Verbrauch.

Unter jedem Abschnitt eine Zeile „gezählt wird …", damit niemand eine Zahl für mehr hält, als sie ist.

## 9. Was Julian entscheidet

1. ~~**Ort**~~ — entschieden 2026-10-04: online unter `/admin/insights`, hinter dem vorhandenen Admin-Zugang; das Cockpit liest denselben Endpunkt.
2. ~~**Suchbegriffe ohne Ergebnis**~~ — entschieden 2026-10-04 (Julian: „ok“ auf die Empfehlung): **als Text speichern**, nur bei null Treffern, 90 Tage, gezeigt ab zwei gleichen Anfragen.
3. ~~**Der Satz**~~ — entschieden 2026-10-04 (Julian: „ok i guess“): der Entwurf aus §6, englisch und deutsch, so wie er steht. **Kein Einwilligungsbanner** (Julian: „erstmal keins“) — die Einschätzung zu § 25 TDDDG in §6 gilt, bis jemand fragt; dann fällt als Erstes die Herkunft (K9) weg.
4. ~~Ein `INSIGHTS_TOKEN`~~ — entfällt, der Admin-Zugang genügt. Zu prüfen ist nur, dass `SUGGEST_ADMIN_PASSWORD` in Production gesetzt und lang ist.

## 10. Bau, Reihenfolge, Aufwand

| Schritt | Was | Aufwand | Wann |
|---|---|---|---|
| 3.1a | `/go/`-Zähler in Redis, `lib/insights/` (rein + Server, Tests), `adminEnabled()` von `/suggest` getrennt, `/admin/insights` und `/api/insights`, K3 und K11 in der Ansicht | ¾ Tag | **sofort** — jeder Tag ohne ihn ist ein Tag ohne Klickzahlen; vor jeder Partnerbewerbung |
| 3.1b | `/api/seen`, die Signale `book` und `search`, K1, K2, K4–K10, Eichung gegen `/go/`, Datenschutzsatz | 1 Tag | nach Julians Entscheidungen §9; sinnvoll, sobald 2.5 Besucher bringt |
| 3.1c | Spalte Provision je 100 Klicks (von Hand), K12 aus den vorhandenen Beständen | 2 h | mit dem Shop-Modus |

Prüfen: Tests für Feldprüfung, Schlüssel und Summen (keine Netzaufrufe, Redis gemockt); unter `next dev` mit `DEBUG` die Signale sehen; nach dem Deploy **einmal** einen Besuch ohne Admin-Cookie (privates Fenster) mit einem `/go/`-Klick machen und in der Ansicht wiederfinden — nicht pollen.
