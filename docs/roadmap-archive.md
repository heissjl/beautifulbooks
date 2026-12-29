# Roadmap-Archiv — erledigte Punkte in voller Länge

Stand: 2026-09-10. Beim Aufräumen der Roadmap an diesem Tag wurden die **erledigten** Punkte dort auf je ein paar Zeilen gekürzt (Ergebnis, Datum, Verweis) und ihr vollständiger Text **wortgleich** hierher verschoben — samt Vorgeschichte, Kandidaten, Zwischenständen und Nachträgen, so wie sie am Tag des Abhakens standen. Nichts ist gestrichen; wer wissen will, *warum* etwas so gebaut wurde, liest hier oder in der [Historie](history.md), die die Messungen chronologisch führt.

Die Nummern sind die der [Roadmap](../ROADMAP.md). Ein Punkt, der nach dem 2026-09-10 abgehakt wird, wandert beim Abhaken hierher: die Roadmap behält die Kurzfassung, dieses Archiv bekommt den Langtext unter seiner Nummer.

---

## Phase 0 — Entscheidungen

### 0.1

**0.1 Verfügbarkeits-Button** (SPEC F2.10, E12). Vor dem ersten Deployment entscheiden, denn auf `localhost` schadet er niemandem, öffentlich schon: vier von sechs Händlern verbieten den abgefragten Pfad in ihrer robots.txt, Amazons Partnerbedingungen untersagen automatisierte Zugriffe, und er sagt nur für etwa zwei von sechs Händlern überhaupt etwas. **Stand 2026-09-28:** weiter offen — vier der sechs Shops sperren den geprüften Pfad per robots.txt, Amazons Associates-Bedingungen verbieten automatisierten Zugriff; nicht in Produktion, bis Julian entscheidet.

### 0.12

**0.12 Vercel Pro oder ein anderer Hoster, wegen des Auftragsverarbeitungsvertrags.** (Aus der Recherche vom 2026-09-08, [docs/recht-hobbyseite.md](docs/recht-hobbyseite.md) §5.) Vercels DPA gilt nur für Pro und Enterprise; auf Hobby fehlt der Vertrag nach Art. 28 DSGVO, die DPF-Zertifizierung deckt nur den Transfer. **Julian hat am 2026-09-08 entschieden, das Restrisiko für den Hobby-MVP zu tragen.** Neu zu entscheiden, sobald eines eintritt: die Shop-Variante geht in Production (Pro ist dann ohnehin wegen der kommerziellen Nutzung fällig, 0.6), die Seite nimmt irgendetwas vom Leser entgegen (Formular, Konto, Kommentar), oder eine Aufsichtsbehörde oder ein Leser fragt nach. Wege mit Preis: Pro 20 USD/Monat (DPA gilt automatisch), Cloudflare Pages (DPA für Self-Serve, kostenlos, kommerziell erlaubt, Umbau auf OpenNext ein bis zwei Tage), Hetzner mit Coolify (deutscher Hoster, AV-Vertrag im Kundenkonto, eigener Betrieb). Bis dahin nennt die Datenschutzerklärung Vercel als Hoster mit DPF.

### 4.12

**4.12 Die About-Seite in der ersten Person — Bedingung für den Shop-Modus.** (Julian, 2026-10-02, zur Durchsicht [docs/gestaltung-ki-anmutung.md](docs/gestaltung-ki-anmutung.md): „nimm das in die roadmap als bedingung für shop modus".) Die Seite spricht heute wie ein Modell, das sich rechtfertigt — Verneinungsketten, „X, nicht Y", Messprotokolle — und nennt keine Person. Wer an Links verdient, sollte sagen, wer er ist. **Julian schreibt** in der ersten Person: wer, warum, seit wann, was er sammelt; die Fakten (Quellen, Lücken, Verdikte, Zählung der Klicks) bleiben, die Beteuerungen schrumpfen auf je einen Satz. **Claude kürzt** und baut ein. **Gekürzt ist sie schon** (2026-10-02, Julian: „can you shorten the about page"): von rund 1.000 auf rund 500 Wörter, die Erklärungen der Verdikte in `lib/verdicts.ts` (`VERDICT_MEANING`, nur dort gebraucht) mit; was fehlt, ist die erste Person. Kein „chosen by Julian" an Sammlungen (Julian, 2026-10-02: „so etwas will ich nicht"). Thema: Texte.

### 0.6

**0.6 Vercel-Plan.** Hobby ist laut Nutzungsbedingungen nur für nicht-kommerzielle Nutzung. Vorschlag: Hobby bis zum ersten Affiliate-Link, dann Pro (20 USD/Monat) — **so umgesetzt mit 2.0: Hobby-Plan für den Hobby-Modus; Pro am Umschalttag** — oder Cloudflare Pages (kostenlos, kommerziell erlaubt, Next.js über OpenNext) oder ein Hetzner-VPS mit Coolify. Serverstandort ändert an Impressum und Datenschutz nichts (Betreiber in Deutschland, EU-Nutzer); Frankfurt hält nur den Drittland-Absatz kürzer. **Recherche 2026-09-08 ([docs/recht-hobbyseite.md](recht-hobbyseite.md) §5): Vercels Auftragsverarbeitungsvertrag gilt nur für Pro und Enterprise, auf Hobby fehlt er (Art. 28 DSGVO). Drei Wege: bewusst tragen, Pro (20 USD/Monat), Cloudflare Pages. Julian hat am 2026-09-08 entschieden: erst einmal Hobby und das Restrisiko tragen; die Frage steht als 0.12 für später.** *0.6 damit erledigt für den MVP.*


### 0.8

**0.8 Zwei Minuten von Hand: geht Enter im Suchfeld?** *Beantwortet von Julian am 2026-09-10: „enter scheint im suchfeld problemlos zu klappen." Damit ist die Frage erledigt, die zwei Sitzungen lang nicht zu beantworten war — das Automatisierungs-Panel schickt Tastendrücke ohne Tastenwert, und `form.requestSubmit()` belegte nur, dass das Formular absendbar ist, nicht dass Enter es auslöst. **Es brauchte einen Menschen an einer Tastatur, und das war die ganze Zeit die richtige Antwort.** Damit ist auch **6.28** (Suchfeld in der Kopfzeile) nicht mehr blockiert.*

**Was aus diesem Punkt offen bleibt und getrennt weiterläuft:** die drei Dinge, die hier als „gleich mitprüfen" standen — Tab-Reihenfolge, Enter auf einer Cover-Kachel, Sichtbarkeit der Fokus-Ringe — sind **nicht** mitbeantwortet worden, und sie sind auch nicht dieselbe Frage. Sie stehen jetzt als **0.8a**.

*Ursprünglicher Punkt:* *Zweiter Anlauf 2026-09-08 im Browser-Panel: der synthetische Enter löst wieder nichts aus, aber das Feld sitzt in einem `<form>` mit `type="submit"`-Knopf, und `form.requestSubmit()` führte zur Trefferliste (`/?q=mumbo+jumbo`, 11 Bücher). Ein echter Browser schickt so ein Formular bei Enter per Spezifikation ab (implizite Übermittlung). Bleibt Julians Prüfung am Gerät, samt Fokus-Ringen, die das Panel per `focus()` nicht sichtbar macht.* Der Durchklick konnte es nicht prüfen — das Automatisierungs-Panel schickt Tastendrücke ohne Tastenwert, deshalb löste weder Enter noch ein Zeilenumbruch ein Absenden aus. Das Formular hat `onSubmit` und einen `type="submit"`-Knopf, im echten Browser sollte es also gehen. Es ist der häufigste Weg, eine Suche abzuschicken, deshalb gehört es geprüft und nicht angenommen. Gleich mitprüfen: Tab-Reihenfolge, Enter auf einer Cover-Kachel, Sichtbarkeit der Fokus-Ringe. Kommt dabei etwas heraus, wird daraus ein Punkt in Phase 1.


### 0.9

**0.9 Speichermodell: eine Präzisierung von E6 abnicken.** *Erledigt 2026-09-07: als **E18** in SPEC §6 aufgenommen, E6 verweist darauf, und §1 sagt jetzt ausdrücklich, dass ein Index abgeleiteter Werte nicht die ausgeschlossene „eigene Buchdatenbank“ ist.* (Vorschlag aus [PLAN-speicher.md](plans/PLAN-speicher.md), 2026-09-07.) Beim Durchdenken von 6.10 zerfiel „brauchen wir einen Speicher?" in zwei Fragen, die fast nichts miteinander zu tun haben: ein **Index**, den ein Skript vor dem Deploy baut und der als Datei im Repo mitkommt, und **Zähler**, in die die laufende Seite schreibt. Nur das Zweite ist Infrastruktur.

E6 sagt heute „Next-`fetch`-Cache, kein KV, bis ein Auslöser eintritt", und das liest sich als „gar kein Speicher". Damit blieben sechs Punkte liegen, die an nichts als einer Datei hängen (6.10, 6.9, 5.1, 5.4, 1.9 und das kalte Hashing aus SPEC §7). Vorschlag, als Satz an E6 oder als E18:

> Gebaute, nur lesbare Daten im Repo sind kein Speicher im Sinne von E6. Ein Index, den ein Skript vor dem Deploy erzeugt und der mit dem Deploy ausgeliefert wird, ist erlaubt; ein Speicher, in den die laufende Seite schreibt, bleibt zurückgestellt.

Zwei Minuten, aber es ist eine Entscheidung und keine Umsetzung.


### 0.11

**0.11 Ordnerstruktur, bevor es weitergeht.** *Erledigt 2026-09-08: Julian hat Option A gewählt — Website im Root, Experimente in `lab/`, der Clip noch nicht. Angelegt: `lab/README.md` mit den sieben Regeln, Lint-Regel in `eslint.config.mjs`, `/scratch-*` in `.gitignore`, Regeln in CLAUDE.md.* (Julian, 2026-09-08: „mache einen Vorschlag für meine Neuordnung, bevor wir das Projekt weitermachen“ — auch für Dinge wie einen automatisierten TikTok-Clip, die nicht mit der Website vermischt, aber im selben Kontext sein sollen.) Vorschlag in [docs/plans/PLAN-struktur.md](plans/PLAN-struktur.md): **die Website bleibt im Root, Experimente kommen nach `lab/<name>/`**, dürfen `lib/` benutzen (das keinen Import aus `next` hat, geprüft) und werden von einer Lint-Regel daran gehindert, in die Website zu wandern; `lab/` ist von der Phasenreihenfolge ausgenommen, aber jedes Experiment hat eine Roadmap-Zeile, und nichts erreicht die Website ohne einen eigenen Punkt. Ein Monorepo mit Workspaces (`apps/web`, `packages/covers`) wäre ein Tag Umbau mit 273 Pfadangaben in Doku und Kommentaren, für eine Trennung, die die Lint-Regel auch leistet — erst, wenn eine zweite ausgelieferte Anwendung entsteht. Zu entscheiden: A oder B, der Name, und ob der Clip (PLAN-struktur §4, Prototyp für 5.5) jetzt gebaut werden darf, obwohl Phase 1 offen ist. Nach der Entscheidung eine Stunde, Claude.


---

## Phase 1 — Vor echtem Verkehr

### 1.1

**1.1 Beim Öffnen eines Buchs kein Cover automatisch auswählen.** *Erledigt 2026-09-09 nach dem Plan, Kandidat 2. `coverForId` (lib/pages.ts) ersetzt `selectCoverFrom` ohne Rückfall; die zweite Spalte zeigt bis zur ersten Auswahl `WorkPanel` — Jahresspanne und Zahl der Verlage, der Klappentext mit Nennung seiner Ausgabe (`blurbFor` wählt Sprache vor Länge, sonst wäre er bei Wolf Hall portugiesisch), die Einladung und ein Link auf den Open-Library-Datensatz mit dem Hinweis, dass er dort zu korrigieren ist. **Gemessen im Headless-Browser gegen den Dev-Server:** eine kalt geöffnete Detailseite stellt **0** Anfragen an `/api/isbn` (vorher mindestens 1), ein geteilter Link mit `?cover=` genau **1**. Damit kostet eine kalte Detailseite ohne Auswahl 1 Google-Anfrage statt 2 — rund 1.000 statt 500 am Tag. Auf dem Telefon erscheint keine Peek-Leiste mehr beim Laden, und der Platz dafür (`pb-20`) wird erst mit einer Auswahl reserviert. [Screenshots](tests/2026-09-09-werkpanel-ohne-auswahl.png) und [mit Auswahl](tests/2026-09-09-seitenleiste-mit-auswahl.png), Zahlen in der [Historie](history.md).* (Julian, 2026-09-07.) *Umsetzungsplan: [docs/plans/PLAN-1.1-keine-vorauswahl.md](plans/PLAN-1.1-keine-vorauswahl.md).* Heute fällt `selectCoverFrom` auf das erste Cover der ersten Gruppe zurück: der neueste Datensatz der führenden Sprache, nicht das schönste und nicht das bekannteste. Zwei Gründe: das Produkt („Judge a book by its covers“ heißt, auf einer Wand zu landen, nicht auf einer getroffenen Entscheidung) und das Kontingent (die Auswahl löst die ISBN-Nachschau aus, **eine Google-Anfrage pro geöffnetem Buch**, ob jemand die Seitenleiste ansieht oder nicht; eine kalte Detailseite fiele von 2 auf 1, ohne ein einziges Cover zu kosten).

**Wie beliebig, im Durchklick gesehen [T11]:** *The Great Gatsby* öffnet mit einer Ausgabe von „100 MustReads“, 2026, unter ISBN 9789388843089 — eine indische Print-on-Demand-Ausgabe, auf die dann auch die Kauf-Links zeigen. Auf dem Telefon steht die Peek-Leiste dadurch **sofort beim Laden** am unteren Rand und verdeckt eine Kachelreihe, ohne dass jemand etwas ausgewählt hat.

Unberührt: geteilte Links mit `?cover=`, die Peek-Leiste auf dem Telefon, die Ladeszene. Zu gestalten ist die breite Ansicht, denn eine leere zweite Spalte wäre schlechter als das Problem. Drei Kandidaten, unentschieden:
1. Die Wand läuft bis zur ersten Auswahl über die volle Breite und rückt dann zusammen. Ehrlich zur Sache, kostet ein Umspringen des Layouts.
2. Die Spalte trägt bis zur Auswahl eine kurze Erklärung, was ein Klick bringt.
3. **Julians Vorschlag:** ein Algorithmus wählt ein **farbenfrohes** Cover automatisch, und das kleine Google-Cover darunter lädt erst, **wenn die Seitenleiste gescrollt wurde**.

**Der Plan entscheidet sich für Kandidat 2**, größer gefasst als hier beschrieben: die Spalte zeigt bis zur ersten Auswahl *das Werk* statt *einer Ausgabe* — einen Ort, den die Seite bisher gar nicht hat. Kandidat 1 fällt weg, weil ein Umbruch des Rasters bei *Gatsby* alle 293 Kacheln unter dem Finger wegsortiert.

**Kandidat 3 ist beim Planen geprüft und als Standard verworfen**, aus zwei Gründen, die vorher nicht sichtbar waren. Erstens **gibt es das Farbmaß nicht**: `decodeToGray` rechnet jedes Bild in der ersten Schleife auf Graustufen um, die Signatur trägt nur Hash, Kontrast und Helligkeit. „Farbenfroh" müsste als Sättigungsmaß nachgerüstet werden. Zweitens fällt der zweite Teil von selbst weg: ohne automatische Auswahl wird gar nichts nachgeschlagen, bis jemand klickt — dieselbe Ersparnis, vollständig und ohne einen neuen Auslöser, der nach 1.2 ohnehin wackelig wäre. **Die Idee behält ihren Wert für 1.9**, wo ein auffälliges Cover gesucht wird, ohne dem Leser eine Wahl abzunehmen; dort ist sie notiert.


### 1.2

**1.2 Die Kauf-Links sind in der Seitenleiste nicht auffindbar.** *Erledigt 2026-09-09 zusammen mit 1.11, aus dem es zur Hälfte fiel. Zwei Eingriffe: der Block schrumpfte von 14 auf **5 sichtbare Bedienelemente** (alles Übrige hinter „Other ways to find it"), und das Cover in der Seitenleiste ist an der Fensterhöhe gedeckelt — in einer 400 px breiten Spalte war es 600 px hoch und schob die Läden allein aus dem Bild (Kandidat b). **Gemessen bei 1440 × 900:** Inhalt der Spalte bei* Beloved *2.351 → **851 px**, bei* Wolf Hall *1.256 → **766 px**; der erste Kauf-Knopf steht bei* Wolf Hall *jetzt bei y = 847 im 900-px-Fenster statt 151 px darunter, bei* Beloved *bei y = 870 statt 437 px darunter. Angeheftete Leiste (der Zustand nach einem Klick in die Wand): 586 bzw. 828. Auf dem Telefon steht der erste Knopf in der Schublade bei y = 565 von 812 — ohne zu scrollen. Zahlen in der [Historie](history.md). **Julians Zusatzidee ist damit anders beantwortet, als sie gestellt war:** hochgezogen werden nicht die provisionsfähigen Links, sondern die, die zur ISBN passen — was in der Mehrheit der Fälle gerade nicht dieselben sind. Der Satz auf der About-Seite ist entsprechend ergänzt.* (Julian, 2026-09-07: „man weiß erst gar nicht, dass man scrollen muss“.) Gemessen auf 1440 × 900 bei *Beloved*: sichtbare Höhe der Seitenleiste 804 px, Inhalt 2.351 px, davon das Cover allein 554 px; „Buy this ISBN“ liegt 437 px unter dem Fensterrand, ohne sichtbaren Hinweis, dass unterhalb des Covers etwas kommt.

**Im Durchklick am 2026-09-07 auf einem frischen Buch bestätigt [T10]:** *Wolf Hall*, dieselbe Auflösung, Seitenleiste 804 px sichtbar bei 1.256 px Inhalt, „Buy this ISBN“ bei y = 1.051, also 151 px unter der Kante. Am Fenster sieht man das große Cover und darunter „Title“ und „Published“, sonst nichts ([Bild](tests/2026-09-07-seitenleiste.png)). Der Abstand hängt an der Zahl der Metadatenzeilen — 437 px bei *Beloved*, 151 px hier — das Fehlen jedes Hinweises nicht.

Kandidaten: (a) Kauf-Links **über** das Cover; (b) das Cover in der Höhe deckeln, wie es die Telefon-Schublade schon tut (180 px), damit Bild und Links zusammen ins Fenster passen; (c) eine festgeklebte Leiste am unteren Rand der Seitenleiste mit den ersten Links, analog zur Peek-Leiste; (d) eine Verlaufskante als Hinweis, das Billigste und Schwächste.

**Julians Zusatzidee, nur die zwei provisionsfähigen Links hochzuziehen, hat heute zwei Haken:** beide (Amazon, Bookshop) sind unkonfiguriert, es gibt also null Links zum Nudgen (Phase 4); und die About-Seite sagt „The order of the shops is not sorted by what they pay“. Vertretbar wäre eine Ordnung nach `BuyLink.kind` (Buchseite vor Trefferliste), die zufällig dieselben Links begünstigt und dem Leser nachweisbar nützt; oder der Satz auf About wird geändert. Unausgesprochen geht es nicht.


### 1.3

**1.3 Bild-Cache vor Open Library und Google** (SPEC N8). *Erledigt 2026-09-09 als eigene Route `/img/<S|M|L>/<ol-123|gb-abc>` mit CDN-Cache (30 Tage), nicht als `next/image`-Optimierung.*

**Die Messung, die den Punkt trägt** (aus Deutschland, 2026-09-09): eine kalte Detailseite von *The Great Gatsby* will **151 verschiedene Bilder** — 146 von `covers.openlibrary.org`, 5 von Google —, je 12–29 KB, und ein einzelnes `-M.jpg` brauchte **5,9 bis 16,0 Sekunden**. Damit war auch die zweite Option erledigt: 151 Quellbilder je Detailseite verbrauchten das Transformationskontingent des Hobby-Plans in wenigen Aufrufen, und die Cover werden ohnehin in der Größe geholt, in der sie stehen.

**Was gebaut wurde:** der Pfad trägt eine **Cover-ID, nie eine URL** — die Zieladresse baut `coverUrlFor` neu, wie `/go/` den Händler-Link aus der Tabelle baut; ein Bild-Proxy, der eine URL aus der Anfrage nimmt, ist ein offener Proxy. `proxiedCoverSrc` schreibt nur um, was dieser Code selbst gebaut hat. Ein Test hat dabei eine Unsauberkeit gefangen: `width >= 800` hätte eine `w999`-Adresse auf `L` (w800) abgebildet, also ein anderes Bild unter derselben Adresse ausgeliefert; jetzt sind es exakt die drei Breiten, die dieser Code anfragt. Fehlschläge tragen `no-store`.

**Geprüft am Dev-Server:** alle 66 Bilder einer Gatsby-Seite kommen von der eigenen Herkunft, **keines mehr von einem fremden Host**; die Antwort trägt `image/jpeg` und `public, max-age=3600, s-maxage=2592000, stale-while-revalidate=86400`; `/img/M/http-evil.example` → 400, `/img/XL/ol-…` → 400, eine unbekannte ID → 502.

**Was der Dev-Server nicht zeigen kann, und was nach dem nächsten Deploy zu messen ist:** den eigentlichen Gewinn. Lokal steht kein CDN davor, ein zweiter Abruf dauert deshalb weiter 7 s. In Produktion muss der zweite Abruf desselben Covers `x-vercel-cache: HIT` tragen und im zweistelligen Millisekundenbereich liegen. Bis das gemessen ist, ist der Punkt gebaut, aber nicht belegt — die Zahl gehört zu 2.6. Mitzudenken ist dabei die Kehrseite: bei kaltem CDN sind 151 Bilder 151 Funktionsaufrufe, allerdings **einmal für alle Leser**, nicht je Leser.

*Ursprünglicher Punkt:* Cover laden heute direkt von `covers.openlibrary.org`, das auf archive.org weiterleitet und unter Last langsam oder gar nicht liefert (bei 18 gleichzeitigen Anfragen kamen nach 15 s nur die Google-Bilder); Open Library dokumentiert außerdem Rate-Limits für Cover. Optionen: `next/image` ohne `unoptimized` mit `remotePatterns` (Vercels Bildoptimierung, Kontingent des Plans prüfen) oder eine eigene Proxy-Route mit CDN-Cache. Vorher messen, wie viele verschiedene Bilder eine Detailseite lädt, damit das Kontingent der Optimierung nicht die nächste Grenze wird. *Im Durchklick bestätigt [T16]: die Konsole meldet auf jeder Seite mehrfach LCP-Warnungen zu `covers.openlibrary.org`; das `priority` auf den ersten Kacheln gehört mit dazu (6.5).* Verwandt, aber getrennt: 6.12 (Signaturen überleben eine Instanz nicht).


### 1.4

**1.4 Ein Ausfall der Suche heißt nicht mehr „No books found“. [T1, T2]** *Erledigt 2026-09-07, Commit `0991444`.*

Der schwerste Fund des Testberichts. `searchWorks` verschluckte jeden Fehler in eine leere Liste, die Route antwortete 200, und der Leser las, es gebe das Buch nicht — bei vier von rund vierzehn kalten Suchen, zweimal davon für *Norwegian Wood*, das Open Library mit 124 Werken führt.

**Ergebnis:** `SourceUnavailableError` trennt Schweigen von Leere; die Route antwortet 503 ohne Cache-Header, und nur die 200 trägt noch `s-maxage`. Der Deckel für die Suche steht auf 12 s statt 8, weil von zwölf ungedeckelt gemessenen Suchen drei zwischen 9 und 10 s antworteten. Die Oberfläche zeigt „The catalogue did not answer“ mit einem Knopf „Try again“; der Leerzustand nennt den Sprachfilter nur noch, wenn einer gesetzt ist. Mitgefunden und behoben: Suchen unter drei Zeichen (Open Library lehnt sie mit 422 ab) hießen ebenfalls „nichts gefunden“. Live belegt, `austerlitz sebald` antwortete während der Prüfung mit 503 nach 10,5 s.


### 1.5

**1.5 Die Sätze, die etwas Falsches sagten. [T5, T14, T2, T11]** *Erledigt 2026-09-07, Commit `48a493a`.*

**Ergebnis:** Die Verdikte stehen nur noch an einer Stelle (`lib/verdicts.ts`); Seitenleiste und About-Seite lesen daraus, ein Auseinanderlaufen ist ausgeschlossen. Die About-Seite zeigt jetzt alle fünf Zustände im Wortlaut der Oberfläche statt drei in der zurückgezogenen Fassung „Shops show this cover“. Fünf Tests halten fest, was diese Sätze nicht sagen dürfen. Das Erscheinungsjahr ist ein Zitat geworden: „Open Library dates it to 1920“ statt „first published 1920“ — eine zweite Quelle zum Gegenprüfen gibt es nicht, weil die Wand den jüngsten Datensatz zuerst lädt. Der Punkt zum geteilten Link erledigt sich mit 1.1 und steht dort.


### 1.6

**1.6 Die zwei Bilder, die nach einem Fehler aussahen. [T7, T8]** *Erledigt 2026-09-07, Commit `48a493a`.*

**Ergebnis:** Die hohen Kacheln passen das ganze Cover ein, statt die Hälfte wegzuschneiden ([vorher](tests/2026-09-07-mosaik.png), [nachher](tests/2026-09-07-mosaik-behoben.png)). Betroffen war auch die linke Spalte des Drei-Cover-Mosaiks, was der Bericht nicht gesehen hatte; das Vier-Cover-Raster blieb unangetastet. Karte und Teilbild wählen jetzt ein Cover je Druck, erkannt an Verlag und Jahr: das [Teilbild von *Wolf Hall*](tests/2026-09-07-teilbild-behoben.png) zeigt vier verschiedene Cover statt zweimal derselben spanischen Ausgabe.

**Was dabei nicht zu lösen war:** Zwei Verlage, die dieselbe Gestaltung lizenzieren (Granta 2021 und Catapult 2021 bei *The Manningtree Witches*), stehen weiter nebeneinander. Das erkennt nur ein Bildvergleich, und der bräuchte Signaturen, die der Server erst holen und hashen müsste — mehrere Sekunden auf einer Route, auf die der Vorschau-Dienst eines Messengers nicht wartet. Die Wand faltet sie, die Karte nicht.


### 1.7

**1.7 Zwei Antworten, die nicht stimmen. [T4, T6]** *Erledigt 2026-09-08 auf `mvp-hobby`: unbekannte Work-ID → `notFound()` mit eigener 404-Seite, aber nur bei sicherem „gibt es nicht“ (ein schweigender Katalog rendert die Seite); `?offset=1500` → leere Seite, die 1500 meldet, Gesamtstand aus einem Ein-Datensatz-Abruf. Der 404 konnte live nicht geprüft werden, weil Open Library in einer Ausfall-Episode war; gehört in 2.6.* Beides klein, beides sauber prüfbar.
- Eine unbekannte, aber wohlgeformte Work-ID (`/book/OL99999999W`) antwortet mit **200** statt 404; `notFound()` läuft nur für ein kaputtes ID-Muster. Vor Phase 5 beheben, sonst indexiert Google den Soft-404.
- `?offset=1500` liefert die Seite 1400 und meldet 1400. Die Route soll den Offset melden, den sie geliefert hat, und jenseits der Kappung eine leere Seite geben.


### 1.10

**1.10 Eine gescheiterte Suche einmal wiederholen.** *Erledigt 2026-09-08: `searchWorks` fragt bei Schweigen (Timeout, Netzfehler, 5xx, Rumpf ohne `docs`) ein zweites Mal, nie bei 4xx; beide Versuche zusammen auf 20 s gedeckelt. Der Such-Cache steht bei 24 h statt 1 h (Julians Entscheidung am selben Tag). **Die Messung danach fiel anders aus als erwartet: 80 Suchen am Abend, kein einziger Ausfall, Median 0,9 s** — die Wiederholung hat kein einziges Mal ausgelöst und ist nur durch Unit-Tests belegt. Die Lehre steht in der [Historie](history.md): die Ausfallquote von Open Library ist keine Quote, sondern eine Folge von Episoden, und sie lässt sich in einer Sitzung nicht ermitteln. Das ist ein Argument für Phase 3 und gegen jede Entscheidung zu 0.10 auf dieser Grundlage.* (Gemessen 2026-09-08 aus Deutschland, vier kalte Suchen über `lib/search.ts`.) **Im ersten Anlauf scheiterten drei von vier**: `the great gatsby` und `alice in wonderland` mit `fetch failed`, `crime and punishment` im Timeout nach 12 s. Derselbe Aufruf unmittelbar danach lieferte **alle vier** vollständig. Eine nackte `curl`-Suche mit `limit=3` brauchte dazwischen **10,5 s** — der Deckel steht bei 12 s, es ist also kein weiter Abstand.

**Warum das vor dem Ranking kommt.** 1.4 hat den Ausfall ehrlich gemacht: die Route antwortet 503 und die Oberfläche sagt „The catalogue did not answer" mit einem Knopf „Try again". Der Leser drückt diesen Knopf, und dann geht es. Genau diesen Druck kann der Server selbst ausführen, bevor er aufgibt. Ein Ranking-Fehler zeigt das falsche Buch; ein Ausfall zeigt gar keins, und er trifft nach dieser Messung die Mehrzahl der kalten Suchen.

**Der Beleg liegt im eigenen Repo:** `scripts/build-cover-index.ts` hat für 6.10 genau das gemacht — drei Versuche je Seite und behalten, was vor dem Abbruch da war. Damit fielen im ersten Durchgang neun von fünfzig Werken aus, im zweiten **keines**. In `lib/sources/http.ts` und `lib/sources/openlibrary.ts` steht heute **kein einziger** Wiederholungsversuch.

**Zu bauen:** ein zweiter Versuch im Suchpfad, nur bei Netzfehler und Timeout, nie bei 4xx (422 unter drei Zeichen darf nicht wiederholt werden), mit kurzer Pause; der Deckel gilt je Versuch, die Gesamtzeit braucht eine eigene Obergrenze, sonst wartet der Leser 24 s statt 12. Danach dieselben vier Suchen zehnmal kalt messen und die Ausfallquote vorher/nachher hier eintragen. **Diese Zahl gehört auch zu 0.10**, wo „Ausfallquote der Quellen" eine der drei Zahlen ist, nach denen über einen eigenen Datenbestand entschieden wird. Eine Stunde, Claude.


### 1.11

**1.11 Kauf-Links, die ins Leere laufen: die ISBN weiß vorher, welcher Laden eine Chance hat.** *Erledigt 2026-09-09 nach dem Plan, zusammen mit 1.2. Alle fünf Hebel gebaut: `registrationArea` liest die Registrierungsgruppe (`lib/normalize.ts`, offline), `linkPlan` (`lib/linkplan.ts`, 33 Tests) sortiert in vier Fällen — **home / foreign / kdp / no-isbn** —, `orderEditionsForMarket` sortiert die Ausgaben unter einem gefalteten Cover, `kind: 'product'` wird außerhalb von `home` zurückgenommen, und `titleSearchLinksFor` liefert die fehlenden Titelsuchen der Katalog-Händler. **Julians Entscheidung zur Zone B (2026-09-09): „wenn es die Möglichkeit gibt, einen Affiliate-Link zu setzen zu genau dieser Edition, sollte das Vorrang haben"** — „Or read it in another edition" erscheint deshalb nur bei `foreign` und `no-isbn`, und die Läden des Marktes stehen dann dort **einmal**, nicht zusätzlich mit der fremden ISBN. Live geprüft an einer indischen ISBN von* Gatsby *(978-93, Pharos Books 2019): vorn AbeBooks, eBay und Google Lens, darunter „This printing's ISBN was registered in India", dahinter vier weitere, unter der Trennlinie Bookshop.org und Amazon mit dem Werktitel. **Ein Fund beim Prüfen:** der Werktitel von OL468431W lautet wörtlich `The Great Gatsby(Published In 1925)` und wäre so in die Suchabfrage gegangen — `displayTitle` schneidet den Klammerzusatz jetzt ab (der Seitenkopf bleibt 6.15 vorbehalten). **Offen bleibt Julians Stichprobe** (Plan §7, zehn Minuten mit 1.8): führen Bookshop.org und ThriftBooks eine türkische ISBN, was tut Amazons `/dp/` bei einer nie geführten? Fällt das anders aus, ändert sich `CATALOGUE_SHOPS` in `lib/linkplan.ts` und sonst nichts.*

**Nachtrag vom selben Tag, zwei Korrekturen nach Julians Blick auf die fertige Spalte:**
- **Bei `differs` führen wieder die Suchen, und zwar ganz.** („dann müssen suchen mit autor und jahr leichter vorgeschlagen werden als nur zig buttons wo immer ein anderes cover dahinter liegt.") Der erste Umbau hatte davon nur Google Lens übrig gelassen und damit SPEC F2.9 verletzt, wo die Such-Links bei `differs` vor die Kauf-Links gehören. Jetzt ersetzt `differs` die erste Reihe vollständig — AbeBooks, eBay, Google Lens, alle drei mit Titel, Autor, Verlag und Jahr —, die Läden rücken hinter die Klappe, die Überschrift heißt „Find the cover you picked", und der Verdikt-Hinweis steht **über** der Reihe, weil er ihr Grund ist. Mitgeliefert: Hebel 4 aus diesem Punkt, den der erste Umbau vergessen hatte — bei `unknown` hängt sich die antiquarische Suche hinten an die Reihe, nur die Reihenfolge, kein Satz.
- **Die Ausgabe, deren registriertes Bild dieses Cover ist, steht vorn.** („die version die das gleiche aktuelle cover hat wie die isbn sollte zuerst vorgeschlagen werden, nicht nach jahr sortiert.") `orderEditionsForMarket` sortiert jetzt zuerst nach dem Verdikt, dann nach Markt und Jahr. Testfall aus dem Screenshot: bei *Beloved* trägt ein gefaltetes Cover Vintage International 2025 und 2004, das Jahr stellte 2025 voran, und es ist die 2004er ISBN, zu der der Verlag dieses Bild führt. Preis: die Reihe sortiert sich einmal um, wenn die Verdikte eintreffen — `pending` und `unavailable` bewegen deshalb nichts. *Umsetzungsplan: [docs/plans/PLAN-1.11-kauflinks-ux.md](plans/PLAN-1.11-kauflinks-ux.md).* (Julian, 2026-09-08: „damit weniger Links ins Leere laufen“.) Gemessen am 2026-09-08 über die fünf Fixture-Werke (*1984*, *Gravity's Rainbow*, *Mumbo Jumbo*, *Pride and Prejudice*, *The Great Gatsby*), 567 Ausgaben, offline, ohne eine einzige Anfrage.

**Drei Vermutungen sind zuerst gefallen, und das ist Teil des Ergebnisses:**

| Vermutung | Messung | Folge |
|---|---|---|
| Kaputte ISBNs erzeugen tote Links | **0 von 526** ISBNs mit falscher Prüfziffer, 0 mit falscher Länge | Eine Prüfziffernprüfung in `cleanIsbn` wäre richtig, bringt aber nichts. Nicht bauen |
| Die KDP-Flut (979-8, „Independently Published“) füllt die Wand mit Unverkäuflichem | **182 der 526 ISBNs sind 979-8** — aber **181 davon tragen gar kein Cover** | Erreicht die Wand nicht. Erklärt nebenbei die Lücke aus Schritt 11 (Gatsby: 379 Cover auf 1.180 Datensätzen) |
| Alte, vergriffene Ausgaben sind das Hauptproblem | **82 % der Cover-Ausgaben sind von 2005 oder jünger**, nur 7 % vor 1990 | Das Alter ist der zweite Hebel, nicht der erste |

**Was übrig bleibt, ist größer als alle drei: der Sprachraum der ISBN passt nicht zum Laden.** Von den **243 Ausgaben, die tatsächlich ein Cover tragen** und damit auf der Wand landen:

| Sprachraum der ISBN | Ausgaben | Anteil |
|---|---|---|
| **andere** (Türkei 47, Spanien 18, Italien 14, Indien 9, Tschechien 5, Kolumbien 4, Portugal 4, Brasilien 4, Schweden 3, Taiwan 3, …) | 107 | **44 %** |
| englisch (978-0/1) | 60 | 24 % |
| deutsch (978-3) | 26 | 10 % |
| spanisch/portugiesisch | 22 | 9 % |
| **ohne ISBN** — gar keine Kauf-Links, nur Suchlinks | 18 | 7 % |
| französisch (978-2) | 9 | 3 % |

Der voreingestellte Markt ist **US**. Für einen Leser dort zeigt die Seitenleiste bei rund **drei Vierteln** der Cover fünf Links auf Bookshop.org, Amazon.com, AbeBooks, ThriftBooks und eBay — zu einer ISBN, die in der Türkei, in Serbien oder in Dänemark vergeben wurde. Bookshop.org und ThriftBooks führen solche Titel praktisch nie; Amazons `/dp/<ISBN-10>` landet auf einer 404, wenn der Marktplatz die ISBN nie geführt hat. **Und das sind nicht die schlechten Cover, sondern die interessanten** — die türkischen und serbischen Umschläge sind der Grund, warum die Wand sehenswert ist. Es darf also nichts ausgeblendet werden; die Links müssen anders geführt werden.

**Vier Hebel, keiner kostet eine Anfrage:**

1. **Die Registrierungsgruppe aus der ISBN lesen** (`978-3…` = deutschsprachig, `978-0/1…` = englisch, `979-8…` = Amazon-KDP) und die Händlerreihenfolge danach bestimmen, nicht allein nach dem Markt des Lesers. Für eine fremde ISBN führen die Läden, die überhaupt eine Chance haben — **AbeBooks und eBay** sind Marktplätze und international; Bookshop, ThriftBooks, Thalia und Hugendubel sind Katalog-Händler und haben keine. Eine reine Tabelle, offline, testbar. **Das ist der Hauptteil des Punkts.**
2. **Die Reihenfolge der Ausgaben unter einem Cover.** Nach dem Falten ist `editionIds` die Ankunftsreihenfolge von Open Library, also **nach Alter des Datensatzes**, und der erste Block liefert die Links, die der Leser zuerst sieht. Bei 44 % fremden ISBNs führt oft die falsche. Sortieren nach: ISBN im Sprachraum des Marktes zuerst, dann ISBN überhaupt vorhanden, dann Jahr. *(In den Fixtures trägt kein einziges rohes Cover mehr als eine Ausgabe — die Mehrfachzuordnung entsteht erst beim Falten, `foldDuplicateCovers` in `lib/works.ts` hängt die `editionIds` der Mitglieder aneinander.)*
3. **`kind` ehrlich machen.** `kind: 'product'` heißt heute nur „diese URL hat die Form einer Produktseite“ — Blackwell's `/bookshop/product/<isbn>` und Amazons `/dp/` bekommen es für **jede** ISBN, auch für eine, die der Laden nie geführt hat. Das ist dieselbe Sorte Behauptung, die §9.2 sonst verbietet, eine Ebene tiefer. Entweder `kind` an die Gruppe koppeln oder das Wort in der Oberfläche zurücknehmen.
4. **Das Verdikt weiterverwenden, das ohnehin schon geholt wird.** Bei `differs` rücken die Suchlinks heute schon über die Kauf-Links. Bei **`unknown`** — Google kennt zu dieser ISBN gar keinen Datensatz — ist die Wahrscheinlichkeit, dass ein Katalog-Händler sie führt, klein; auch dort gehören die Suchlinks (Titel + Verlag + Jahr, antiquarisch) nach oben. **Nur die Reihenfolge, nie ein Satz**: „unknown“ heißt weiterhin nicht „nicht zu kaufen“, und die Wortlaute in `lib/verdicts.ts` bleiben unangetastet.

5. **Die angereicherte Suche ist der fünfte Hebel — aber als eigene Zeile, nicht im Kauf-Link.** (Julians Frage am 2026-09-08: „Aber die ISBN-Suchen durch andere Suchbegriffe anzureichern würde nicht helfen?“) Sie hilft, und die Daten dafür sind da: von den 243 Cover-Ausgaben tragen **97 % Verlag *und* Jahr**, 99 % einen Verlag, 98 % ein Jahr. Aber sie beantwortet eine **andere Frage** als der Kauf-Link, und die zwei dürfen nicht in denselben Knopf:

   | | Was der Link verspricht | Woraus er gebaut wird |
   |---|---|---|
   | **Kauf-Link** | „genau dieses Exemplar“ | ISBN allein |
   | **Suchlink** | „irgendein Exemplar dieses Drucks“ | Titel + Verlag + Jahr |

   **Terme in den ISBN-Link zu mischen macht es schlechter, nicht besser.** Der Leser hat ein türkisches Cover angeklickt; eine Titelsuche bei Bookshop US liefert dann zwar Treffer, aber ein Penguin-Taschenbuch — der Link läuft nicht mehr ins Leere, er führt in die Irre, und das ist der Fehler, den §9.2 und die Verdikte gerade verhindern sollen. Dazu der mechanische Haken: die meisten Suchfelder verknüpfen mit UND, `9789944… gatsby` findet also **null**, weil kein Datensatz beides enthält. (Mit in die Stichprobe unten nehmen.)

   **Was stattdessen zu tun ist, und es ist eine echte Lücke:** `searchLinksFor` bietet heute nur AbeBooks, eBay, Google Lens, TinEye, WorldCat und Open Library. **Für Bookshop, ThriftBooks, Thalia, Hugendubel und Booklooker gibt es gar keine Titelsuche** — also ausgerechnet für die Katalog-Händler, bei denen der ISBN-Link bei fremder ISBN sicher leer ausgeht. Diese Zeile fehlt und ist billig nachzurüsten.

   **Welcher Titel, ist dabei die eigentliche Entscheidung: 56 % der Cover-Ausgaben tragen einen anderen Titel als das Werk** — „Die Enden der Parabel“, „El arco iris de gravedad“, „L'arc-en-ciel de la gravité“. Für AbeBooks und eBay (international, antiquarisch) ist der **Ausgabentitel** richtig, denn gesucht wird dieser Druck; antiquarische Angebote tragen ohnehin oft keine ISBN, dort ist Titel + Verlag + Jahr die **bessere** Abfrage als die ISBN. Für einen Katalog-Händler im Markt des Lesers ist der **Werktitel** richtig — und der Link muss dann auch so heißen („find another edition“), nie wie ein Kauf-Link für das gezeigte Cover.

**Was gemessen werden muss, bevor das gebaut wird**, denn zwei Annahmen oben sind begründet und nicht belegt: dass Bookshop.org und ThriftBooks fremdsprachige ISBNs nicht führen, und dass Amazons `/dp/` bei einer nie geführten ISBN auf 404 geht. Beides sind **Stichproben von Hand im Browser**, zehn Minuten, zusammen mit 1.8 — kein Skript, denn genau dieser Pfad ist bei vier von sechs Händlern per robots.txt untersagt (0.1). Je Händler drei ISBNs: eine englische, eine türkische, eine deutsche.

**Beim Planen der Spalte am 2026-09-08 dazugekommen** (Julian: „das muss sinnvoll in die Cover-Wall-Seite integriert werden und darf aus einer UX-Perspektive nicht zu sehr verwirren“), zwei reine Oberflächenfehler, beide im Plan gelöst:

- **„AbeBooks“ steht im US-Markt zweimal in derselben Spalte, „eBay“ ebenfalls** — einmal als ISBN-Link, einmal als Suchlink, gleiches Label, wenige Zeilen auseinander, kein sichtbarer Unterschied. Im DE-Markt betrifft es AbeBooks.
- **Die zwei Überschriften beantworten dieselbe Frage.** „Buy this ISBN“ und „Find this exact cover“ zielen beide auf *dieses Exemplar*; die Frage „ich will das Buch einfach lesen“ hat keinen Ort und wird stillschweigend von den Händler-Knöpfen mitbeantwortet, die dafür nicht gebaut sind.

Dazu die Zählung, die erklärt, warum hier nichts hinzugefügt werden darf: **14 Bedienelemente** für eine einzige Ausgabe im US-Markt (15 im DE), plus zwei Erklärabsätze und acht Metadatenzeilen — und der ganze Apparat wiederholt sich je Ausgabe, die ein gefaltetes Cover trägt. Das ist die Ursache der in 1.2 gemessenen 2.351 px. **Der Entwurf kommt auf 5 sichtbare Elemente** und erledigt damit die Hälfte von 1.2.

**Zusammenhang mit anderen Punkten:** 1.2 macht die Kauf-Links auffindbar — das lohnt erst, wenn sie auch irgendwohin führen, also 1.11 zuerst oder zusammen. 4.1 (Bookshop-ID) repariert einen anderen toten Link derselben Familie. Der Nebenbefund zu 979-8 gehört zu 1.1: die Vorauswahl bei *Gatsby* traf eine indische Print-on-Demand-Ausgabe (978-93), und Hebel 2 ist genau die Sortierung, die das verhindert. Ein halber Tag, Claude — plus Julians zehn Minuten Stichprobe.


*Beim Aufräumen am 2026-09-26 aus der Roadmap hierher verschoben: so stand der abgehakte Punkt dort zuletzt, samt der Nachträge vom 2026-09-11, die nach dem ersten Archivieren dazugekommen waren.*

- [x] **1.11 Kauf-Links, die ins Leere laufen.** Erledigt 2026-09-09 mit 1.2: die ISBN-Registrierungsgruppe entscheidet — vier Fälle **home / foreign / kdp / no-isbn** (`lib/linkplan.ts`), Marktplätze führen bei fremder ISBN, `differs` ersetzt die erste Reihe durch Suchen mit Titel, Autor, Verlag und Jahr, und unter einem gefalteten Cover führt der Druck, der den gezeigten Scan trug. Grundlage: **44 %** der Cover-Ausgaben tragen eine ISBN aus einem fremden Sprachraum. Offen bleibt allein Julians Stichprobe (1.8). → [Historie](history.md#2026-09-09--die-spalte-die-einer-türkischen-isbn-fünf-amerikanische-läden-anbot-roadmap-111-und-12) · [PLAN-1.11](plans/PLAN-1.11-kauflinks-ux.md) · [Archiv](#111)
  **Im Browser geprüft 2026-09-11** (Dev-Server auf dem Branch): *Der Steppenwolf*, mexikanische Ausgabe 9789681500955, Markt DE (`differs`) — Führung „AbeBooks · title & year“, „eBay · title & year“, Google Lens, genau ein Verdikt-Satz; *Going Postal* über die ISBN-Suche 9780857525086, vorgewählt „Doubleday UK 2017“ (`verified`) — kein Verdikt-Satz, Google-Books-Block außerhalb der Klappe. Auf keinem Knopf mehr eine „search“-Marke.
  **Die Seitenleiste entschlackt** (Julian, 2026-09-11, nach Screenshots der DE-Spalte): (1) **jeder Laden-Knopf nennt seine Frage** — auch eBay in DE, wo es nur nach Wörtern gefragt wird („eBay · title & year“), und Booklooker, das nur die Nummer nimmt („Booklooker · ISBN“); Werkzeuge wie Google Lens, TinEye, WorldCat bleiben schmucklos. (2) **Die „SEARCH“-Marke auf den Knöpfen ist weg** — sie kostete auf jedem Knopf ein zweites Wort; ob die URL eine Trefferliste oder eine Buchseite öffnet, steht weiter im Tooltip. (3) **Was Google Books über den Druck weiß** — Vorschau, Erscheinungsdatum, Seiten, Klappentext — steht offen unter eigenem Trennstrich statt hinter „Other ways to find it“, über „Or read it in another edition“. (4) **Nur `differs` bekommt einen Verdikt-Satz** (SPEC F2.9); die About-Seite erklärt weiter alle fünf Zustände.
  **Offen daran, als Notiz statt als Aufgabe** (Julian, 2026-09-10): die Selbstverlags-Erkennung in `searchablePublisher` ist eine **kuratierte Liste** (`Independently Published`, CreateSpace, Lulu, Kindle Direct, Amazon Digital, Books on Demand), während Rechtsform, Branchenwort und Klammerzusatz generische Regeln sind. Die Regeln altern nicht, die Liste schon: eine neue Plattform rutscht durch, bis sie jemand einträgt, und die gemessenen 40 % sind eine Momentaufnahme der Fixtures, keine Konstante. **Woran es auffallen würde:** ein Druck, dessen Verlagsname in der Wortkette steht und dessen Suche nichts findet. Ein Auslöser wäre eine Stichprobe über frische Katalogdaten statt über die Fixtures.
  **Verlagsnamen als Suchbegriff normalisiert** (Julian, 2026-09-10: die gelieferten Namen haben „zusätze oder andere schreibweisen, die die suche unnötig einschränken"). `searchablePublisher` in `lib/normalize.ts`, rein und getestet. Gemessen über die 581 Verlagsnennungen der Fixtures: **231, also 40 %, sind Selbstverlag** („Independently Published" allein 193, dazu CreateSpace, Lulu, Books on Demand) — die fallen als Suchbegriff ganz weg, weil sie nicht auf das Buch verengen, sondern auf eine Plattform. Von den 265 Schreibweisen fassen **zwölf** mehrere zusammen, sobald Rechtsform, Klammerzusatz und Branchenwort fallen: *HarperCollins Publishers Limited* zu *HarperCollins*, *Pan Books Ltd* zu *Pan Books*, *Penguin (Non-Classics)* zu *Penguin*. **Nur die Frage wird gekürzt, nie die Anzeige** — die Seitenleiste zeigt weiter den Namen, den der Katalog hält. Bewusst behalten: *Press* und *Books* als Namensbestandteil (*Viking Press*, *Bantam Books*) und *Verlag* (*Diogenes Verlag*).


---

## Phase 2 — Betrieb

### 2.0

**2.0 Der Hobby-MVP: ein Betriebsmodus ohne Provision, und die Shop-Variante daneben.** *Erledigt 2026-09-08: gebaut, gemerged, deployt. Die Seite läuft im Hobby-Modus unter https://beautifulcovers.vercel.app — Händler-Links ohne Provisionsparameter (78 geprüft, keiner trägt einen), kein Verfügbarkeits-Button, Impressum und Datenschutz aus `IMPRINT_*`. Der Umschalttag auf `shop` braucht das volle Impressum (0.4) und den Pro-Plan (0.6/0.12).* (Julian, 2026-09-08.) *Umsetzungsplan: [docs/plans/PLAN-2-mvp-hobby.md](plans/PLAN-2-mvp-hobby.md); Branch `mvp-hobby`.* Ein Schalter `NEXT_PUBLIC_SITE_MODE` mit Default `hobby`: die `AFFILIATE_*`-Variablen werden ignoriert, auch wenn sie gesetzt sind (Test), kein Verfügbarkeits-Button und keine Route dafür, kein Provisionssatz in Fußzeile und About, kein `rel="sponsored"`. **Händler-Links, Markt, Suchlinks und die Klickzählung bleiben** (Julians Entscheidung am selben Abend: „solange es keine Affiliate-Links sind“). Das Verdikt bleibt an (Julian, 2026-09-08). Dazu `/privacy` und `/contact` mit Name, Anschrift und E-Mail aus `IMPRINT_*` in `.env.local` (Vorlage `.env.example`, nie im Repo), `maxDuration` auf den zwei langsamen Routen, Vercel Web Analytics. `shop` schaltet Provision und Button ein und läuft lokal oder als Preview, bis Phase 4 entschieden ist. Vor dem Deploy außerdem 1.7 und 6.15 Schritt 1–2. Ein Tag Claude, eine halbe Stunde Julian (0.2, 0.4 in klein, 2.1), dann eine Stunde zu zweit für Merge und Abnahme (2.6). **Der Umschalttag auf `shop` in Production braucht vorher das volle Impressum (0.4) und den Pro-Plan (0.6).**


### 2.1

**2.1 Vercel-Projekt.** *Erledigt 2026-09-08 abends, zusammen im Browser eingerichtet.* Projekt `beautifulbooks` im Team „Julian Heiss' projects" (Hobby), Repository `heissjl/beautifulbooks`, Branch `main` = Production, Framework Next.js. **Produktionsadresse: https://beautifulcovers.vercel.app** — am 2026-09-08 spät von Julian von `beautifulbooks-kappa` umbenannt, nachdem `beautifulbooks.vercel.app` vergeben war (siehe 2.2). **Eine Umbenennung ist nicht folgenlos:** die alte Adresse antwortet danach mit 404, und `NEXT_PUBLIC_SITE_URL` muss mitgeändert und neu gebaut werden, sonst zeigen Canonical, Sitemap und OG-Bild auf eine tote Adresse. Variablen für Production und Preview: `GOOGLE_BOOKS_API_KEY` (von Julian eingetragen), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SITE_MODE=hobby`, die vier `IMPRINT_*`; die fünf `AFFILIATE_*`-Zeilen aus `.env.example` wurden beim Import **entfernt**, nicht leer gelassen. Funktions-Region auf **Frankfurt (fra1)** umgestellt, Vercel legt neue Projekte in Washington (`iad1`) an; dabei muss die alte Region ausdrücklich **abgewählt** werden, sonst bleibt der Speichern-Knopf ohne Meldung ausgegraut (Hobby erlaubt eine Region). Geprüft wird das am Header `x-vercel-id` der laufenden Seite, nicht am Häkchen. **Web Analytics eingeschaltet**, Hobby-Umfang: 50.000 Ereignisse im Monat, 30 Tage Verlauf, **keine Custom Events** (die gibt es erst ab Pro — für 3.1 kein Verlust, weil dort ohnehin ein eigener Endpunkt geplant ist), gedeckelte Datenaufnahme. Erster Build 1 min 49 s.

**Zwei Fallen, beide erlebt:** (1) Die Laufzeitgrenze ist kein Thema — Hobby erlaubt 300 s je Funktion, die Suche braucht im schlechtesten Fall 20 s. (2) **Das Skript `/_vercel/insights/script.js` antwortet mit 404, solange Web Analytics im Dashboard nicht eingeschaltet ist.** Der `<script>`-Tag steht im HTML, gezählt wird trotzdem nichts. Wer nur ins HTML schaut, hält es für erledigt.


### 2.3

**2.3 Impressum, Datenschutzerklärung, Affiliate-Hinweis.** *Erledigt 2026-09-08: `/contact` und `/privacy` stehen, aus `IMPRINT_*` gespeist, in der Fußzeile verlinkt; der Datenschutztext beschreibt genau das, was der Code tut, je Betriebsmodus. Kein Cookie-Banner nötig. **Der Affiliate-Hinweis fehlt bewusst** — im Hobby-Modus wäre er falsch; er gehört zum Umschalttag. Grundlage: [docs/recht-hobbyseite.md](recht-hobbyseite.md).* Ursprünglicher Punkt: als Seiten mit Links in der Fußzeile (Angaben aus 0.4). Inhalt der Datenschutzerklärung: Hosting und IP-Adressen, Vercel Analytics, Cover-Bilder von Drittservern (Open Library, Google), localStorage und Cookie `market`, die Klickzählung ohne jede Kennung (SPEC F5), ggf. Drittlandtransfer (Vercel ist im EU-US Data Privacy Framework). Generator: e-recht24 oder IHK. Kein Cookie-Banner nötig, solange nur Vercel Analytics läuft. **Mindestinhalt und die Tabelle, was die Seite tatsächlich verarbeitet, stehen seit 2026-09-08 in [docs/recht-hobbyseite.md](recht-hobbyseite.md) §3; dort auch, dass `beforeSend` den Suchbegriff aus den Analytics-URLs nehmen soll.** Amazon verlangt für den Affiliate-Hinweis einen konkreten Wortlaut (Phase 4).


### 2.5

**2.5 Search Console und Bing Webmaster Tools ab Tag 1**, Sitemap einreichen. *Dazu (Recherche 2026-09-12): den Core-Web-Vitals-Bericht der Search Console lesen — die ersten Felddaten von echten Geräten, die diese Seite je hatte; Laborwerte zählen nicht ([Best Practices](docs/best-practices-2026-09-12.md) A1).* **Stand 2026-10-04, 06:40–07:05 MESZ — eingerichtet, wartet auf Google** (Julians Prompt aus dem Chat, in seinem Chrome): **Search Console** — Property vom Typ *Domain* `buyitscovers.com`, bestätigt per DNS-TXT `google-site-verification=…` auf `@` bei INWX, beim ersten Versuch (Googles Resolver sah den Eintrag sofort). Sitemap `https://buyitscovers.com/sitemap.xml` gesendet; Status direkt danach und zehn Minuten später „Couldn't fetch", ohne „Last read" — Google hat noch nicht abgerufen; dieselbe Datei antwortet mit Googlebot-Kennung 200, `application/xml`, 148 KB, 875 Adressen, alle auf `buyitscovers.com`, robots.txt erlaubt sie. **URL-Prüfung** für `/`, `/book/OL1168083W`, `/collections/sf-masterworks`, `/book/OL1168083W/decades`: je „URL is not on Google — URL is unknown to Google" (neue Domain), Live-Test je „URL is available to Google / Page can be indexed", Crawl und Indexierung erlaubt, nutzerdeklarierte kanonische URL = geprüfte URL; „URL has no enhancements" (das Book-JSON-LD ist kein Rich-Result-Typ der Search Console); **Indexierung für alle vier beantragt**. Keine Property für Nebendomains oder `vercel.app`, nichts unter „Adressänderung". **Bing Webmaster Tools** — angemeldet mit Julians Google-Konto, „Import from Google Search Console" (Lesezugriff `webmasters.readonly`): eine Website gefunden und importiert, damit bestätigt; die Sitemap kam **nicht** mit (Sitemaps-Zahl 0, weil Google sie noch nicht gelesen hatte), deshalb in Bing von Hand eingereicht: Status „Processing". Am 2026-10-04 kam Bings Willkommensmail („We noticed that you recently verified https://buyitscovers.com/") — die Bestätigung ist damit auch von Bing aus belegt. **Abhaken, wenn** die Search Console für die Sitemap „Success" und „Discovered pages" zeigt; steht dort nach zwei Tagen noch „Couldn't fetch", einmal neu einreichen. *Früherer Stand 2026-10-03* (Julian: „was ist mit punkt 2.5"): **nicht angefangen**, und der Teil, der Minuten kostet, hängt nicht am DNS. (1) **Jetzt, unabhängig vom A-Eintrag:** in der Search Console eine *Domain-Property* `buyitscovers.com` anlegen; Google zeigt einen TXT-Eintrag (`google-site-verification=…`), der in **derselben INWX-Sitzung** wie die A-Einträge aus 2.2 auf `@` gesetzt wird — die Bestätigung braucht nur den TXT, nicht die Seite. Die Domain-Property deckt `www`, `http` und alle Pfade ab; eine Property für `beautifulcovers.vercel.app` ist unnötig, die Adresse leitet nach 2.15 Schritt 3 um. (2) **Erst wenn `https://buyitscovers.com` antwortet:** Sitemap `https://buyitscovers.com/sitemap.xml` einreichen (vorher scheitert der Abruf und Google merkt sich den Fehler), drei Buchseiten per URL-Prüfung anfordern (*Nineteen Eighty-Four*, *The Great Gatsby*, eine Sammlung). (3) **Bing Webmaster Tools:** „Import from Google Search Console" — ein Klick, übernimmt Property und Sitemap. (4) **Was danach zu sehen ist:** Indexierung in Tagen, Suchanfragen und Positionen nach zwei bis drei Wochen; der Core-Web-Vitals-Bericht braucht 28 Tage Chrome-Felddaten und genug Besuche, er wird lange „nicht genügend Daten" zeigen — das ist kein Fehler. Julian, 15 Minuten plus die Sitemap nach dem DNS.

*Abgeschlossen 2026-10-04: Google las die Sitemap noch am selben Tag („Success", 875 gefundene Seiten).*

---

## Phase 4 — Geld

### 4.6

**4.6 Werberegeln in die Spec.** *Erledigt 2026-09-08 als **E19**, nach Julians Entscheidung: kein von Hand verkaufter oder belegter Platz; ein Platz nur, wenn ein Marktplatz ihn automatisch füllt.* Die Regeln: höchstens ein Platz je Seite, außerhalb von Wand, Ergebnis und Händlerliste; automatisch gefüllt; keine Kennung des Lesers, sonst kein Platz; gekennzeichnet; Kategorien ausschließbar; niemand zahlt mit Funktion. Ausführlich in [PLAN-4-einnahmen.md](plans/PLAN-4-einnahmen.md) §4.


---

## Phase 6 — Qualität

### 6.1

**6.1 Gleichnamige Ableitungen und Sekundärliteratur nach hinten. [T12]** *Erledigt 2026-09-08. Vier Regeln statt einer: „in N acts / a play / an opera" in `MARKED_DERIVATIVE`; ein Titel, der auf „notes" endet, als Sekundärliteratur; der Zweitautor-Vergleich zusätzlich über den **Open-Library-Autorenschlüssel**, was den Übersetzer-Datensatz fängt, dessen Name anders transkribiert ist; und `SAME_TITLE_EDITION_RATIO` = 30 für ein Werk, das den Titel eines viel größeren mit anderem Erstautor trägt. **Über 15 Suchen gemessen: 7 verbessert, 8 unverändert, keine verschlechtert** — nur ein erster Treffer änderte sich überhaupt, und es war der falsche (`alice in wonderland`). Die Schwelle ist abgelesen, nicht gewählt: Fenster 17–65, weil der Katz-Datensatz bei 65x fallen und Lars Myttings* Norwegian Wood *bei 12x bleiben muss. Zwei Annahmen dieses Punktes hat die Messung widerlegt — die Leserzahl trennt nicht (die Bühnenfassung hat 1.010 Leser gegen 2.307), und der Autorenschlüssel taugt nicht als Schutz, weil derselbe Mensch mehrere trägt. **Nebenbei gemessen und behoben:** `notes on` hielt Zoë Hellers Roman* Notes on a Scandal *für einen Studienführer und drückte ihn bei der Suche nach seinem eigenen Titel auf Platz 4; jetzt Platz 1. Alles in der [Historie](history.md).*

**Offen geblieben, und bewusst nicht im Ranking gelöst:** steht der Hauptdatensatz unter einem fremdsprachigen Titel, fehlt der Sekundärliteratur das gleichnamige große Werk, gegen das sie gemessen werden könnte — bei `crime and punishment` steht Harold Blooms Band deshalb auf Platz 2, denn der Roman ist als «Преступление и наказание» geführt und sein englischer Datensatz hat nur 19 Ausgaben. **Dieselbe Wurzel wie 6.13 und 6.15**, dort zu lösen. Ebenfalls offen: `klara and the sun` hat auf Platz 2 ein Werk ohne jede Titel- oder Autorenbeziehung zur Anfrage, das allein von seiner Leserzahl lebt; die Regel dagegen wurde geprüft und **verworfen**, weil sie bei `crime and punishment` und `die verwandlung` den richtigen Treffer von Platz 1 gelöscht hätte.

<details><summary>Der ursprüngliche Befund</summary> Die Regel aus Schritt 10 greift nicht, wenn eine Ableitung denselben Titel trägt und einen eigenen Erstautor hat. Gemessen: `alice in wonderland` liefert „Alice in Wonderland in Five Acts“ (eine Ausgabe, Bühnenfassung) vor Carrolls Original mit 3.547 Ausgaben; bei `the great gatsby` sind elf von fünfzehn Karten Bücher über Gatsby, auf Platz 2 eine Penguin-Critical-Study von Stephen Matterson; `klara and the sun` hat auf Platz 2 „Alice's Adventures in Wonderland“. Zehn andere Suchen lagen richtig, das Ranking ist also nicht kaputt, nur blind für diesen Fall.

**Am 2026-09-08 nachgemessen, und der Fall ist enger zu fassen als gedacht.** `alice in wonderland` liefert weiterhin „Alice in Wonderland in Five Acts" mit **einer** Ausgabe auf Platz 1, vor Carrolls Original mit 3.547 — aber die Bühnenfassung ist dort **unter Lewis Carroll selbst** geführt. Die Regel aus 6.1 „gleicher Titel, *anderer* Erstautor" greift also nicht, und `MARKED_DERIVATIVE` um „in five acts" zu ergänzen behandelt nur diesen einen Titel. Was in allen Fällen trägt, ist das **Ausgabenverhältnis bei gleichem normalisiertem Titel**, unabhängig vom Autor:

| Suche | Platz 2 (bzw. 1) | Ausgaben | gegen das größte Werk |
|---|---|---|---|
| `alice in wonderland` | Alice in Wonderland in Five Acts (Platz **1**) | 1 | 3.547× |
| `the great gatsby` | Stephen Matterson | 3 | 400× |
| `crime and punishment` | Michael R. Katz (Übersetzer) | 18 | 65× |

**Die Gegenprobe, die die Schwelle setzt:** Lars Myttings *Norwegian Wood* ist ein eigenes Buch und liegt bei rund einem Zwölftel von Murakami. Ein Faktor irgendwo zwischen **25 und 50** trennt die drei Zeilen oben von Mytting; welcher, ist zu messen und nicht zu raten. Ebenfalls neu gesehen: „Crime and Punishment Notes" (Cliffs Notes, 8 Ausgaben) steht auf Platz 3, `SECONDARY_LITERATURE` erkennt „Notes" also nicht.

Der entscheidende Vergleich liegt im `RankContext` schon vor: gleicher normalisierter Titel, **anderer** Erstautor, ein Bruchteil der Ausgaben des größten Werks im selben Ergebnis. `MARKED_DERIVATIVE` um „in N acts“, „a play“, „an opera“ ergänzen. Vorsicht bei echten Namensgleichheiten (Lars Myttings *Norwegian Wood* ist ein eigenes Buch, kein Ableger von Murakami) — deshalb muss die Ausgabenzahl mit hineinspielen, nicht nur der Titel. Vorher die zehn Suchen aus dem Durchklick als Regressionsschutz festhalten.

</details>


### 6.10

**6.10 „Cover, die so aussehen wie dieses".** (Julian, 2026-09-07.) *Erledigt 2026-09-08 nach [PLAN-speicher](plans/PLAN-speicher.md) Variante A. Erst über 50 Bücher, auf Julians Wunsch am selben Tag auf **100** erweitert (Branch `cover-index`).* **Am 2026-09-09 auf alle kuratierten Werke erweitert** und um `indexSignatures` ergänzt, damit eine serverseitig gerenderte Seite falten kann, ohne ein einziges Bild zu holen (5.4a).
- **Dabei die Schwellenfrage gemessen und verneint** ([lab/fold](../lab/fold/README.md), aus Julians Beobachtung, es seien oft gleiche Cover mit einer anderen Grundfarbe des Scans). Die Beobachtung stimmt, aber kein Maß trennt gleiche von verschiedenen Gestaltungen: nicht ein höherer Abstand, nicht Autokontrast oder Histogrammausgleich, nicht ein 16×16- oder 32×32-Raster, nicht eine Farbschranke, und eine Rauschmaske über den Bits macht es schlechter. Die 8 bleibt; oberhalb entscheidet weiter die Metadatenlage. **Offen** bleibt ein Deskriptor, der Gestaltung von Motivähnlichkeit trennt — wer das angeht, labelt erst mehr als 17 Paare.

**Ergebnis:** `data/cover-index.json` — 100 Werke, **10.362 Cover, 757 KB** — wird von `scripts/build-cover-index.ts` erzeugt und mitcommittet; `lib/coverindex.ts` liest ihn einmal beim Modulstart in typisierte Arrays, `/api/similar/[coverId]` beantwortet daraus eine Anfrage ohne einen einzigen externen Aufruf, und **direkt unter dem gewählten Cover** stehen unter „Looks like this" bis zu drei Cover **anderer** Bücher, je Buch nur eines. Am Fuß der Seitenleiste, wo die Reihe zuerst stand, fand sie niemand; die About-Seite erklärt sie jetzt ausführlich und nennt das Baudatum. Die Signatur trägt dafür neu **Sättigung und ein 16-Eimer-Farbhistogramm** (`lib/imagehash.ts`), berechnet im selben Durchlauf wie der dHash und nur dort, wo sie gebraucht wird — die Seitenantworten wachsen nicht.

**Die Schwelle wurde erlaufen, nicht ausgerechnet, und das war nötig.** Der erste Entwurf mischte Struktur und Farbe zu einer Zahl und ließ alles unter 0,45 durch. Gemessen an 58.000 zufälligen Coverpaaren aus verschiedenen Büchern liegt der Median aber bei 0,51 Farbe und 0,48 Struktur — die Schwelle ließ **100 % aller Cover** einen Nachbarn finden, und beim Ansehen war in vier von sechs Stichproben nur Rauschen. Jetzt sind es zwei **Tore** (Farbe ≤ 0,055, Struktur ≤ 0,28), gesetzt nach dem, was beim Hinsehen standhält: **17 % der Cover haben bei 100 Werken überhaupt einen Nachbarn** (bei 50 waren es 11 %), und diese Paare überzeugen — das cremefarbene Gallimard-*1984* findet den cremefarbenen Gallimard-*Camus*, der braune Leineneinband findet *Brave New World* und *Ulysses* im selben Ton, das dunkelblaue Voyager-*Neuromancer* findet drei dunkelblaue Bände. Die meisten Cover zeigen gar keine Reihe, und das ist für eine Fundsache das richtige Verhalten.

**Zwei Dinge, die der Lauf über die Daten gelernt hat.** Open Library ließ im ersten Durchgang **neun von fünfzig Werken** an je einem Timeout scheitern; mit drei Versuchen je Seite und dem Behalten dessen, was vor dem Abbruch da war, fiel im zweiten Durchgang **kein einziges** aus. Und der Index wiegt 73 Byte je Cover, also etwa wie geplant — aber mit 112 Covern je Werk statt der veranschlagten 50, sodass 500 Werke eher **4 MB** ergäben als 1,8. Das liegt nah an der Grenze aus PLAN-speicher §3.6, ab der SQLite der nächste Schritt wäre.

**Was jetzt daran hängt und billiger geworden ist:** 6.9 (mehr von diesem Autor) und 5.1 (die Sitemap-Liste) lesen denselben Index nur anders; `data/index-works.json` mit den 50 Werken ist der erste Zuschnitt der Liste aus 5.1.


### 6.10a

**6.10a Ein einzelnes „Looks like this" wird zur unscharfen Riesenkachel.** *Erledigt 2026-09-09: drei feste Spalten statt `flex-1`, und das Bild kommt als `-M` (180 px) statt `-S` (~45 px). **Gemessen bei 1440 × 900:** die Kachel eines einzelnen Treffers ist jetzt **118 px** breit in einer 373 px breiten Spalte — vorher die volle Spaltenbreite. Der Titel unter der Kachel war entgegen der ersten Vermutung immer da (live gesehen: „Cien años de soledad“, genau der Treffer aus dem Screenshot); er ging im unscharfen Bild unter.* (Julian, 2026-09-09, mit Screenshot von *Beloved*.) Die Reihe soll bis zu drei kleine Cover zeigen. Findet der Index **eines**, füllt es die ganze Spaltenbreite — bei 1440 px rund 370 px — und ist dabei sichtbar verwaschen.

**Ursache, im Code nachgesehen und nicht vermutet**, zwei Dinge, die einzeln harmlos sind:
- `SimilarCovers` in `components/BookDetail.tsx` gibt jedem `<li>` ein `min-w-0 flex-1`. Bei drei Treffern ist das ein Drittel, bei einem die volle Breite. Es gibt keine Obergrenze.
- `CoverImage` läuft mit `unoptimized`, das `sizes="80px"` ist also nur eine Angabe an den Browser und ändert die geladene Datei nicht: geladen wird `urlSmall`, Open Librarys `-S.jpg` mit rund 80 px Breite. Auf ein Drittel der Spalte passt das, auf die ganze nicht.

**Zu tun:** die Kachelbreite festhalten statt sie verteilen zu lassen (ein Raster mit drei Spalten, in dem eine einzelne Kachel links steht, statt `flex-1`), und bei größerer Darstellung `url` statt `urlSmall` nehmen. Eine halbe Stunde. **Gleich mitprüfen:** ob unter der Kachel der Titel steht — im Screenshot ist keiner zu sehen, obwohl die Komponente eine Zeile rendert.

**Zweiter Befund aus demselben Screenshot — Ursache gesucht, nicht gefunden, und die naheliegende Vermutung widerlegt.** Die Spalte zeigte über der Reihe ein leeres Coverfeld und **gar keinen Ausgaben-Block**: kein Verlag, keine ISBN, keine Händler. Das passiert, wenn die `editionIds` des gewählten Covers auf keine geladene Ausgabe zeigen. Am 2026-09-09 dazu gemessen:

| Geprüft | Ergebnis |
|---|---|
| Cover ohne auflösbare Ausgabe, alle fünf Seiten von *Beloved* | **0** von 66 Covern bei 51 Ausgaben |
| Die Cover, die die ISBN-Nachschau nachträglich einsetzt (F2.8) | Können es nicht sein: `useIsbnCovers` überspringt jedes Cover, dem keine Ausgabe zugeordnet ist (`if (editionIds.length === 0) continue`) |
| 14 Cover von *Beloved* im Browser durchgeklickt | Der Ausgaben-Block erschien **jedes Mal** |

Bleibt offen. Der Screenshot trägt die Vercel-Leiste, stammt also vermutlich von der **ausgelieferten** Seite, die den Stand vor dem 2026-09-09 fährt; dann wäre es möglicherweise schon behoben. Wer den Fehler wiedersieht, hält fest: welches Werk, welches Cover, und ob die Seite noch lud.


### 6.14

**6.14 Ein gefaltetes Cover ist nirgends zu sehen.** *Erledigt 2026-09-09, über die Seitenleiste statt über das „+N“ — das Abzeichen bleibt Zierde, weil es auf dem Telefon kein Hover gibt. Unter dem großen Cover steht **„The same cover, N scans“**: alle Scans desselben Motivs als kleine Kacheln, der Vertreter zuerst, die gewählte mit Ring, ein Klick tauscht das große Bild. Die URLs werden aus den Cover-IDs neu gebaut (`coverUrlFor`), es musste nichts durchs Modell getragen werden. Die Zeile "Image from ..." nennt jetzt die Quelle **des gezeigten Scans** — live geprüft an *Gatsby*, wo ein Google-Cover in ein Open-Library-Cover gefaltet ist und die Zeile beim Umschalten von „Open Library“ auf „Google Books“ wechselt.*

***Dabei ist Julians Sortierfrage erst wirklich gelöst worden.*** Beim Bauen fiel auf, dass die Kachel nach dem Falten Drucke nennt, die den gezeigten Scan nie trugen — `foldDuplicateCovers` hängt die Ausgaben der Mitglieder an den Vertreter. `buildWall` merkt sich deshalb, **wer welchen Scan vor dem Falten trug**, und `orderEditionsForMarket` stellt diesen Druck nach vorn. **Das war nötig, weil das Verdikt allein den Fall aus Julians Screenshot nicht löst:** die gefaltete Kachel von *Beloved* trägt Vintage International 2025 und 2004, und **beide Datensätze führen dieselbe ISBN** 9781400033416 — gleiches Verdikt, also entschied wieder das Jahr. Jetzt folgt der führende Druck dem Bild: einen anderen Scan anklicken, und 2004 rückt mit eigener ISBN und eigenen Links nach vorn (live gemessen).

(Beim Nachgehen von 6.13 am 2026-09-08 gefunden.) Das „+N" auf einer Kachel ist `pointer-events-none`, also reine Zierde; die Seitenleiste nennt die Faltung nur als Text („· 1 duplicate scan folded"); und `selectCoverFrom` löst einen Link, der die ID eines gefalteten Covers trägt, auf dessen **Vertreter** auf. Es gibt keinen Weg, ein gefaltetes Bild anzusehen. *(Am 2026-09-09 nachgesehen: das Abzeichen ist `components/CoverGallery.tsx:103`, ein `pointer-events-none`-Span, dessen einzige Auskunft ein `title`-Attribut ist — auf dem Telefon also gar keine.)*

Bei *Ansichten eines Clowns* trifft das die beiden dtv-Fassungen der Zeichnung mit der Gitarre (1967 und 1984, Bilddistanz 6): dieselbe Gestaltung, aber sichtbar verschieden gedruckt — cremefarbener gegen weißen Grund, anderer Anschnitt. Eine davon ist unsichtbar.

**Das widerspricht E16**, wo festgehalten ist, dass ein Cover nie gelöscht wird, weil es leer aussieht, sondern nur ans Ende sortiert — ein Fehlurteil soll eine Position kosten, kein Cover. Das Falten tut aus einem anderen Grund genau das, was E16 verbietet. Falten bleibt auf der Wand richtig (sonst besteht Gatsby aus 293 fast gleichen Kacheln), aber es muss umkehrbar sein: das „+N" anklickbar machen, oder die Seitenleiste zeigt die gefalteten Fassungen als kleine Kacheln unter dem gewählten Cover — dieselbe Bauform wie „Looks like this". Ein bis zwei Stunden.


### 6.18

**6.18 Eine kleine Kuratier-App zum Durchklicken.** *Gebaut 2026-09-08 und seither in Benutzung: 100 Werke, davon rund zwei Drittel gewählt. Was noch daraus wird, ist 6.17 (Rotation) und 5.8 (Minispiel). **Seit dem 2026-09-09 schlägt sie auch vor**: `lab/curate/suggest.ts` sucht neue Bücher über die eigene Suche, deckelt auf zwei je Autor, wirft Bekanntes und Gestrichenes weg und schreibt fünfzig angereicherte Vorschläge (Ausgaben, Leser, Jahr) in `suggestions.json`; die App zeigt sie am Ende des Durchlaufs und holt ihre Cover erst beim Aufschlagen. Damit stehen 150 Werke im Werkzeug. Am selben Abend um vier Dinge erweitert: Werke, die der Cover-Index nicht kennt, dürfen dazu (`EXTRA_WORKS`, Cover einmal von Open Library geholt und zwischengespeichert — so kamen *The Garden of Eden* mit 7 Covern, *East of Eden* mit 78 und *Stoner* mit 54 hinein), und ein Knopf **„aus der Liste streichen"** nimmt ein Buch dauerhaft aus dem Durchlauf und von der Startseite, im Unterschied zu „überspringen", das es für später behält. Dazu eine Liste am Fuß der Seite, über die man zu jedem angesehenen Buch zurückspringt. **Seit dem 2026-09-08 spät hat die App eine zweite Ansicht „Reihenfolge"** (Julian: „ich will die Reihenfolge durch Drag and Drop bestimmen und nebendran Dreierreihen (mobil) und Sechserreihen (Desktop) sehen, damit ich die Wirkung sehe"): links das Sechser-Raster zum Ziehen, rechts das Dreier-Raster des Telefons, beide in derselben Reihenfolge, mit einer Linie nach der achtzehnten Kachel. **Die Reihenfolge der Datei ist die Reihenfolge der Wand**, deshalb ist sie jetzt eigener Zustand im Werkzeug — vorher hätte die nächste Wahl eine von Hand gelegte Anordnung wieder überschrieben.* (Julian, 2026-09-08: „ich will gute Cover für alle 100 festlegen können, für Lolita z. B. das aus dem Screenshot. Kannst du eine lokale Mini-App erstellen, in der ich mich da schnell durchklicken kann?") Läuft lokal unter `lab/curate/`, wird nie ausgeliefert.

**Warum das schnell geht:** die Cover kommen aus `data/cover-index.json` — 10.362 Stück für die 100 Werke, mit ihren IDs; die Bilder lädt der Browser direkt von Open Library. Kein Netz für die Liste, keine Google-Anfrage, kein Kontingent.

**Was die App können muss:** ein Werk je Bildschirm, alle seine Cover als Raster, Klick wählt und springt weiter; Tastatur (Pfeile, Enter); ein Feld für das Erstausgabejahr, vorbelegt mit Open Librarys Wert und **markiert, wenn die Lücken-Regel aus 6.16 anschlägt**; Fortschritt sichtbar; jederzeit unterbrechbar, weil `data/curated.json` nach jeder Wahl geschrieben wird. Ein halber Tag, Claude.


### 6.19

**6.19 Ein Ladebildschirm für die Suche — und der der Cover-Wand, der auf dem Telefon nicht passte.** *Erledigt 2026-09-09 (Julian: „lass uns beide Ladebildschirme angehen, und zwar sowohl für Desktop als auch Mobile").*

**Zwei Messungen standen am Anfang, beide auf einem Telefon:**

| Gemessen | |
|---|---|
| Der Cover-Fächer der Wand | die vier Kacheln liefen von **−96 px bis 471 px** in einem 459 px breiten Fenster: die erste angeschnitten, die letzte über dem Rand, die Seite scrollte seitlich |
| Die ersten Sekunden einer Werkseite über einen Link von außen | **völlig leer**, nur „Collecting covers" unter einer leeren Fläche — genau der Weg, den jeder Besucher aus einer Suchmaschine nimmt |
| Die Suche selbst | zehn graue Kästen, 1 bis 13 Sekunden lang |

**Gebaut wurde eine Antwort für alle drei:** `components/AssemblingWall.tsx`, eine kleine Wand aus Covern, die Kachel für Kachel erscheint — **drei je Reihe auf dem Telefon, sechs am Rechner**, also im Rhythmus der Wand, die dabei entsteht. Sie zeigt die Cover, **die die Startseite ohnehin schon geladen hat** (`WALL_WORKS`, Daumennagelgröße): kein neues Bild im Bündel, keine zusätzliche Anfrage auf dem üblichen Weg, nichts, was mit der Kuratierung auseinanderlaufen kann. Die Bewegung ist reines CSS, `prefers-reduced-motion` bekommt den Block ohne sie.

**Klein, gedimmt und ohne Titel — mit Absicht:** was jemand beim Warten sieht, darf nicht wie eine Antwort auf seine Suche aussehen (N12). Darunter steht, worauf gewartet wird („Looking for »east of eden« in Open Library").

**Der Fächer rechnet jetzt in Bildschirmbreiten** statt in festen Pixeln (`--stage-w`, `--spread` in `app/globals.css`): bei höchstens vier Kacheln bleibt ab 320 px Breite auf jeder Seite Luft, gemessen 16 px bei 320, 19 px bei 375, 22 px bei 430; ab 640 px sind die alten Werte wieder da. `overflow-x: clip` verhindert das seitliche Scrollen selbst dann, wenn die Rechnung eines Tages nicht mehr aufgeht.

**Das Riesenmosaik ist damit nicht verbraucht.** Der ursprüngliche Vorschlag (Julian: „wie sich langsam das Bild von Orwell aus seinen Editionen aufbaut") bleibt als Ausbau offen: er bräuchte ein vorgerechnetes Bild im Bündel und wirft die Rechtefrage aus 5.5 auf, weil ein Mosaik ein abgeleitetes Werk aus fremden Covern ist und nicht bloß deren Anzeige. Die jetzige Lösung kommt ohne beides aus; wenn das Mosaik kommt, ersetzt es die Kacheln in genau einer Komponente.


### 6.19a

**6.19a Das Mosaik als Ladebild.** *Erledigt 2026-09-09 als MVP (Julian: „die beiden Einwände können wir nach hinten schieben. baue, committe, merge und deploye dann einen mvp und halte in der roadmap fest was er kann und was nicht").*

**Was der MVP kann.** Die Suche wartet seit heute vor einem Mosaik: Vorschlag 3b, zwanzig Vorlagen in `public/loading`, eine je Sitzung. **Eine** JPEG-Datei (83–102 KB auf dem Telefon, 124–159 KB am Rechner) und ein Manifest von 2,3 KB; die Reihenfolgen rechnet der Browser aus der Helligkeitskarte (`lib/loading.ts`, ~1 ms), was das Manifest von 18 KB auf 2,3 drückt. Kein Cover wird einzeln geladen, keine fremde Anfrage, **null Google**. Gemessen: 0,19 ms JavaScript je Bild bei 1.440 Zellen, 19 ms zum Dekodieren, ein DOM-Knoten. Das Bild wird beim **ersten Tastendruck** geholt, das Feld bekommt seine Höhe aus dem Manifest, bevor die Datei da ist, `prefers-reduced-motion` bekommt das fertige Bild, und **solange oder falls das Bild fehlt, steht dort die Cover-Wand von vorher**. Neu in der Website: `lib/loading.ts` (rein, 17 Tests), `components/mosaicClearing.ts`, `components/MosaicLoader.tsx`, `scripts/build-loading-assets.ts`; die Bilder entstehen weiter in `lab/loading`. Spec: F1.6a, N11 um die gemerkte Vorlage ergänzt, Datenschutzseite ebenso.

**Was er nicht kann, und was bewusst offen bleibt:**

| Offen | |
|---|---|
| **Die Rechtefrage aus 5.5** | Ein Mosaik ist ein abgeleitetes Werk aus fremden Covern, kein bloßes Anzeigen. **Julian hat den Einwand am 2026-09-09 ausdrücklich zurückgestellt**, um den MVP zu sehen; die Frage ist damit nicht beantwortet, sondern vertagt. |
| **N12** | Ein großes Porträt neben einer Suche ist ein Bild mit einem Gegenstand. Der MVP setzt eine Zeile darunter („Mark Twain · made of 897 covers of 8 of their books"), aber Größe und Dimmung sind nicht mit dem Kopf entschieden, sondern übernommen. |
| **Nicht auf der Werkseite** | Die ersten Sekunden einer Werkseite zeigen weiter `AssemblingWall`; die Suche und die Jahrzehnte-Seite zeigen das Mosaik. |
| **4,56 MB im Repository** | 40 Dateien in `public/loading`. Hebel, falls das stört: weniger Vorlagen oder nur eine Größe. |
| **Nicht auf einem Telefon gemessen** | 0,19 ms je Bild sind auf einem Mac gemessen. Die ersten Bilder nach dem Dekodieren kosten das Zehnfache (2–3 ms), und das ist der Moment, den ein Telefon zeigen würde. |
| **Der Text ist englisch, die Namen sind es nicht** | Die Zeile unter dem Bild sagt „of their books" — geschlechtsneutral, aber hölzern. |

**Die Rotation ist zur Hälfte Autorinnen** (Julian, 2026-09-09: „nimm Jack Kerouac mit auf. Wir brauchen noch ein paar Heartthrobs in unserer Rotation. Und es sollten 50% Autorinnen sein"). Zehn und zehn: Twain, Dickens, Conan Doyle, Wilde, London, Stevenson, Tolstoi, Poe, Verne, **Kerouac** — Austen, Montgomery, Alcott, Shelley, Cather, Woolf, Emily Brontë, George Eliot, Wharton, Burnett. Acht Männer sind dafür in die Reserve gegangen (Wells, Carroll, Conrad, Whitman, Stoker, Kipling, Dumas, Hugo); `templates.json` führt 26 Reserven, davon genug Autorinnen, um die Hälfte zu halten.

**Kerouac hat genau ein gemeinfreies Porträt:** seine Musterungsaufnahme der US-Marine von 1943, gemeinfrei als Werk der US-Regierung. Alles andere auf Commons steht unter CC BY-SA, und ein abgeleitetes Werk daraus zöge eine Share-alike-Pflicht nach sich, die hier niemand will. Das Bild ist obendrein das beste: ein junges Gesicht mit hartem Kontrast, 144 Kacheln reichen dafür.

**Zwei Regeln haben sich beim Bauen der Frauen geändert.** Die **Mindestgröße eines Porträts** lag bei 500 px und war zu streng — das Raster ist 40 × 36, 300 px sind also acht Pixel je Zelle; die alte Schranke hatte Kafka, Katherine Mansfield, Willa Cather und Christina Rossetti grundlos aussortiert. Und **eine dünne Palette sieht man**: unter etwa 250 Covern wird das Gesicht weich, und das billigste Mittel dagegen ist nicht ein besseres Porträt, sondern **mehr Werke derselben Autorin** (`maxWorks` je Vorlage). Burnett 161 → 281 Kacheln, Cather 226 → 406, Wharton 82 → 431. Am dünnsten bleiben Emily Brontë (183; sie hat nur sechs Werke) und Burnett — die beiden weichsten Bilder der zwanzig.

**Und ein Fehler, der genau das war, was CLAUDE.md verbietet:** *George Eliots* Mosaik entstand aus **zwei** Covern. Unter einer Ratenbegrenzung lieferte die Cover-CDN die meisten Bilder nicht, `fetchAll` verschluckte jeden einzelnen Fehlschlag, und der Lauf meldete „101 covers, 1 designs" — was wie ein dünnes Buch aussieht und ein Ausfall war. Fehlende Bilder werden jetzt **gezählt**, stehen in der Zeile je Werk, und ein Bau bricht ab, wenn weniger als die Hälfte ankommt: „that is an outage, not a palette". Edith Wharton ist beim ersten Versuch genau daran gescheitert und wurde danach neu gebaut.

**Drei Nachbesserungen und eine Bestandsaufnahme am 2026-09-10** (Julian: schneller, Übergänge prüfen, Zufall prüfen, und „mobile wurde bei mir die Animation nicht gezeigt sondern nur ein fertiges Mosaik").

**Die Animation läuft ein Viertel schneller**, 3 s statt 4. Weil das Einrasten mit `1 − (1 − p)²` gewichtet ist, passiert der sichtbare Teil ohnehin in der ersten Sekunde.

**Der Zufall war keiner.** Die Vorlage wurde **einmal je Sitzung** gewürfelt und gemerkt — das war Absicht (zwanzig Vorlagen und ein Wurf je Suche heißt neunzehn von zwanzig Suchen zahlen für eine Datei, die der Browser noch nie gesehen hat), aber nicht das, was Julian erwartete. Jetzt wird **bei jedem Anzeigen neu gewürfelt**, die zuletzt gezeigte ausgeschlossen, damit der Wechsel sichtbar ist. Gemessen an fünf Suchen hintereinander: vier verschiedene Bilder geholt, keines doppelt. Der Preis steht dabei: wer zehnmal sucht, zahlt für bis zu zehn Bilder à ~90 KB statt für eines — jedes danach im Browser-Cache. Der `sessionStorage`-Eintrag ist damit weg, und N11 und die Datenschutzseite zählen wieder drei Dinge statt vier.

**Welcher Ladebildschirm wo erscheint** (geprüft am 2026-09-10):

| Übergang | Was wartet |
|---|---|
| Startseite → Suchergebnis | **Mosaik** (`BookGrid` → `GridSkeleton`) |
| Ergebnis → Werkseite, mit Vorschau aus der Karte | **Cover-Fächer** (`LoadingStage`) — die Karte hat ein Cover mitgegeben, das ist die bessere Auskunft |
| Werkseite direkt von außen aufgerufen | **Mosaik** (seit 2026-09-10; vorher die Cover-Wand) |
| Werkseite → Jahrzehnte-Seite | **Mosaik** (`decades/loading.tsx`) |
| Jahrzehnte-Seite → zurück zur Werkseite | **gar kein Ladebild** — die Wand steht sofort (repariert 2026-09-10, siehe unten) |
| Mosaik, solange die Datei unterwegs ist oder ausbleibt | **Cover-Wand** |
| Leere Startseite | Cover-Wand der Kuration (kein Ladezustand) |

**Der Rückweg von der Jahrzehnte-Seite war ein eigener Fehler** (Julian, 2026-09-10: „wenn ich von der decade wall zur cover wall zurückgehe, bekomme ich immer noch den Cover-Fächer"). Er zeigte nicht das falsche Bild, sondern überhaupt eines: gemessen erschien der Fächer nach 1 s und stand bis **5 s**, obwohl `useWorkPages` das Werk auf dem Rückweg vollständig aus dem Gedächtnis liefert und die Wand sofort gezeichnet werden könnte. `useLoadingScene` bestand trotzdem auf zwei Covern im Takt von 520 ms und fragte nie, ob überhaupt noch gewartet wird. **F2.12 versprach das seit jeher — „bei warmem Cache endet die Szene sofort" —, seit 2026-09-10 hält es.** Auf einer kalten Seite kann die Regel nicht greifen: dort sind die Cover lange bekannt, bevor Seite 0 gehasht ist. Die erste Vermutung — die Cover-Vorschau der Ergebniskarte liefere das Hero-Cover — war falsch und die darauf gebaute Änderung wurde zurückgenommen.

Damit wartet die Seite an **drei von vier** Stellen vor dem Mosaik; der Cover-Fächer bleibt nur dort, wo eine Karte ein Cover mitgegeben hat und die Seite also etwas über das gesuchte Buch zeigen kann statt über die Seite (Julian, 2026-09-10: „Werkseite von außen sollte ein Mosaik bekommen und Jahrzehnte-Seite → zurück auch").

**Unter `prefers-reduced-motion` atmet das fertige Bild** (Julian, 2026-09-10: „für reduced motion kann man vllt ein Pulsieren eines fertigen Mosaiks machen? Statt des Aufbaus"). Der Aufbau läuft auf diesem Weg nicht, und ein stehendes Bild sagt „fertig", während die Seite noch arbeitet; jetzt geht die Deckkraft in zweieinhalb Sekunden zwischen 0,7 und 1 hin und her, auf dem Compositor. **Eine bewusste Ausnahme** von der Regel in `globals.css`, die dort sonst jede Animation abschaltet: eine langsame Blende ist nicht die Bewegung, vor der die Einstellung schützen soll — nichts wandert, nichts skaliert —, und weil iOS sie auch im Stromsparmodus meldet, sind viele auf diesem Weg schlicht knapp bei Batterie, was eine Deckkraft-Animation nichts kostet.

**Nebenbei ein Fund über den Build:** eine von Hand geschriebene Regel für eine eigene Klasse in `globals.css` **landet nicht im ausgelieferten CSS** — die Regel direkt darunter schon, dieselbe Datei, dieselbe Ebene. Gemessen am 2026-09-10, zweimal mit Server-Neustart geprüft. Der Weg, der funktioniert, ist Tailwinds eigener: die Animation im `@theme` deklarieren und als `motion-reduce:animate-breathe` benutzen. Wer hier eine eigene Klasse anlegt, sollte nachsehen, ob sie ankommt.

**Zum Telefon: das ist vermutlich kein Fehler, sondern eine Einstellung.** `prefers-reduced-motion: reduce` bekommt das fertige Bild ohne Bewegung — so steht es in F1.6a —, und **iOS meldet `reduce` sowohl bei „Bewegung reduzieren" als auch im Stromsparmodus**. Das ist genau das beobachtete Verhalten. Zu prüfen am Gerät: Einstellungen → Bedienungshilfen → Bewegung, und der Batterie-Schalter. **Eine zweite Ursache war trotzdem möglich und ist behoben:** die Uhr der Animation startete, *bevor* die verwürfelte Wand gezeichnet war (1.440 Kacheln) und bevor die Seite ihr Layout hatte. Auf einem Telefon mit laufender Suche sind das ein paar hundert Millisekunden, die als Animation zählten, die niemand sah — und ein langer Hänger hätte genau ein fertiges Mosaik ergeben. Gezeichnet wird jetzt sofort, gezählt ab dem **ersten Bild**.

**Auch beim Wechsel von der Cover-Wand zur Jahrzehnte-Seite** (Julian, 2026-09-10: „baue den Ladebildschirm auch ein für das Laden beim Wechsel von Coverwall zu Decade Wall"). `app/book/[id]/decades/loading.tsx` zeigt statt der Cover-Wand das Mosaik. **Das ist die Wartezeit, für die es gebaut wurde:** eine Suche kommt weit öfter nach ein, zwei Sekunden zurück als nach zehn, die Animation wird dort also meist abgeschnitten — hier hat sie 4,5 bis 12,9 s, läuft durch und hält danach das fertige Gesicht. Wer vorher gesucht hat, sieht dieselbe Vorlage, weil die Wahl je Sitzung gilt; und weil `MosaicLoader` bis zum Eintreffen des Bildes ohnehin die Cover-Wand zeigt, ist der Weg dorthin unverändert.

**Nachgebessert nach dem ersten Deploy** (Julian, 2026-09-09): **„Looking for …" steht jetzt über dem Mosaik**, als Überschrift in der Display-Schrift — „dann ist niemand verwirrt". Erst lag die Zeile *auf* dem Bild, auf einem Grund in `--surface` bei 90 %; Julian am selben Abend: „der Ladetext sollte grafisch über dem Mosaik stehen, nicht als Overlay". Er hat recht — eine Zeile auf einem Mosaik braucht einen eigenen Grund und liest sich dann wie ein aufgeklebtes Etikett, während sie darüber gesetzt sagt, was die Seite gerade tut. Wer auf dem Bild zu sehen ist, steht weiterhin klein darunter.

**Ursprünglich (aus 6.19, offen).** Julians ursprünglicher Vorschlag: das Bild eines Autors, das sich langsam aus den Covern seiner Ausgaben aufbaut. `lab/mosaic` kann es bereits — ein erkennbares Gesicht aus 222 Covern, ohne Überblendung. **Zwei Dinge stehen davor:** ein vorgerechnetes Bild im Bündel (Sprite-Streifen oder Einzelbild mit Maske; Größe zu messen, das heutige PNG ist zu groß), und die Rechtefrage aus 5.5 — die Anzeige fremder Cover ist eine Sache, ein daraus abgeleitetes Werk als eigenes Seitenelement eine andere. Ersetzt bei Umsetzung die Kacheln in `AssemblingWall`, sonst nichts. (Julian, 2026-09-08: „wir brauchen noch eine Idee für einen Ladebildschirm der Buch-Suche, nicht dem der Coverwall. Vielleicht können wir eine Animation von den vorher erstellten Riesenmosaiken nehmen? Wie sich langsam das Bild von Orwell aus seinen Editionen aufbaut. Es darf aber clientseitig nicht zu ressourcenverbrauchend sein.") Heute wartet die Suche ohne Bild; die Cover-Wand hat ihre Ladeszene (`LoadingStage`), die Suche nicht — und sie ist die längste Wartezeit der Seite (1–13 s, ROADMAP 2.6).

**Das Material liegt fertig in `lab/mosaic`:** ein Photomosaik baut aus 222 Covern ein erkennbares Gesicht, ohne Überblendung, in unter 30 s Rechenzeit — offline, einmal.

**Vier Wege, nach Kosten im Browser sortiert** (zu messen, bevor einer gewählt wird):

| Weg | Was der Browser tut | Kosten |
|---|---|---|
| **Sprite-Streifen**, 16–24 vorgerechnete Stufen in einem WebP, per `background-position` durchgeschaltet | ein Bild dekodieren, eine CSS-Animation | am billigsten; Dateigröße zu messen |
| **Animiertes WebP/AVIF** | Dekodierung je Bild übernimmt der Browser | einfach, aber Dekodierlast läuft durch |
| **Canvas mit Kachelliste**: das Endbild als ein WebP, dazu eine kleine JSON-Zuordnung, Kacheln erscheinen einzeln | ein Bild plus wenige hundert `drawImage` | mittel, dafür beliebig lang und nie zweimal gleich |
| **Echte Cover als DOM-Kacheln** | hunderte Bildanfragen | **fällt weg** — das ist genau der Ressourcenverbrauch, den Julian ausschließt |

**Empfehlung: der Sprite-Streifen**, mit dem Canvas-Weg als Ausbau, falls die Animation zu kurz wirkt. Zwei Randbedingungen: `prefers-reduced-motion` schaltet auf das Endbild ohne Bewegung, und das Motiv darf nichts behaupten — ein Autorenporträt aus Covern ist ein Bild, kein Suchergebnis. **Anmerkung zum Motiv:** Orwell ist naheliegend, aber 1984 fliegt gerade aus der Liste (6.17); ein Motiv, das nicht an einem einzelnen Buch hängt, altert besser.

**Vorgearbeitet in `lab/loading/` am 2026-09-09** (Julian: „mach für einen zweiten Autoren drei Vorschläge für eine solche Animation") — [lab/loading/README.md](../lab/loading/README.md), Kontaktbogen `lab/loading/out/mark-twain-filmstrip.png`. Gebaut auf **Mark Twain**, 897 Cover aus seinen acht auflagenstärksten Büchern über ein gemeinfreies Porträt von 1907. Der Weg ist der Canvas-Weg, nicht der Sprite-Streifen: **ein JPEG plus ein Manifest**, aus dem sich jede der drei Animationen zeichnen lässt, statt vorgerechneter Stufen.

| | Was sie zeigt | Wenn die Suche sie abschneidet |
|---|---|---|
| **1 Rückzug** | die Kamera geht zurück, im letzten Drittel kippt die Wand in ein Gesicht | volles Bild, aber vor 60 % ohne Gesicht; läuft ganz auf dem Compositor |
| **2 Schwerste Zelle zuerst** | die Reihenfolge, in der das Mosaik gerechnet wurde: Extremwerte zuerst, das Gesicht steht bei 30 % als Schatten | sieht unfertig aus, weil es das ist |
| **3 Umsortieren** | die Wand steht sofort, aber falsch sortiert und gedimmt; eine Diagonale sortiert sie, das Gesicht fällt aus dem Rauschen | volles Bild, aber die Front bleibt als halbfertige Kante stehen |
| **3b Das Rauschen klärt sich** | dieselbe Wand ohne Welle: zufällige Reihenfolge, und die Dämpfung hebt sich mit — nichts läuft von einer Seite zur anderen | **volles Bild zu jedem Zeitpunkt, und nichts bleibt sichtbar unfertig** |

**Empfehlung aus dem Experiment: 3b** (nachgereicht am selben Tag auf Julians Rückfrage „weniger Kante im Effekt, sondern ein langsames Klären des Rauschens"), weil der häufigste Fall nicht das Ende der Animation ist, sondern ihr Abbruch nach ein bis zwei Sekunden — und eine eingefrorene Diagonale sieht halbfertig aus, ein leicht verrauschtes Bild nicht.

**Gemessen** (40 × 37 Zellen, 480 px, Browser-Pane auf dem Mac, nicht auf dem Telefon): **105 KB** als JPEG q60 — als PNG wären es 750 KB, als WebP 81 KB; 19 ms Laden und Dekodieren; **0,16 ms JavaScript je Bild** (3b: 0,29 ms, das teuerste der vier und noch immer unter 2 % des Budgets eines Bildes); vier DOM-Knoten für alle vier Felder. Damit ist die Größenfrage aus dem Absatz darüber beantwortet: **das heutige PNG ist zu groß, ein JPEG ist es nicht.**

**Vier Befunde, die vor einer Umsetzung zählen.** (a) **40 Spalten, nicht 24** — bei 24 ist die Kachel ein erkennbares Buch und das Gesicht weg. (b) Der **Untergrund entscheidet, welche Hälfte** man bei Nummer 2 zuerst sieht: auf hellem Grund die dunklen Zellen (Haar, Augen, Schultern), im Dunkelmodus die hellen. (c) Eine falsch sortierte Cover-Wand und eine richtig sortierte **sehen gleich aus** — Nummer 3 war unsichtbar, bis das Unsortierte gedimmt wurde; und bei gleichmäßiger Rate sieht das erste Drittel von 3b aus wie der Anfang, weshalb die Kacheln dort mit `1 − (1 − p)²` zuerst schnell und dann langsam einrasten. (d) **Ein zweiter Autor ist nicht austauschbar:** Twain sitzt bei mittlerem Abstand 470, Virginia Woolf bei 861, und ihr Gesicht ist in Ladebildgröße kaum zu lesen — 897 Kacheln gegen 335, und ein Foto mit echtem Schwarz und Weiß gegen ein weiches Porträt. **Ein Ladebild braucht mehr Kontrast als ein Plakat.**

**Zwanzig Vorlagen gebaut, am selben Tag** (Julian: „baue damit 20 Vorlagen, die als Ladebildschirm verwendet werden können, nimm Rücksicht auf die anderen Bedingungen bei mobile und desktop und darauf dass es schnell und flüssig bleiben muss und wenig Traffic produzieren sollte"). **`lab/loading/templates.json` ist eingecheckt, die Bilder nicht** — ein Bau ist ein Befehl, und 5 MB abgeleiteter Cover-Bilder haben im Repository nichts zu suchen, solange die Rechtefrage offen ist.

**Wie die zwanzig zustande kamen.** (1) Ein **gemeinfreies Porträt**, gefunden über Wikidata `P18` und geprüft am Lizenzfeld von Commons — Dateinamen zu raten funktioniert nicht: von 26 plausiblen Namen von Hand existierten zwei. Vier Autoren fielen heraus, weil ihr Porträt auf Commons kleiner als 500 px ist (Kafka, Dickinson, Brontë, Tschechow — alle vier berühmte Bilder, alle vier dort nur als Daumennagel). (2) Ein **Foto statt eines Gemäldes**, wo es die Wahl gab. (3) **Genug Ausgaben:** jeder der zwanzig hat acht Werke mit ihm als Erstautor, von 966 Ausgaben (Whitman) bis 12.431 (Dickens). (4) **Ein Kopf, kein Garten** — der einzige Schritt, der sich nicht automatisieren ließ: `portrait-sheet.ts` legt alle zwanzig Porträts auf einen Bogen und zeichnet den Rahmen ein, aus dem gebaut wird. Neun sind sitzende Halbfiguren, deren Kopf ein Fünftel des Bildes ausmacht; die haben von Hand einen Ausschnitt bekommen. Tolstoi ist der Extremfall: sitzend zwischen Bäumen, der Kopf ein Zwanzigstel.

**Womit alle zwanzig gebaut sind** (in `build-all.ts`, an einer Stelle): **40 Spalten**; **3:4 für jedes Bild**, damit das Feld beim Wechsel der Vorlage nicht die Form ändert und seine Höhe feststeht, bevor die Datei da ist; **480 und 640 px**, von denen immer nur eine geholt wird; **Qualität 50**; **Farbgewicht 0,15**.

**Was „schnell, flüssig und wenig Traffic" konkret hieß.** Eine Anfrage je Suche, nicht zwanzig: die Vorlage wird **einmal je Sitzung** gewürfelt und im `sessionStorage` gemerkt, sonst zieht neunzehn von zwanzig Suchen eine Datei, die der Browser noch nie gesehen hat. Die Größenwahl hat eine **Toleranz von 20 %** — ohne sie verlangt ein 260-px-Rahmen bei doppelter Pixeldichte 520 px und bekommt die 640er Datei, 60 % mehr Bytes für Pixel, auf die niemand zeigen kann. **Höchstens zwei Gerätepixel**, nie drei. Das Feld bekommt seine **Höhe aus dem Manifest**, bevor das Bild da ist. **Vorladen beim ersten Tastendruck**, nicht beim Absenden.

**Gemessen an den zwanzig.** Alle kommen auf dasselbe Raster, **40 × 36 = 1.440 Zellen**, weil der 3:4-Schnitt sie gleich formt — genau darum geht es, das Feld ändert sich beim Wechsel nicht. Zusammen sind sie **10.532 Cover aus 160 Werken**. Auf der Platte **4,56 MB** für alle vierzig Dateien; ein Leser holt **eine**, **83 bis 102 KB** auf dem Telefon, 124 bis 159 KB am Rechner. Ein Bau von zwanzig dauert **17 Minuten** kalt, 3,8 Minuten mit warmem Cover-Cache, und kostet **null Google-Anfragen**. Die Palette reicht von 146 Covern (Mary Shelley) bis 1.368 (Dickens) — und hört überraschend früh auf, eine Rolle zu spielen: Shelleys 146 tragen ein Gesicht.

**Der Befund, der beim Bauen am meisten wert war: die Passung entscheidet nichts.** Tolstois erstes Porträt — Prokudin-Gorskis Farbfoto von 1908 — saß bei einem mittleren Abstand von **285, dem zweitbesten der zwanzig, und zeigte kein Gesicht**: ein weiches altes Bild eines grauen Mannes vor grauen Bäumen, und das Mosaik traf jedes Grau davon. Mit Sass' Atelierporträt aus den 1880ern, Kontrast 63 statt 42, steht das Gesicht da. Aber Whitman hat den **niedrigsten** Kontrast aller zwanzig (35,8) und liest sich einwandfrei, weil sein Hell und Dunkel im Bart sitzt und Tolstois in einem Baum saß. Der Kontrastwert steht jetzt in der Tabelle und markiert vier der zwanzig — **er ist ein Grund hinzusehen, kein Urteil: er hatte in einem von fünf Fällen recht.**

**Offen bleibt außer der Rechtefrage ein Einwand aus N12:** ein großes Porträt von Mark Twain, während jemand *East of Eden* sucht, ist ein Bild mit einem Gegenstand — genau deshalb ist die heutige `AssemblingWall` klein, gedimmt und unbeschriftet. Größe, Dimmung und eine Zeile, die sagt, was das Bild ist, sind zu entscheiden, bevor das auf die Seite kommt.


### 6.20

**6.20 Die Teilen-Vorschau zeigt nicht das gewählte Cover.** *Erledigt 2026-09-09 über Weg (a): eine eigene Adresse `/book/<werk>/cover/<cover>` mit eigenem Vorschaubild, das dieses eine Cover groß zeigt statt des Vier-Cover-Mosaiks; Canonical zeigt auf die Werkseite zurück, damit nicht zwei Adressen um dieselbe Wand konkurrieren. **Die Detailseite bleibt statisch** — das war der Preis von Weg (b). Im Blättern bleibt `?cover=` die Quelle der Wahrheit, der Teilen-Knopf baut die Pfad-Adresse.* (Julian, 2026-09-08: „der Share-Button sollte die aktuelle Auswahl widerspiegeln.") **Nachgesehen: der Link tut es bereits** — `ShareButton` kopiert `window.location.href`, und die URL trägt seit jeher `?cover=…`. Falsch ist die **Vorschau**: `app/book/[id]/opengraph-image.tsx` bekommt nur `params`, nie die Query, und `generateMetadata` liest sie heute nicht. Geteilt wird also der richtige Link mit dem allgemeinen Vier-Cover-Mosaik darüber.

**Der Haken ist nicht der Code, sondern das Rendering.** Liest `generateMetadata` die Query, wird die Detailseite **dynamisch** — die ISR-Frist von 24 h fällt weg, jede Seite kostet wieder eine Funktion. Drei Wege: (a) eine eigene Route mit dem Cover im Pfad, die dieselbe Seite rendert und ihr eigenes OG-Bild hat (ISR bleibt, mehr Code); (b) `generateMetadata` mit `searchParams` und den Preis bezahlen (einfach, teuer); (c) so lassen und nur den Knopf ehrlich beschriften. Vorher messen, was eine dynamische Detailseite kostet.


### 6.21

**6.21 Teilen-Knöpfe für soziale Netze.** *Erledigt 2026-09-09: ein Menü hinter dem Teilen-Knopf mit Link kopieren, `navigator.share` auf dem Telefon, Pinterest, WhatsApp, Bluesky, X und E-Mail. **Alles reine Links** — kein fremdes Skript, kein Cookie, kein Banner, und kein Netzwerk erfährt von einem Leser, der nicht klickt. Pinterest steht vorn: eine Pinnwand aus Covern ist genau das, was diese Seite in einem fremden Haus wäre, und es ist das einzige Ziel, das das Bild selbst mitbekommt. **Der Knopf steht seit demselben Tag am Cover statt in der Kopfzeile** (Julian): am Rechner unter dem grossen Cover in der Seitenleiste, auf dem Telefon in der Peek-Leiste neben "Details"; ohne gewähltes Cover bleibt er in der Kopfzeile, sonst ließe sich das Buch selbst nicht mehr teilen.* (Julian, 2026-09-08: „lass uns Social-Media-Share-Buttons einfügen, die das Cover als Vorschau mitgeben, wenn man teilt. Spricht was dagegen?") **Dagegen spricht nichts, solange es Links bleiben und keine Widgets.** Die eingebetteten Knöpfe von Facebook, X und Co. laden fremde Skripte und setzen Cookies; das wäre das Ende von N11 und der Anfang eines Cookie-Banners. Eine schlichte Adresse (`.../intent/tweet?url=…`, `wa.me/?text=…`, `mailto:`) lädt nichts, setzt nichts und tut dasselbe. Auf dem Telefon kommt `navigator.share` dazu, das gar keinen Knopf je Netzwerk braucht.

**Zwei Dinge sind vorher zu klären:** die Vorschau zeigt erst dann das gewählte Cover, wenn 6.20 entschieden ist — vorher teilen die Knöpfe das Mosaik. Und das OG-Bild ist heute **914 KB**; das ist für WhatsApp und Signal an der oberen Kante, ein kleineres wäre besser. Rechte: die Vorschau trägt fremde Cover auf eine fremde Plattform, dieselbe Frage wie beim Clip (5.5) und beim Mosaik — für ein Vorschaubild eines Links ist das üblich und vertretbar, gehört aber notiert.


### 6.22

**6.22 Das Farbschema ändern.** *Erledigt 2026-09-09: Julian hat nach den Mockups das **sanftere Terrakotta** gewählt und die **ink-3-Korrektur** mitgenommen. Ausgeliefert: Akzent `#945138` hell und `#dbac94` dunkel (Farbwinkel unverändert 16, Sättigung 61 → 45, Helligkeit 43 → 40), `ink-3` `#746c62` und `#837b6f`. Grundfarbe, Schriften und alles Übrige unverändert — die Wand bleibt die Bühne. **Der Kontrast des Akzents steigt dabei von 4,56 auf 5,29**, `ink-3` von 3,28 / 4,14 auf 4,55 / 4,51. Beide Modi im Browser nachgesehen.*

***Damit das nicht wieder unbemerkt kaputtgeht:*** die Rechnung steht jetzt in `lib/contrast.ts`, und `lib/__tests__/contrast.test.ts` liest `app/globals.css` selbst und prüft **sechs Paare in beiden Modi** gegen AA — keine Kopie der Werte, weil genau das Auseinanderlaufen der Fehler war. Gegenprobe gemacht: mit dem alten `ink-3` fällt der Test. Die Kandidaten in `lab/palette/` bleiben stehen, „Vorher" zeigt den alten Stand samt seiner roten Zeile.*

*(Julian, 2026-09-09.)* Heute: warmes Papier `#f4f0e8` mit Off-Black, dunkel als warmes Schwarz `#131110`, eine Akzentfarbe Terrakotta `#b1502b` hell und `#e6a677` dunkel, Fraunces für Titel, Geist für die Oberfläche (SPEC §5). Die Tokens stehen an einer Stelle, in `app/globals.css` unter `@theme inline`; ein Wechsel ist also eine kleine Änderung, sobald entschieden ist, **was** sich ändern soll.

**Es geht vor allem um die Akzentfarbe** (Julian, 2026-09-09). Terrakotta `#b1502b` steht heute auf dem Suchknopf, den Sprach-Pillen, den Fokus-Ringen, den Links und dem Verdikt-Hinweis — es ist die einzige Farbe der Oberfläche und damit die einzige, die mit den Covern konkurriert. Wer sie ändert, ändert den Charakter der Seite; wer nur den Hintergrund ändert, ändert die Bühne.

**Zu klären, bevor etwas gebaut wird:** stört die Grundfarbe, der Akzent oder beides? Soll es wärmer, kälter, dunkler, ruhiger werden? Und vor allem — **die Wand ist der Grund für jede Farbentscheidung**: der Hintergrund steht hinter hunderten Covern in allen Farben, und je bunter er ist, desto mehr streitet er mit ihnen. Papierweiß war genau deshalb gewählt. Ein Vorschlag lässt sich billig zeigen: dieselbe Wand in drei Färbungen nebeneinander, entweder in der Kuratier-App oder als kleine Seite unter `lab/`.

**Was dabei nicht verhandelbar ist:** der Kontrast muss WCAG AA halten (die Verdikte und die Metadaten stehen heute in `ink-2` und `ink-3` auf Papier), und heller wie dunkler Modus müssen beide stimmen, weil `prefers-color-scheme` beide ausliefert.

**Mockups liegen seit dem 2026-09-09 in [`lab/palette/`](../lab/palette/README.md)** (Julian: „mache screenshot mockups für 6.22"). Kein Farbfeld-Vergleich, sondern **dieselbe Wand und dieselben Bedienelemente in jeder Färbung, hell und dunkel**, darunter je die Kontrasttabelle der Paare, die in der Oberfläche wirklich vorkommen. Vier Kandidaten, entschieden ist nichts:

| Kandidat | Was sich ändert | Was es kostet |
|---|---|---|
| **Heute · Terrakotta** | nichts, die Referenz | steht am nächsten an den Rot- und Ockertönen der Cover und konkurriert dort am ehesten mit ihnen |
| **Terrakotta, sanfter** (Julian, 2026-09-09: „baue ein sanfteres terrakotta") | `#945138` hell, `#dbac94` dunkel: Sättigung 61 → 45, Helligkeit 43 → 40, Farbwinkel unverändert bei 16 | nichts — im Gegenteil: der Kontrast steigt von **4,56 auf 5,29** |
| **Tinte** | gar keine Akzentfarbe; der Akzent ist dieselbe Tinte wie der Text | alle Farbe kommt von den Covern, was das Produktversprechen ist — aber Knöpfe und Fokusringe müssen ihre Sichtbarkeit aus Form holen, und die Seite wird strenger |
| **Indigo** | kühler Akzent auf demselben Papier | tritt hinter die Wand zurück, weil kein Cover dieses Blau trägt; verliert die Wärme, die Papier und Akzent heute gemeinsam erzeugen |
| **Olive** | gedämpfter Akzent **und** kühleres Papier — der einzige, der die Grundfarbe anfasst | die Wand wirkt kühler beleuchtet und die Cover wärmer; das Papier verliert seinen Charakter und nähert sich Weiß |

**Warum das sanftere Terrakotta zugleich dunkler ist, und das ist kein Geschmack:** das heutige `#b1502b` hält mit **4,56** nur knapp WCAG AA. Reines Entsättigen fällt darunter — gemessen: `#a85c40` 4,33, `#a1614a` 4,27, `#9d6552` 4,18. Weicher wird es also nur über die Helligkeit, und der Umweg bringt zum ersten Mal Reserve. Wer den Ton später noch weiter beruhigen will, muss ihn weiter abdunkeln, sonst wird aus dem Akzent ein Barrierefreiheitsfehler.

**Ein Befund beim Bauen der Mockups überholt die Farbfrage: `ink-3` verfehlt heute WCAG AA.** Gemessen 3,28 im hellen und 4,14 im dunklen Modus gegen die 4,5, die normaler Text braucht — und `ink-3` trägt die Metadatenzeilen und die Verdikt-Hinweise bei 11–12 px, die Ausnahme für großen Text greift also nicht. Die nächstliegenden bestehenden Werte sind `#746c62` (4,55) und `#837b6f` (4,51), kaum ein Schattenunterschied; deshalb ist es nie jemandem aufgefallen. **Das gehört korrigiert, welcher Akzent auch immer gewinnt.** Die drei Vorschläge tragen es bereits, „Heute" absichtlich nicht — sonst zeigte die Tabelle nicht, was ausgeliefert wird.

**Zu entscheiden bleibt Julians Wahl**; danach sind es neun Zeilen in `app/globals.css` unter `@theme inline` und ein eigener Commit.


### 6.28

**6.28 Ein Suchfeld in der Kopfzeile, auf jeder Seite.** *Erledigt 2026-09-10. Es steht auf Detailseite, Jahrzehnte-Seite, About, Kontakt, Datenschutz und 404 — nicht auf Startseite und Trefferliste, die ihr eigenes Feld haben (im HTML nachgezählt: dort 0 Felder in der Kopfzeile, überall sonst genau 1). **Ein einziges `<input>`:** auf breiten Schirmen per CSS sichtbar, auf dem Telefon öffnet die Lupe dasselbe Element über der Kopfzeile, mit „Cancel" daneben. Der Zurück-Link heißt jetzt **„Results"** bzw. **„Home"**. Der Sprachfilter wird mitgenommen (`/book/…?lang=de` → `/?q=dune&lang=de`), die letzte Suche landet in `recentSearches`.*

**Drei Dinge sind beim Bauen aufgefallen, alle drei erst in der Messung:**
- **`useSearchParams` hätte jede Seite mit diesem Feld aus dem statischen Rendern genommen** — der Build sagt es ausdrücklich („should be wrapped in a suspense boundary") und brach an `/about` ab. Der Sprachfilter wird jetzt beim Absenden aus `window.location` gelesen, was im Ereignishandler ohnehin sicher ist. About, Datenschutz, Kontakt und die Jahrzehnte-Seiten sind weiter statisch.
- **„Results" war zuerst an der Adresse festgemacht** (`href !== '/'`) und stand damit auch bei `?lang=de` ohne Query da, wo es gar keine Trefferliste gibt. Jetzt entscheidet die Query.
- **Der Cursor landete nicht im Feld:** ein `requestAnimationFrame` nach dem Tippen auf die Lupe feuert, solange das Feld noch `display: none` ist, und ein nicht dargestelltes Element nimmt keinen Fokus. Ein Effekt auf `open` läuft nach der Klasse.

*Ursprünglicher Punkt:* (Julian, 2026-09-09: „wenn man innerhalb einer buchseite, einer cover wall oder decade ist, muss es ganz oben in der leiste die suchleiste geben, damit man nicht erst zur startseite zurückwechseln muss vor einer neuen suche. spricht da was dagegen? auf mobil muss es vielleicht anders aussehen." *Der frühere Einzeiler „Sticky-Suchfeld auf dem Telefon" ist hierin aufgegangen.*)

**Dagegen spricht nichts Grundsätzliches, und ein Nebengewinn ist größer als der genannte Anlass:** `SiteHeader` ist bereits `sticky top-0`. Ein Feld dort ist also nicht nur ohne Umweg über die Startseite erreichbar, sondern **mitten aus einer Wand von 300 Covern heraus**, ohne hundert Reihen nach oben zu scrollen. Es bleibt außerdem während der Ladeszene bedienbar, weil die Kopfzeile durchgehend gerendert wird.

**Drei Dinge sind zu entscheiden, und eines davon ist ein echter Fund:**

1. **Der Zurück-Link heißt heute „‹ Search" — das geht dann nicht mehr.** Er führt zur *Trefferliste, aus der man kam, samt Query* (`backHrefFrom`), ein Suchfeld daneben fängt dagegen von vorn an. Zwei Bedienelemente, dasselbe Wort, verschiedene Wirkung: genau die Sorte stiller Doppeldeutigkeit, die 1.11 gerade bei „AbeBooks" beseitigt hat. Der Link muss umbenannt werden — „‹ Results" oder „‹ Back to results" —, sonst ist das Feld eine Verschlechterung.
2. **Auf dem Telefon passt es nicht daneben.** Bei 375 px trägt die Kopfzeile schon Zurück-Link, Wortmarke und Teilen-Knopf. Drei Wege: ein Lupensymbol, das das Feld über die Kopfzeile aufklappt; das Feld ersetzt auf inneren Seiten die Wortmarke; oder das Feld sitzt als zweite, ebenfalls angeheftete Zeile unter der Kopfzeile — das war der ursprüngliche Einzeiler. **Mitzudenken:** auf der Detailseite ist unten bereits die Peek-Leiste angeheftet (F2.11); mit einer zweiten Zeile oben hätte die Wand dann Möbel an beiden Rändern.
3. **Platz auf dem Rechner** ist da, sobald die Zeile „Covers, side by side." weicht — sie ist Zierde und unterhalb von `md` ohnehin ausgeblendet.

**Der Blocker ist weg:** **0.8** ist am 2026-09-10 von Julian am Gerät beantwortet — Enter sendet ab. Ein Feld auf jeder Seite vervielfacht also nichts Kaputtes mehr. *(Die restliche Tastaturprobe, 0.8a, betrifft Tab-Reihenfolge und Fokus-Ringe und hält diesen Punkt nicht auf; sie gehört aber mitgeprüft, sobald das Feld in der Kopfzeile steht — dort ist die Tab-Reihenfolge eine neue Frage.)* Der Preis an Client-Code ist dagegen klein: `SearchBar` ist eine Client-Komponente mit `useRecentSearches` (localStorage), und die Jahrzehnte-Seite hydriert wegen `CoverImage` ohnehin schon.

**Nicht mit hineinnehmen:** die Sprach-Pillen. Auf der Startseite gehören sie zum Feld, in einer Kopfzeile wären sie eine zweite Reihe für eine Einstellung, die auf einer Detailseite nichts tut. Ein halber Tag, Claude.

### 6.29

**6.29 Eine ISBN führt nicht zu ihrer Ausgabe.** *Erledigt 2026-09-10 (Weg 2).* (Julian, 2026-09-10: „mache eine klare Übersicht wie die Suche nach ISBN und nach Stichworten funktioniert für welche Fälle, damit wir dort die beste Lösung finden.") *Gemessen und aufgeschrieben in [docs/suche-isbn-und-stichwort.md](suche-isbn-und-stichwort.md), vierzehn Eingaben; Flussdiagramm als Artefakt.*
**Beim Bauen fiel eine Annahme des Befunds durch:** eine dem Katalog unbekannte ISBN ergibt nicht null Treffer, sondern eine Textsuche über die Ziffern — `9783161484100` liefert acht Bücher, angeführt von *Harry Potter*. Über acht ISBNs gemessen: fünf echte ergeben **exakt einen** Treffer, zwei gültige unbekannte acht und fünfzehn, eine null. Deshalb gilt im Code **genau ein Treffer = gefunden** — nur dann wird vorgewählt; bei mehr sagt die Seite, dass die Nummer nicht gefunden wurde, statt den Leser *Harry Potter* für sein Buch halten zu lassen (N12). Geprüft: `9780451524935` landet markiert auf „Signet Classic 1977", `OL1168083W` landet direkt auf der Werkseite.

**Der Befund:** Open Librarys allgemeine Suche erkennt ISBNs von sich aus — mit Bindestrichen, mit Leerzeichen, als ISBN-10 —, antwortet mit genau einem Treffer in 0,4 bis 0,6 s und kostet dieselbe eine Anfrage wie jede Suche. **Die Kette reißt danach:** die Karte verlinkt auf `/book/<id>?q=9780451524935`, die ISBN steht also noch in der Adresse und wird von niemandem gelesen. Wer eine bestimmte Ausgabe in der Hand hält, bekommt 224 Cover ohne Markierung.

**Vorgeschlagen (Weg 2 im Dokument):** die Form der Eingabe erkennen, bevor gesucht wird — `cleanIsbn` und `isbn10to13` liegen in `lib/normalize.ts`, eine Work-ID ist `/^OL\d+W$/`. Die Suche bleibt, wie sie ist; neu sind zwei Kanten: bei genau einem Treffer `?isbn=…` statt `?q=…`, und die Detailseite wählt das Cover der Ausgabe mit dieser ISBN vor. Eine eingefügte Work-ID führt direkt auf ihre Seite statt auf „No books found". **Keine zusätzliche Anfrage, kein Google-Kontingent.**

**Dazu die Wortwahl:** eine falsche Prüfziffer und eine dem Katalog unbekannte ISBN sehen heute beide wie „No books found" aus — ein Satz über die Welt, wo einer über die Eingabe gemeint ist (N12, verwandt mit 1.4).

**Offene Frage an Julian:** ob die Vorwahl auch dann greifen soll, wenn die Ausgabe jenseits der Ladegrenze liegt und deshalb nicht gefunden wird — dann bleibt die Wand unmarkiert, und die Seite darf nichts anderes behaupten.

### 1.12

**1.12 Ein zweiter Weg zum Urteil, wenn Google schweigt** — **Julian entscheidet.** (Julian, 2026-10-04, zur ISBN-Nachschau: „we need a backup way for this".) **Was das Urteil braucht:** das Bild, das der Verlag *heute* für die ISBN führt (`lookupIsbnOrThrow`, `lib/isbn.ts`, SPEC §9.2) — Google Books ist die einzige freie Quelle, die aus dem Datenfeed der Verlage schöpft; Open Library hält Scans, die Händler sind gesperrt (robots.txt, Amazons Bedingungen, §8.7). Geprüfte Alternativen: ein zweiter Google-Schlüssel oder Anfragen ohne Schlüssel umgehen das Kontingent und verstoßen gegen Googles Bedingungen; ISBNdb kostet monatlich; Amazons Bild-URLs nach ISBN sind undokumentiert und ohne PA-API verboten; DNB/BnF führen kein Verlagsbild je ISBN. **Es gibt keine zweite Quelle für dieselbe Aussage.** Was bleibt, in dieser Reihenfolge: (a) **mehr Kontingent** — der einzige echte Ersatz, hängt an 0.3 (bezahltes Konto, dann Erhöhung beantragen); (b) **weniger ausgeben** — die ISBN-Nachschau von 24 h auf 7 Tage cachen (SPEC N4 begründet 24 h mit „muss frisch sein“; ein Verlagswechsel des Covers ist ein Ereignis pro Jahrzehnt, eine Woche Verzug ist kein falsches Urteil), und keine Google-Anfrage im Sammlungs-Picker (siehe 6.88); (c) **ehrlich schweigen** — heute schon: `unavailable` mit eigenem Wortlaut, nie `unknown`; (d) **eine schwächere Aussage statt keiner**: Open Librarys ISBN-Datensatz (`/isbn/<isbn>.json`, 3 Anfragen/s, kein Tageskontingent) sagt, ob *der Katalog* ein anderes Cover zu dieser ISBN führt — ein eigener Status mit eigenem Satz in `lib/verdicts.ts` („Open Library lists a different cover for this ISBN; the publisher’s image could not be checked“), nie als Google-Urteil ausgegeben. (a)–(c) tun; ob (d) den Leser mehr verwirrt als hilft, ist Julians Frage.

### 1.11a

*Stand beim Abhaken am 2026-09-10; das Ergebnis steht in der Roadmap.*

**1.11a Bei einer lebenden ISBN soll der ISBN-Link führen, nicht die Verlagssuche.** (Julian, 2026-09-09, an einem Screenshot: „erklär mir warum die suche in abebooks … nach … schuster incorporated, also mit verlag geht statt über isbn.")

**Was passiert, und es ist so gebaut.** Der Fall im Screenshot: Markt **DE**, ISBN `9781439142677` — das ist `978-1`, also der englische Sprachraum, für den deutschen Markt somit `foreign`. In diesem Fall führen nach [PLAN-1.11](plans/PLAN-1.11-kauflinks-ux.md) §2.3 **AbeBooks und Booklooker als Titelsuche**, gebaut aus Titel, Autor, Verlag und Jahr (`searchLinksFor` setzt `tn`, `an`, `pn`, `yrl`/`yrh`), nicht aus der Nummer. Die Begründung dort: antiquarische Angebote tragen oft gar keine ISBN, und dann ist Titel + Verlag + Jahr die bessere Frage.

**Für diesen Fall ist die Begründung falsch, und das ist der Punkt.** Sie trägt für vergriffene Drucke. Hier steht daneben das Verdikt **`verified`** — der Verlag führt zu dieser Nummer aktuell genau dieses Bild, die ISBN ist also lebendig und katalogisiert. AbeBooks, eBay und Booklooker schlagen ISBNs international nach; „nicht mein Markt" heißt für einen Marktplatz nichts. Die Verlagssuche liefert dann alles von Simon & Schuster aus 2012 statt dieses einen Buchs — **unschärfer als der Link, den wir weggelassen haben.**

**Vorschlag, und er benutzt nur, was ohnehin schon geholt wird:** das Verdikt entscheidet über die Abfrageform. Bei **`verified`** führt der ISBN-Link, auch im Fall `foreign` — die Nummer ist nachweislich in Umlauf. Bei **`unknown`** (kein Verlagsbild auf dem Datensatz, typisch für alte Drucke), bei **`differs`** und **ohne ISBN** bleibt es bei der Titelsuche. `pending` und `unavailable` verhalten sich wie heute, also wie `unknown`, weil eine unbeantwortete Frage nichts bewegen darf. Eine Stunde, plus Tests je Fall.

**Was dabei nicht verrutschen darf:** die Reihenfolge der Läden bleibt, wie sie ist — hier geht es allein darum, **womit** der führende Laden gefragt wird. Und der Satz darunter behält seinen Wortlaut: er nennt die Registrierungsgruppe und nie einen Laden.


### 6.14a

*Stand beim Abhaken am 2026-09-10; das Ergebnis steht in der Roadmap.*

**6.14a Die Scan-Reihe: seitwärts scrollen statt umbrechen, und ein kürzerer Satz.** (Julian, 2026-09-09, an *Fahrenheit 451* mit **acht** Scans.)

- **Umbruch kostet Platz, den die Spalte nicht hat.** Acht Kacheln passen bei `flex-wrap` nicht in eine Reihe und erzeugen eine zweite — in einer Spalte, die 1.2 gerade erst von 2.351 auf 851 px gebracht hat. Stattdessen **eine Reihe mit seitlichem Scrollen** (`overflow-x: auto`, `scroll-snap`), wie es die Sprachreiter auf dem Telefon schon tun. Dabei mitnehmen, was 6.5 für die Reiterzeile notiert: eine Verlaufskante am Rand, sonst sieht niemand, dass es weitergeht.
- ~~**Der Erklärsatz ist zu lang.**~~ *Erledigt 2026-09-09 mit N13: aus zwei Sätzen wurde „Different scans of the same design, sometimes of different printings." Die Überschrift „The same cover, N scans" trug die Aussage ohnehin schon; geblieben ist, dass es verschiedene Scans und manchmal verschiedene Drucke sind — der Grund, warum die Reihe überhaupt existiert (E16).* Offen bleibt allein der seitliche Scroll darüber.


### 6.24

*Stand beim Abhaken am 2026-09-10; das Ergebnis steht in der Roadmap. Die Ladebild-Session, die den Fehler behoben hat, hakte ihn am selben Tag in ihrer Fassung der Roadmap so ab:*

> Erledigt 2026-09-10 (Julian meldete es an diesem Tag noch einmal aus einer anderen Session heraus). **Die Vermutung im Punkt war richtig und unvollständig:** `useWorkPages` liefert das Werk auf dem Rückweg tatsächlich vollständig aus `FINISHED` — die Ladeszene fragte nur nie, ob überhaupt noch gewartet wird. `useLoadingScene` bestand auf zwei Covern im Takt von 520 ms mit 650 ms Einlaufzeit; gemessen erschien der Fächer nach 1 s und stand bis **5 s** über einer Wand, die zum Zeichnen bereit war. Sind Cover und Hash beim Beginn der Szene schon da, endet sie jetzt im selben Augenblick — was F2.12 seit jeher versprach. Auf einer kalten Seite kann die Regel nicht greifen, weil die Cover dort lange vor dem Hash bekannt sind. → [Historie](history.md#2026-09-10--der-rückweg-spielte-vier-sekunden-einzug-die-niemand-brauchte-roadmap-619a-f212)

*Ursprünglicher Punkt:*

**6.24 Der Zurück-Knopf von der Jahrzehnte-Seite spielt die Ladeszene noch einmal ab.** (Julian, 2026-09-09: „wenn ich per browser zurück-taste von der decade wall zurück zur cover wall komme, will ich nicht erneut den ladebildschirm mit den 4 covern sehen.")

**Für die Suche ist das seit `49a3453` gelöst, für diesen Weg nicht.** `useWorkPages` merkt sich einen fertigen Durchlauf (`FINISHED`) und liest ihn beim Rendern, damit ein Zurück zur Wand sofort steht. Warum das hier nicht greift, ist **vor dem Bauen zu klären** — die Jahrzehnte-Seite ist eine eigene Route, also wird die Komponente neu montiert und der Modulzustand müsste eigentlich überleben. Kandidaten: die Seite ist serverseitig gerendert und ihr Zurück ist eine echte Navigation, kein `router.back()` im selben Baum; oder `FINISHED` ist an einen `requestKey` gebunden, der beim Wiedereintritt anders lautet (Markt, Sprache). Erst nachsehen, welches von beidem, dann beheben — die Ursache steht nicht fest.

### 1.9

*Stand beim Abhaken am 2026-09-10; das Ergebnis steht in der Roadmap.*

**1.9 Der leere Platz oben rechts auf der Startseite.** (Julian, 2026-09-07, nach einem Blick auf die eigene Startseite: „der Platz oben rechts ist perfekt für noch ein Design-Element".) Heute steht die Überschrift „Judge a book by its covers." links, daneben nichts; die rechte Hälfte über dem Suchfeld ist leer ([Startseite auf 1440 × 860](tests/2026-09-07-startseite.png)). Das ist der erste Bildschirm, den ein Besucher sieht, und er zeigt gerade nichts von dem, was die Seite kann.

**Vorschläge, von stärkstem Argument zu billigstem:**

1. **Ein Fächer aus drei bis vier Covern *desselben* Buchs**, leicht gedreht und überlappt, mit einer kleinen Zeile darunter („Nineteen Eighty-Four · vier von 226 Covern"). Das ist das Produktversprechen als Bild statt als Satz: ein Buch, viele Gesichter. Die visuelle Sprache gibt es schon in `LoadingStage` und `flyCovers`, sie wäre also wiedererkennbar und nicht neu zu erfinden. Kostet nichts an Anfragen, wenn die Cover-IDs wie bei `lib/curated.ts` fest hinterlegt sind.
2. **Cover der Woche**, ein einzelnes großes Cover mit Verlag, Jahr und einem Satz, warum es bemerkenswert ist, verlinkt auf sein Buch. Ruhiger als Vorschlag 1 und der natürliche Anfang der redaktionellen Seiten aus 5.4; der Preis ist, dass jemand es pflegen muss.
3. **Zwei Cover desselben Buchs nebeneinander, mit Jahreszahlen** („1949 / 2021"). Zeigt die Zeitachse, die das Produkt eigentlich ausmacht, und braucht am wenigsten Platz.
4. **„Zuletzt gesucht"** aus dem localStorage (`useRecentSearches` gibt es bereits) als kleine Cover-Reihe. Nützlich für Wiederkehrer, aber **beim ersten Besuch leer** — und das ist der Besuch, der zählt. Nur als Ergänzung zu einem der ersten drei, nie allein.

**Empfehlung: Vorschlag 1**, mit 3 als Rückfallposition, wenn der Fächer auf 1.280 px zu laut wirkt. Vorschlag 4 später dazu, wenn es Wiederkehrer gibt.

**Hierher gehört Julians Farbmaß** (aus dem Plan zu 1.1, dort als Vorauswahl verworfen): ein Maß für „farbenfroh“ gibt es nicht, weil `decodeToGray` jedes Bild in der ersten Schleife auf Graustufen rechnet und die Signatur nur Hash, Kontrast und Helligkeit trägt. Ein zweiter Akkumulator für die Sättigung in derselben Schleife wäre billig und würde nichts zusätzlich laden. Für eine **Vorauswahl** war das falsch — sie nimmt dem Leser die Wahl ab —, für ein Cover, das hier oben ins Auge fallen soll, ist es genau das richtige Kriterium.

**Julians Algorithmus für ein farbenfrohes Cover gehört hierher**, nicht zu 1.1: hier wählt er kein Buch für den Leser aus, sondern illustriert eines. Zu bauen wäre ein Sättigungsmaß — die Signaturen sind heute reine Graustufen (`decodeToGray` in `lib/imagehash.ts` verwirft die Farbe in der ersten Schleife), ein zweiter Akkumulator in derselben Schleife genügt, und da Signaturen ohnehin bei jeder Anfrage aus den 30 Tage gecachten Bytes neu gerechnet werden, kostet es keine zusätzliche Ladung. Begründung in [PLAN-1.1](plans/PLAN-1.1-keine-vorauswahl.md) §3.

**Bedingungen, die für jede Variante gelten:** keine Google-Anfrage und kein Nachladen beim ersten Rendern (die Cover-IDs stehen fest, wie in `lib/curated.ts`); auf schmalen Bildschirmen darf das Element das Suchfeld nicht unter die Kante schieben, dort entfällt es oder rückt unter die Wand; und es darf nichts behaupten, was §1 verbietet — „vier von 226 Covern" ist erlaubt, „alle Cover" nicht.

**Nachtrag 2026-09-11: vom Fächer zum Rondell.** Julian schrieb: „das sollte noch ein bisschen tiefer liegen. aber experimentiere noch mit anderen darstellungsformen. wie wäre es mit einem rondell?"

Gebaut und nebeneinandergestellt wurden drei Varianten: der Fächer 2 rem tiefer, ein Rondell und ein Stapel, der alle 3 s sein oberstes Cover wegspielt. Julian wählte das Rondell.

Seine Wünsche für die weitere Arbeit, in seinen Worten:
- „minimal kleiner“
- eine ungerade Zahl prüfen
- „wenn hover nicht stoppt, sondern das man damit das rondell hin und her bewegen kann“

Nach dem ersten Stand kamen hinzu:
- „7 passt“
- weniger Abstand zwischen Text und Suchzeile, und das Rondell daneben
- „hover sensitiv nach region … der obere bereich muss wahrscheinlich entgegengesetzt reagieren“
- der Abstand zwischen den Covern 10 % kleiner
- „der hash abstand zwischen den covern die in einem rondell landen, sollte höher sein als bei unseren sonstigen schwellen“
- „die beschreibung sollte titel und autor haben statt titel und 'x of covers'“

Was daraus wurde, steht in der [Historie unter 2026-09-11](history.md#2026-09-11--das-rondell-sieben-gesichter-die-der-maus-folgen-roadmap-19).


*Beim Aufräumen am 2026-09-26 aus der Roadmap hierher verschoben: so stand der abgehakte Punkt dort zuletzt, samt der Nachträge vom 2026-09-11, die nach dem ersten Archivieren dazugekommen waren.*

- [x] **1.9 Der leere Platz oben rechts auf der Startseite.** Erledigt 2026-09-10 als Fächer aus vier Covern von *Dune*; **am 2026-09-11 zum Rondell aus sieben umgebaut** (Julian: „wie wäre es mit einem Rondell?“ und „7 ist aber eine gute Zahl“).
  - **Platz:** ab `lg` rechts neben Überschrift und Suchfeld, als Link auf die Wand.
  - **Bildunterschrift:** Titel und Autor des gezeigten Buchs, gekürzt wie auf der Startwand (`tileTitle`), **keine Zahl** (N12).
  - **Bewegung:** Es kreist in 40 s einmal von selbst. Unter dem Zeiger folgt das Cover unter dem Zeiger der Maus: vorne und hinten entgegengesetzt, und ein Kreis mit der Maus dreht den Ring ganz herum.
  - **Welches Buch:** Seit dem 2026-09-11 **ist es bei jedem Besuch ein anderes** (Julian: „es sollte wechseln zwischen werken aus der kuratierten liste, die mehr als 7 cover über der entsprechenden schwelle haben“; auf Nachfrage „nur pro Besuch“). Kandidaten sind alle kuratierten Werke, für die der Index sieben Cover findet. Jedes Paar liegt **über der lockersten Hash-Schwelle der Seite** (20 Bit) und unterscheidet sich klar in der Farbe. Das trifft heute auf **90 von 105** zu. Die Ringe rechnet `scripts/build-hero-rings.ts` beim Bauen aus (`data/hero-rings.json`). Ein Test prüft jeden Ring und dass die Datei zum Index passt.
  - [ ] **Offen, Julian: die 90 Ringe einmal ansehen.** Gewählt ist nach Abstand, nicht nach Auge. Zwei Ringe enthalten ein fast weißes Cover, *La Divina Commedia* und *Архипелаг ГУЛАГ* (Sättigung 0), weil die Blässe-Regel nur das untere Viertel des jeweiligen Werks aussortiert. Eine feste Untergrenze wäre ein neuer Schwellwert, und der gehört durch Hinsehen gesetzt (6.10).
  - **Unterhalb von `lg`:** nicht mehr per CSS versteckt, sondern gar nicht gerendert. Vorher lud ein Telefon alle Cover eines Bildes, das es nie zeigte.
  → [Historie 2026-09-10](history.md#2026-09-10--der-leere-platz-oben-rechts-vier-gesichter-eines-buchs-roadmap-19) · [Historie 2026-09-11](history.md#2026-09-11--das-rondell-sieben-gesichter-die-der-maus-folgen-roadmap-19) · [Archiv](#19)
  - [ ] **Nachtrag 2026-09-11, offen (Julian: „das sollte noch ein bisschen tiefer liegen … wie wäre es mit einem Rondell?").** Im Worktree `hero-rondell` gebaut: der Fächer 2 rem tiefer (`lg:mt-6` statt `lg:-mt-2`), ein **Rondell** und ein **Stapel** zum Vergleich. **Julian wählte das Rondell**, „minimal kleiner", mit der Frage nach einer ungeraden Zahl und dem Wunsch, dass Hover es nicht anhält, sondern hin und her bewegen lässt.
    - **Bau:** `components/HeroRondell.tsx` schreibt einen Winkel `--turn` pro Frame; der Ring dreht um ihn, jedes Cover zurück, so bleibt jedes dem Leser zugewandt. Allein eine Runde in 40 s; unter dem Zeiger folgt ein Ziel der Mausbewegung (240° über die volle Breite) und der Ring gleitet ihm nach (140 ms), beim Verlassen dreht er von dort weiter. Unter `prefers-reduced-motion` dreht er nicht von selbst, folgt aber der Maus. Ohne Skript steht er bei 0° als fertiges Bild. Cover 4,5 rem, Ring 8,5 rem, 18° von oben (bei 7,5 rem und 12° lagen die Cover als Haufen übereinander und die hintere Reihe verschwand).
    - **Auswahl:** die vier des Fächers plus bis zu fünf nach derselben Abstandswahl (greedy farthest-point, Pool ohne leere Scans und ohne das untere Viertel an Sättigung und Kontrast), jedes ≥ 0,34 im Farbabstand und ≥ 23 Bit von allen anderen; der Test prüft 7, 8 und 9.
    - **Gemessen auf dem Dev-Server des Worktrees:** Maus 256 px nach rechts → −191,9° (erwartet −192°), ruhender Zeiger hält den Ring (221,68° → 221,65° in 1 s). Bei 1024 px ragen die Cover 15 px über ihren Kasten, bleiben 41 px vor dem Fensterrand, kein seitliches Scrollen, 8 px Luft zur Bildunterschrift. **Sieben** liest sich am ruhigsten: die hintere Reihe steht versetzt zwischen den vorderen; bei acht steht hinten eines genau hinter dem vorderen, bei neun überdecken sich die vorderen.
    - **Vor dem Merge:** Julians Wahl der Zahl, den `?hero=`/`?ring=`-Schalter aus `app/page.tsx` entfernen, Fächer- und Stapel-Code und das Stapel-CSS löschen, Historie, Archiv, features.md.

### 6.25a

**6.25a Die Ladeszene zeigt leere Kachelrahmen, und der Fächer fliegt auf leere Kacheln.** (Julian, 2026-09-10: „der cover-fächer ist oft schneller in der animation als auf den animierten kacheln das bild angezeigt wird … hier also auch das Skelett der Animation gemacht wird, ohne dass es mit einem Bild befüllt ist.")

**Zwei Symptome, eine Ursache.** Der Rahmen einer Fächer-Kachel wird eingeblendet, bevor sein Bild da ist; und wenn die Szene endet, fliegen die Cover auf Wandkacheln, die noch leer sind.

**Gemessen am 2026-09-10 gegen den Dev-Server** (*North and South*, kalter Klick aus dem Suchergebnis):

| | |
|---|---|
| Fächer-Kacheln über die Zeit | 776 ms gefüllt (das Cover aus der Karte) → **1.777 ms leer** → 2.775 ms wieder gefüllt |
| Szenenende | 4.2 s, mit **null von zwei** Wandbildern geladen |
| Anfragen an `/img` | **45 für 24 verschiedene Cover** — 21 also zweimal |
| Dieselbe Cover-Adresse, beide Anfragen | erste **aus dem Netz**, 436→2.474 ms, 47 KB; zweite **aus dem Cache**, 2.476→**5.794 ms**, 0 Byte |

**Der entscheidende Wert ist die letzte Zeile: ein Cache-Treffer, der 3,3 Sekunden braucht.** Die Datei liegt längst im Browser, aber die Anfrage steht in der Warteschlange hinter zwei Dutzend anderen Bildanfragen an denselben Host (sechs gleichzeitig, und `/img` braucht hier 2 bis 5 s je Bild). Der Vorlauf in `useLoadingScene` lädt das Cover mit einem eigenen `new Image()` und stellt die Kachel, sobald *dieses* Objekt fertig ist — das gerenderte `next/image` stellt aber **eine zweite Anfrage**, und die wartet. Die Kopfzeilen sind in Ordnung (`public, max-age=3600`), es ist kein Cache-Fehler, sondern ein Reihenfolge-Problem.

**Die Ursache ist am 2026-09-10 gefunden und einzeilig: der Vorlauf lädt eine andere Adresse als die Kachel.** `useLoadingScene` holt `cover.urlSmall ?? cover.url` — die rohe Adresse bei `covers.openlibrary.org` —, die Kachel rendert seit 1.3 aber `proxiedCoverSrc(...)`, also `/img/S/ol-…`. **Zwei verschiedene Adressen, kein gemeinsamer Cache.** Der Vorlauf beweist damit nichts über die Kachel: er meldet „geladen", die Kachel beginnt ihre eigene Anfrage bei null, und ihr Rahmen steht leer, solange die läuft. Das ist ein Rückschritt aus 1.3 — die Cover zogen hinter `/img`, der Vorlauf zog nicht mit.

**Was heute woran hängt:**

| | Woran es hängt |
|---|---|
| **Anfang** einer Kachel | am `onload` des **Vorlauf-Objekts** (falsche Adresse, s. o.), getaktet mit 520 ms |
| **Dauer** | feste Konstanten: 520 ms Takt, 650 ms Einlauf, zwei bis vier Cover |
| **Ende** | zwei Cover eingelaufen **und** Seite 0 gehasht — oder die Frist von 4 s. **Nichts davon sieht die Bilder der Wand an** |
| Kacheln der **Wand** | machen es richtig: `CoverImage` blendet erst ein, wenn das eigene Bild geladen ist |

**Der Plan, in dieser Reihenfolge — 1 und 2 sind am 2026-09-10 gebaut:**

1. ✅ **Den Vorlauf auf die Adresse schicken, die auch gerendert wird** (`proxiedCoverSrc` in `useLoadingScene`). **Gemessen, derselbe kalte Klick wie vorher:** die Fächer-Kachel ist bei **829 ms gefüllt** und nie leer (vorher: leer bei 1.777 ms), und `/img` bekommt **32 Anfragen für 29 Cover** statt 45 für 24 — statt 21 Doppelungen bleiben 3.
2. ✅ **Die Kachel beweist es selbst:** `LoadingStage` blendet eine Kachel erst ein, wenn ihr eigenes `<img>` `load` gemeldet hat. Nach 1 ist das normalerweise schon im ersten Bild wahr; es steht als Garantie da, nicht als Mechanismus, damit kein Cache-Argument den leeren Rahmen zurückbringen kann.
3. **Das Ende an die Wand knüpfen — und den Fächer dafür länger ziehen, nicht auf eine halbleere Wand gehen** (Julian, 2026-09-10: „warum wollen wir hier an eine halbleere Wand gehen und nicht lieber den Fächer noch länger ziehen?"). **Die Messung gibt ihm recht.** Kalt in Produktion, *Sylvia's Lovers*, ein Buch, das dieser Browser nie geöffnet hatte: der Fächer lief von 0 bis **7,0 s**, die erste Reihe der Wand (sechs Kacheln) stand bei **7,6 s**. Warten kostet also **sechs Zehntel**, nicht fünfzehn Sekunden — beide hängen an derselben Latenz von `/img`. Die Szene endet künftig, wenn die erste Reihe geladen ist.
4. **Die Obergrenze wird großzügiger und ehrlicher.** Die heutige Frist von 4 s ist ohnehin wirkungslos — gemessen lief der Fächer 7 s —, und ihre Aufgabe ist nur, einen endlosen Vorhang zu verhindern, wenn nie ein Bild kommt. Also eine deutlich höhere Grenze, und wenn sie greift, endet die Szene **ohne Flug**: Cover auf leere Kacheln fliegen zu lassen sieht kaputter aus als ein schlichter Wechsel.

**Der eigentliche Befund aus derselben Messung:** der Fächer lief bereits sieben Sekunden und stand einen Großteil davon **leer** (`0/1` bei 5,7 s, `0/2` bei 6,2 s). Er wird also längst „länger gezogen" — das Problem ist nicht seine Länge, sondern dass er dabei Rahmen ohne Bilder zeigt. **Nach 1 und 2 ist er bei jeder Länge ehrlich**, und erst dann lohnt 3.

**Nach 1 und 2 in Produktion nachgemessen** (2026-09-10, *Silas Marner*, kalter Klick aus dem Suchergebnis): **der Fächer ist repariert, die Übergabe nicht.**

| | |
|---|---|
| Fächer-Kacheln | `1/1` bei 82 ms, `2/2` bei 1.442 ms, `3/3` bei 2.001 ms — **keine einzige jemals leer** |
| Szenenende | 3.853 ms |
| Erste Reihe der Wand **in diesem Moment** | **2 von 6 mit Bild** |
| Dieselben Kacheln kurz darauf | 8 von 8 |

**3 wird also gebraucht, 4 nicht.**

- **3 bleibt offen und ist begründet:** die Szene endet, weil die *Daten* da sind (zwei Cover eingelaufen und Seite 0 gehasht) — nicht, weil Bilder da sind. Der FLIP übergibt an eine Reihe, die zu zwei Dritteln leer ist. **Und sie ist billiger geworden, als der Punkt annahm:** seit 1 lädt der Vorlauf genau die Adressen, die die Wand rendert, also ist „warten, bis die erste Reihe steht" gleichbedeutend mit „warten, bis N Vorladungen fertig sind". Kein neues Signal von der Wand nötig — die ist während der Szene ohnehin nicht gerendert.
- **4 ist erledigt, ohne gebaut zu werden.** Die Frist greift nur, wenn **weniger als zwei** Cover eingelaufen sind (`presenting < SCENE_MIN_COVERS`); dann steht keine Kachel, `measureStage()` liefert eine leere Liste und es fliegt ohnehin nichts. Der Fall „auf eine leere Wand fliegen" existiert nicht. Für ein Anheben der Frist gibt es keine Messung — im gemessenen Lauf beendete sie die Szene nicht, die normale Regel tat es.

**In Produktion am selben Tag nachgemessen** (Julian: „ich habe den Effekt auch in der Produktion gesehen"), dieselbe Seite, kalter Klick aus dem Suchergebnis — und dort ist es **schlimmer**:

| | Dev | Produktion |
|---|---|---|
| Fächer-Kacheln mit Bild | zeitweise leer, dann gefüllt | **keine einzige**, von 101 ms bis zum Szenenende bei 3.401 ms alle vier leer |
| Anfragen an `/img` | 45 für 24 Cover (21 doppelt) | 38 für 38 Cover, **keine doppelt** |
| Langsamste `/img`-Anfrage | 5,4 s | **15,6 s** (drei Anfragen, alle bei 325 Byte übertragen) |

**Das Doppelholen ist also ein Dev-Effekt, das leere Skelett nicht.** Die naheliegende Erklärung für beides zugleich: die zweite Anfrage der gerenderten Kachel steht in Produktion noch **in der Schlange**, wenn die Szene endet und die Kachel abgebaut wird — abgebrochene Anfragen tauchen in `performance.getEntriesByType('resource')` gar nicht erst auf, deshalb sieht die Liste dort sauber aus. **Das ist die Erklärung, nicht die Messung**; wer den Punkt baut, prüft sie zuerst im Netzwerk-Panel mit sichtbaren Pending-Anfragen.

**Ein Fund für 6.25 fällt dabei ab:** drei `/img`-Anfragen brauchten 15,6 s bei 325 übertragenen Byte. Dieselbe Adresse einzeln nachgeholt kam in 679 ms mit 1.955 Byte echtem JPEG und `Cache-Control: public, max-age=3600` — **ohne** das `s-maxage`, das die Route sonst setzt. Ob das eine andere Antwort der Gegenseite ist oder ein anderer Zweig der Route, gehört in das Protokoll, das 6.25 als ersten Schritt verlangt.

### 6.30

**6.30 Das Telefon so gut wie der Desktop: Startseite (N14).** ([Testbericht M1–M3](tests/2026-09-11-mobil.md), Julian 2026-09-11.) Drei Maße, die für den Desktop gewählt und auf dem Telefon nie angesehen wurden: (1) der **Platzhalter der Suche** braucht 218 px, das Feld lässt ihm auf dem Telefon 196 — kürzer formulieren oder den Knopf dort schmaler machen; (2) die **Titel der Startwand** sind einzeilig, auf dem Telefon 9 von 18 abgeschnitten („Der…" statt „Der Steppenwolf"), auf dem Desktop 1 — zwei Zeilen wie auf den Trefferkarten, der Autor darf umbrechen; (3) **96 px leer** vor der Fußzeile, auf dem Telefon ein Achtel des Bildschirms. Dazu ein Messskript, das bei 390 und 1280 px die abgeschnittenen Zeilen und die Platzhalterbreite zählt, damit N14 nicht vom Hinsehen abhängt. **Dann dieselbe Messung über Suche, Werkseite und Jahrzehnte-Seite** — die Startseite ist nur die, die Julian fotografiert hat (seit 2026-09-11 eigener Punkt 6.30a). Zwei Stunden, Claude.

**Ergebnis 2026-09-11:** Hero-Feld auf dem Telefon 16 px statt 18 px und `pr-24` statt `pr-28` (ab `sm` wie vorher); Titel und Autor der Startwand `line-clamp-2`; `pb-10 sm:pb-24`; `tileTitle` (`lib/normalize.ts`) nimmt Alternativtitel von Kacheln, weil *Frankenstein; or, The Modern Prometheus* auf dem Telefon auch zweizeilig abbrach und auf dem Desktop nicht. Messung in der [Historie](history.md#2026-09-11--vier-befunde-vom-telefon-behoben-roadmap-630-bis-633).

### 6.31

**6.31 Eine gescheiterte Kachel versucht es noch einmal.** ([Testbericht M7](tests/2026-09-11-mobil.md).) `CoverImage` fällt beim ersten `onError` für den ganzen Besuch auf das Buch-Symbol; tippt man die Kachel an, lädt die Schublade dasselbe Cover sofort, unter einer anderen Adresse. Auch das Vorschaubild der Leiste „Selected cover" blieb leer. **Zu bauen:** ein zweiter Versuch nach einer Pause (ein bis zwei Sekunden, mit einem Parameter, der am Browser-Cache vorbeigeht), erst danach das Symbol. Unabhängig von der Ursache aus 6.25 — ein kurzer Aussetzer von archive.org darf keine Kachel für immer leeren. Eine Stunde, Claude.

**Ergebnis 2026-09-11:** `RETRY_MS = 1500`; der zweite Versuch ist ein neues `<img>`-Element (`key`) unter `retryCoverSrc(href)` — bei `/img/…` mit `?retry=1`, das die Route ignoriert und der CDN getrennt schlüsselt; fremde Adressen bleiben unverändert, weil ein Parameter eine signierte oder größenkodierte URL brechen könnte. Der Zustand hängt an der Adresse, ein neues `src` beginnt ohne Effekt von vorn.

### 6.32

**6.32 Eine fehlende Signatur ergibt nie „anderes Cover".** ([Testbericht M8](tests/2026-09-11-mobil.md).) Rowohlt 2011: die Seite sagte *„The publisher's current image for this ISBN is a different cover"* neben einem sichtbar gleichen Bild. `verifyIsbnCover` sagt `differs`, sobald Googles Bild nicht in das gewählte Cover gefaltet wurde — auch wenn es nicht gefaltet werden *konnte*, weil einer Seite die Signatur fehlt. Das ist ein Fehler, der als Befund ausgegeben wird (N12). **Zu bauen:** `differs` nur, wenn beide Signaturen vorliegen und der Abstand über der Faltgrenze liegt; sonst ein eigener Zustand mit eigener Formulierung in `lib/verdicts.ts` („could not compare"). Test mit einem Cover ohne Signatur. Zwei Stunden, Claude. **Vor allen anderen Punkten dieses Berichts**, weil es das Vertrauensversprechen aus §9.2 bricht.

**Ergebnis 2026-09-11:** Zustand `uncompared` mit Cover; `verifyIsbnCover` bekommt die Signaturen der Wand (`buildWall` gibt sie jetzt mit zurück) und sagt `differs` nur, wenn das gewählte Cover — oder ein in es gefalteter Scan — **und** Googles Bild eine Signatur haben. Wortlaut: *„The publisher has an image for this ISBN, but it could not be compared with this cover."*, daneben das Bild; in `linkPlan` gilt `uncompared` wie der Normalfall, die ISBN führt. Am Rowohlt-Fall selbst nicht nachgeprüft: Googles Kontingent war an dem Tag erschöpft.

### 6.33

**6.33 Die alte pulsierende Wand verschwindet überall.** (Julian, 2026-09-11: „Manchmal wird noch der allererste Loading-Screen mit der pulsierenden Wand angezeigt. Der sollte nirgendwo mehr existieren.") Es ist `AssemblingWall`: `MosaicLoader` zeigt sie, **solange die Mosaik-Datei noch nicht decodiert ist** (`!scene`) und für immer, wenn sie nicht kommt. Auf jedem Weg ohne Vorladen — Werkseite von außen, Jahrzehnte-Seite, erste Suche ohne Tippen — steht sie also für einen Moment da. **Zu bauen:** bis das Mosaik da ist, nur die Überschrift und eine ruhige Fläche in der Größe des Mosaiks; die Datei (≈ 90 KB) auf jeder Seite im Leerlauf vorladen, damit die Lücke meist null ist; scheitert sie, bleibt die Überschrift allein. `AssemblingWall` wird gelöscht. **Zu klären mit Julian:** ob die übrigen Pulse mitgemeint sind — die zwei Titelbalken auf der Werkseite (`TitleBlock`) und der Jahrzehnte-Ladeseite, und das pulsierende Karten-Cover in `LoadingStage`, bevor der Fächer beginnt. Zwei Stunden, Claude.

**Ergebnis 2026-09-11:** Julian: „Nur die kleine pulsierende Wand." `AssemblingWall.tsx` und `.searching-tile` sind gelöscht; die Fläche ist 260 × 351 px am Telefon und 420 × 567 px am Rechner (`frameHeight` für das 40 × 36-Raster von 19 der 20 Vorlagen), gesetzt in CSS, damit Server und Browser dasselbe zeichnen. **Das Vorladen auf jeder Seite ist nicht gebaut:** es hätte jeden Besuch rund 90 KB gekostet, auch ohne Warten, gegen Julians Vorgabe „wenig Traffic"; der Jahrzehnte-Link lädt am Telefon ohnehin nie vor (Julian, 2026-09-09). **Nachgebessert am selben Tag:** Julian fand eine ruhige Fläche schwächer als „das Mosaik oder das stehende Mosaik leicht pulsierend". Das Mosaik selbst kann in der Lücke nicht stehen — sie ist die Zeit, bis seine Datei da ist —, also atmet die Fläche mit dem Atem des fertigen Mosaiks (`animate-breathe`, Deckkraft 0,7–1, 2,5 s), auch unter `prefers-reduced-motion` und auch dann, wenn das Bild nie kommt.

### 6.25

**6.25 Kacheln bleiben leer, obwohl im Ladebildschirm Cover zu sehen waren.** *Erster Schritt gebaut 2026-09-10: die Route sagt jetzt, was die Gegenseite geantwortet hat.* (Julian, 2026-09-09: „es bleiben einfach oft kacheln leer … vllt ein problem mit vercel? vielleicht werden wir von der openlibrary api absichtlich abgefangen, weil zu viele anfragen?")

  **Am 2026-09-09 gegen den Dev-Server nachgesehen, und drei Dinge stehen fest, bevor jemand rät:**

  | Geprüft | Ergebnis |
  |---|---|
  | 429 auf `/img` in der ganzen Sitzung | **keiner** (429 gab es nur auf `/api/isbn`, aus dem automatisierten Durchklicken) |
  | 502 auf `/img` | nur der absichtliche Test mit einer erfundenen Cover-ID |
  | Antwortzeit von `/img` | **2,6 bis 7,6 s** je Bild |

  **Julians Vermutung hat einen Mechanismus, und er ist seit heute Nachmittag neu.** Vor 1.3 holte **jeder Leser** die Cover von seiner eigenen IP; seit 1.3 holt sie **ein Server** für alle. Open Library dokumentiert Rate-Limits für Cover, und die galten vorher pro Leser, jetzt gelten sie für uns zusammen. Das ist kein Beleg, dass es passiert — aber es ist genau der Weg, auf dem es passieren würde, und er ist durch meine eigene Änderung entstanden. **Was ihn entschärft, sobald deployt ist:** der CDN vor der Route holt jedes Cover nur einmal für alle Leser, was die Zahl der Abrufe bei Open Library *senkt*. Der gefährliche Zustand ist der kalte Cache, nicht der warme.

  **Drei Ursachen, die auseinanderzuhalten sind, mit dem, was sie unterscheidet:**
  1. **Der Dev-Server selbst.** Ein Node-Prozess bedient Seite, API und 308 Bilder zugleich; 2,6–7,6 s je Bild sind damit erklärt und sagen über Produktion nichts. **Unterscheidet sich dadurch, dass es in Produktion verschwindet.**
  2. **Das eigene Rate-Limit** (`img`, 400 Burst / 300 pro Minute). Eine Wand mit 308 Covern passt knapp; eine Wand plus die Mosaike einer Trefferliste passt nicht mehr. **Unterscheidet sich durch 429 im Log** — heute keine, aber die Grenze ist zu knapp für die großen Werke und gehört angehoben oder an die Wandgröße gekoppelt.
  3. **Open Library drosselt uns.** **Unterscheidet sich durch 429 oder 403 *von dort*, im `X-Cover-Source`-Pfad** — dafür muss die Route den Statuscode der Gegenseite protokollieren, was sie heute nicht tut. Das ist die erste zu bauende Kleinigkeit, denn ohne sie bleibt die Frage unbeantwortbar.

  **Die erste Kleinigkeit ist gebaut (2026-09-10):** jeder Fehlschlag der Route schreibt eine Zeile `bb.img` (`lib/coverlog.ts`) mit Cover-ID, Größe, Quelle, dem Status der Gegenseite oder dem Grund, dass es keinen gab (`timeout`, `not-image`, `error`), und der Dauer; die 502 trägt dasselbe als `X-Cover-Upstream`. Ein 429 oder 403 von dort ist die Drossel-Signatur, ein 404 ein fehlender Scan, ein Timeout archive.org. Dazu ist der Eimer `img` von 400/300 auf **800/400** je Minute gehoben, damit eine große Wand plus die Mosaike einer Trefferliste nicht an der eigenen Grenze scheitern. **Offen bleibt die Frage selbst:** nach einem Tag Produktion die `bb.img`-Zeilen in den Vercel-Logs zählen — gibt es 429/403, ist es die Drossel; gibt es nur Timeouts, ist es archive.org; gibt es keine, war es der Dev-Server oder das faule Laden.

  **In Produktion nachgesehen, 2026-09-10 nach dem Deploy** — und das Ergebnis ist eine Entwarnung mit einer Einschränkung. Eine große Wand (*The Great Gatsby*, 152 Kacheln, 122 Bildanfragen, komplett durchgescrollt): **kein einziger Fehlschlag**, keine 429, keine Platzhalter, kein gebrochenes Bild. Die Zeiten: **Median 1,0 s, p90 5,0 s, langsamste 6,6 s.** Was auf einem Vollbild-Screenshot leer aussieht, waren hier **51 Kacheln, deren Anfrage nie gestellt wurde** — faul geladen, unterhalb des Sichtbereichs, `currentSrc` leer. Genau die Verwechslung, vor der der Absatz unten warnt.

  **Das Log konnte ich nicht selbst lesen** — der Vercel-CLI ist auf dieser Maschine nicht installiert und der Vercel-MCP nicht autorisiert. Geprüft ist stattdessen über den Kopf, wofür er da ist: `/img/S/ol-999999999` in Produktion liefert 502 mit `X-Cover-Upstream`, die Kette schreibt also auch dort. **Wer `bb.img` sehen will, schaut im Vercel-Dashboard unter Logs und filtert auf `bb.img`** — solange dort nichts steht, ist die Ursache Latenz und nicht Drosselung.

  **Beim Benutzen fiel ein Schönheitsfehler auf und ist behoben:** der Kopf meldete für ein fehlendes Cover `200`, weil dort der Status der Gegenseite stand — auf einer gescheiterten Antwort liest sich das wie das Gegenteil dessen, was passiert ist. Jetzt steht der Status nur da, wenn der Status die Antwort *ist*, sonst `not-image`, `timeout` oder `error`.

  **Der erste Befund kam beim Prüfen der Route selbst** (2026-09-10, unabhängig gemessen): `/img/S/ol-999999999` — ein Cover, das es nicht gibt — meldet `not-image`. **Open Library antwortet auf ein fehlendes Cover mit 200 und einem Körper, der kein Bild ist**, nicht mit 404. Ein Teil der leeren Kacheln kann also schlicht ein fehlendes Cover sein, und das war von einer Drosselung bisher nicht zu unterscheiden — genau der Unterschied, den die neue Zeile im Log macht.

  **Nicht zu verwechseln mit einem Bild, das nur noch nicht geladen ist:** Kacheln laden faul, und ein Vollseiten-Screenshot löst das Laden unterhalb des Bildschirms nicht aus. Beim nächsten Auftreten deshalb festhalten: hat die Kachel das Buch-Symbol (dann ist die Anfrage **gescheitert**) oder ist sie einfarbig leer (dann wurde sie **nie gestellt**)?

  **Beim nächsten Auftreten festgehalten, 2026-09-10 22:51 auf Julians Telefon** ([Testbericht M7](tests/2026-09-11-mobil.md)): *Infinite Jest*, nach 12 s tragen die meisten Kacheln des Tabs English das **Buch-Symbol** — gescheitert, nicht faul. Dieselbe Wand am Dev-Server: 15 Cover, alle geladen; Produktion zählte **22–25**. Das deutet auf eine Ursache auf dem Server: kann Vercel ein Bild nicht holen, fehlt die Signatur (nichts faltet, es bleiben mehr Cover) *und* das Bild (die Kachel bleibt leer). Dieselbe Ursache erklärt vermutlich M8 und M9 (Dubletten, falsches Urteil). **Die `bb.img`-Zeilen dieses Abends hätten es entschieden — sie sind weg.** Seit 2026-09-11 liest Claude die Logs mit dem Vercel-CLI (`vercel logs --project beautifulbooks`), aber **Vercel Hobby hält Laufzeit-Logs nur etwa eine Stunde**: eine Abfrage von vor 2 h bis vor 90 min antwortet 400, alles aus der letzten Stunde kommt. In dieser Stunde gab es in Produktion **keine einzige 4xx oder 5xx**, und eine Stichprobe von 1.000 Zeilen waren 940 `/img`-Antworten mit 200. **Der nächste Schritt ist also Mitlesen:** Julian ruft eine große Wand am Telefon auf, Claude liest dabei `vercel logs --follow` bzw. fragt die Stunde danach ab.

  **Mitgelesen 2026-09-11, 11:00–11:15, nach dem Deploy von 6.30–6.33:** Julian öffnet *Infinite Jest* im Browser. 290 Anfragen in der Viertelstunde, darunter **132 an `/img` — alle 200**, keine `bb.img`-Zeile, keine 4xx; die einzige 5xx war `/api/works/OL6026940W` (ein Buch *über* den Roman, eine Trefferkarte, deren Mosaik-Abruf an Open Library scheiterte — 6.5). **Diesmal hat der Server also jedes Bild geliefert.** Offen ist, was Julian dabei auf dem Schirm sah: blieben trotzdem Kacheln leer, liegt die Ursache im Browser, nicht bei Open Library; blieb keine leer, war die Nacht vom 2026-09-10 ein vorübergehender Aussetzer, und 6.31 fängt ihn jetzt ab.

### 6.8

**6.8 Eine „All languages"-Pille am Ende der Sprachreiter.** (Julian, 2026-09-07; am 2026-09-11 auf dem Telefon vermisst — sie ist noch nicht gebaut. **Dabei gilt N14:** auf dem Telefon scrollt die Reiterzeile seitlich, eine Pille *am Ende* stünde dort außerhalb des Bildschirms, auf dem Desktop sichtbar. Also entweder die Zeile bricht auf dem Telefon um, oder die Pille steht außerhalb der scrollenden Zeile.) Die Detailseite gruppiert Cover heute nach Sprache und hat keinen Weg, alle zusammen zu sehen; wer die Wand als Ganzes betrachten will, muss sich durch die Reiter klicken. Die Pille steht **am Ende, hinter „Unknown"** — vorne wäre sie die Vorauswahl und würde die Sprachordnung aus F2.4 aushebeln, die genau deshalb existiert, weil die gesuchte Sprache zuerst kommen soll.

  Zu klären beim Bauen: die Sortierung innerhalb der Gesamtansicht (Jahr absteigend über alle Sprachen hinweg, wie in F2.5, ist der naheliegende Weg), ob die Auswahl in die URL gehört (`?lang=all` neben dem bestehenden `?lang=`), und dass die Ladeszene aus F2.4 weiterhin auf die gewünschte Sprache wartet und nicht auf diese Pille.

**Ergebnis 2026-09-11:** Weg 1 — die Zeile bricht um (vorher `overflow-x-auto` unterhalb `sm`); gegen die sechs Zeilen, wegen derer sie am 2026-09-07 zu scrollen begann, zeigt ein Telefon höchstens sechs Sprachen plus den aktiven Reiter und dahinter „+n more", das alle aufklappt. Die Gesamtliste entsteht in `buildWall` aus den gefalteten Covern (`coversNewestFirst`, `lib/works.ts`, dieselbe Ordnung wie ein Sprachreiter). Die Auswahl steht nicht in der URL — kein Sprachreiter steht dort —, und die Ladeszene wartet weiter auf die gewünschte Sprache, weil die Pille keine Gruppe ist. Die Pille gibt es nur, wenn es mehr als eine Sprache gibt.

**Nachgebessert am selben Tag:** „Unknown" wird nie weggeklappt (Julian: „unter Unknown verstecken sich oft noch Sachen" — bei *Nineteen Eighty-Four* 100 von 224 Covern); die Zeile am Telefon lautet seither: sechs Sprachen, „+n more", „Unknown", „All languages".

### 6.34

**6.34 Die Trefferkarten zeigen keine Dubletten und laden kleine Bilder.** ([Testbericht M4, M5](tests/2026-09-11-mobil.md).) Der Kartenweg (`?summary=1`, `coverImages`) prüft nur Verlag und Jahr, nie das Bild; bei „David Foster Wallace" zeigen **3 von 8 Karten ein Paar, das die Wand selbst falten würde** (dHash 0, 2 und 8). Und jede Kachel lädt Größe **L**, obwohl sie ein Viertel der Karte füllt: 505 KB statt 195 KB für 14 Cover.

  **Größe M** ist eine Zeile. **Die Dubletten** haben zwei Wege, beide ohne Google: (a) die Route legt die Signaturen bei, aus dem gebauten Index oder dem 30-Tage-Cache von `coverhash` — kostet beim kalten Werk Bildabrufe auf dem Server; (b) der Browser rechnet den Hash selbst, sobald die Kachel geladen ist (die Bilder kommen über `/img`, also vom eigenen Ursprung, und ein Canvas darf sie lesen), und die Route schickt acht Kandidaten statt vier, damit eine Dublette ersetzt werden kann. **Vor dem Bau messen**, was (b) auf einem Telefon kostet. Nicht lösbar auf diesem Weg: *String Theory*s Paar mit weißem Rahmen (Abstand 32) und die bedruckte Textseite als Cover — das sind Grenzen des Hashs, die `lab/fold/` ausgelotet hat. Ein halber Tag, Claude.

**Ergebnis 2026-09-11:** Weg (b), der Browser rechnet. `toGray`, `resizeGray` und `dhash` zogen aus `lib/imagehash.ts` (Server, JPEG- und PNG-Decoder) in `lib/dhash.ts`, das der Browser importieren darf; `imagehash` exportiert sie weiter, ein Test prüft Bit für Bit, dass beide Wege denselben Hash liefern. `useCardCovers` holt bis zu acht Kandidaten (`MOSAIC_CANDIDATES`), `components/coverHash.ts` liest jedes Bild über ein Canvas — die Bilder kommen über `/img`, also vom eigenen Ursprung — unter genau der Adresse, die die Kachel danach verlangt, so dass nichts doppelt geladen wird; die ersten vier werden zugleich gehasht, jede Dublette kostet ein Bild mehr. Bis entschieden ist, bleibt das Suchcover allein stehen. `mosaicTileSrc` gibt Viertelkacheln Größe M, die erste behält L. Nicht auf diesem Weg lösbar, wie erwartet: *String Theory*s Paar mit Rahmen (Abstand 32) und die bedruckte Textseite.

### 6.35

**6.35 E-Book-ISBNs fallen weg, das Bild bekommt die Druck-ISBN (E21).** ([Testbericht M10](tests/2026-09-11-mobil.md), Julian 2026-09-11: „wir sollten eBook-ISBN unterdrücken, uns geht es nur um physische Bücher!") Googles Bild des blauen *Infinite Jest* hing an der E-Book-ISBN 9780748130986; unter ihr fand AbeBooks nichts, und der Suchlink mit Googles Verlag „Hachette UK" und Jahr 2011 auch nicht. Die Druckausgabe mit demselben Cover, **9780349121086**, steht als Ausgabe ohne Scan im selben Werk.

  **Schritte:** (1) messen, ob Googles `saleInfo.isEbook` den Band meint oder nur ein verfügbares E-Book (in den Fixtures 25 von 100 `true`) — sonst fallen Druckausgaben mit; (2) E-Book-Ausgaben aus Open Library (`physical_format` „Epub", „ebook") und Google ausfiltern, ihr Bild nur behalten, wenn es in ein gedrucktes Cover faltet; (3) wenn mehrere Google-Bände zu einem Cover falten, trägt das Cover alle ihre Druck-ISBNs; (4) der Suchlink schickt einen Verlag nur mit, wenn er aus einem Katalog-Datensatz der Ausgabe stammt. **Hörbücher fallen ebenso** (Julian, 2026-09-11) — Audio CD, Kassette, „preloaded digital audio player". Ein Tag, Claude.

**Ergebnis 2026-09-11:** Schritt (1) ergab, dass Googles `saleInfo.isEbook` ein **verfügbares** E-Book meint, nicht den Band: in den Fixtures 25 von 100 Bänden, die Beispiele Reclam (238 Seiten), Broadview (322), Library of America (751); keiner lässt sich über die ISBN einem E-Book-Format bei Open Library zuordnen. Es wird nicht benutzt. (2) `assembleEditions` nimmt einer Ausgabe mit `format: ebook` die ISBN und derselben Nummer auf einem Google-Band ebenso (`printOnly`); Cover und Datensatz bleiben. Hörbücher verwarf `parseEditions` schon (`/audio/i`). (3) ergibt sich aus der Faltung: ein Cover trägt die Ausgaben aller gefalteten Bände, und die E-Book-Nummer ist nicht mehr darunter. (4) `searchFacts` gibt Verlag und Jahr nur für einen gedruckten Open-Library-Datensatz heraus. Bleibt offen: ein E-Book, das kein Katalog als solches führt — 9780748130986 selbst hat bei Open Library kein Format.

### 6.13

*Stand beim Abhaken am 2026-09-11; das Ergebnis steht in der Roadmap.*

**6.13 Die Karte zeigt ein zusammengefasstes Werk, die Wand nur eines davon. [Testfall *Ansichten eines Clowns*]** (Julian, 2026-09-08: „das Bild unten rechts im Mosaik ist nicht in der Wand.") **Der schwerste offene Fehler in der Datenschicht**, und er betrifft nicht nur dieses Buch.

**Der Befund.** Open Library führt *Ansichten eines Clowns* von Böll als **sechs getrennte Werk-Datensätze**. Unsere Suche fasst sie nach Identitätsregel 2 (normalisierter Titel + Erstautor) korrekt zu **einer** Karte zusammen, und diese Karte trägt die Cover aller sechs:

| Werk | Ausgaben | Cover | wo es erscheint |
|---|---|---|---|
| OL279833W | 8 | K&W, blass, Junge mit Leiter | Karte **und** Wand |
| OL8114847W | 3 | KiWi, Foto zweier Menschen | **nur Karte** |
| OL9063200W | 1 | dtv, weiß mit dunklem Foto | **nur Karte** |
| OL24570496W | 2 | SAGA, graublau mit rotem Kreis | **nur Karte** |
| OL34685576W, OL37792362W | 3 + 1 | ohne Cover | — |

Die Detailseite öffnet `/book/OL279833W` und lädt die Ausgaben **dieses einen** Datensatzes. Die Ausgaben der anderen fünf werden nie geholt, ihre Cover können also gar nicht auf der Wand erscheinen. Die Zahlen sagen es selbst: die Karte meldet **14 Ausgaben**, die Wand **8** — und 8 + 3 + 1 + 2 = 14.

**Das ist keine Faltung und kein Zufall, sondern eine Asymmetrie im Entwurf:** zusammengefasst wird bei der Suche, geladen wird auf der Detailseite je Werk-ID. Jedes Buch, das Open Library mehrfach führt — und das sind viele —, zeigt auf der Karte mehr, als seine Seite je zeigen kann.

**Wege, alle mit Kosten:**
1. **Die Geschwister mitladen.** `getWorkPage` sucht einmal nach Titel + Erstautor, nimmt die Werke, die Identitätsregel 2 erfüllt, und holt deren Ausgabenseiten dazu. Ehrlich und vollständig, kostet aber je Detailseite eine Suchanfrage plus je Geschwisterwerk mindestens eine Editions-Seite. Bei Böll wären das fünf zusätzliche Abrufe.
2. **Die zusammengefassten IDs mitgeben.** Die Suche kennt die Gruppe bereits; sie könnte sie im `WorkSummary` führen und die Karte sie in den Link schreiben (`/book/OL279833W?also=OL8114847W,…`). Kostet keine zusätzliche Suche, aber die Detailseite wird von der Suche abhängig — wer den Link direkt aufruft, sieht wieder nur ein Werk.
3. **Die Karte auf das führende Werk beschränken.** Billig und ehrlich, verschenkt aber genau die Cover, die den Reiz ausmachen — und die Ausgabenzahl der Karte müsste mitschrumpfen.

Meine Neigung: **(1)**, weil nur sie die Zahl auf der Karte und die Wand in Einklang bringt, und weil die Geschwistersuche zugleich 6.9 („mehr von diesem Autor") und die Reihen-Seiten aus 5.4b bedient. Vorher messen, wie viele Werke im Schnitt zusammengefasst werden — bei einem Schnitt von eins wäre der Aufwand vergebens.

**„Geschwisterwerke" heißt hier nichts Fachliches:** mehrere Werk-Datensätze bei Open Library, die dasselbe Buch beschreiben. Sie entstehen, weil Datensätze aus verschiedenen Bibliotheksbeständen importiert und nie zusammengeführt wurden. Bei Böll sind es sechs für einen Roman.

**Als Testfall festhalten:** OL279833W. Karte und Wand müssen dieselbe Ausgabenzahl nennen, und jedes Cover der Karte muss auf der Wand erreichbar sein. Verwandt mit **6.15**, wo dieselben Datensätze *verschiedene* Titel tragen und deshalb gar nicht erst zusammengefasst werden.

### 6.37

*Stand beim Abhaken am 2026-09-11; das Ergebnis steht in der Roadmap.*

**6.37 Doppelte React-Keys auf der Detailseite.** (Gefunden 2026-09-11 beim Browser-Check von 1.11.) Auf *Going Postal* (`/book/OL453733W?isbn=9780857525086`) meldet React zweimal „Encountered two children with the same key“ für `gb:WkePEAAAQBAJ`. Cover- und Ausgaben-IDs sind an zwei Stellen in `components/BookDetail.tsx` Keys: im Streifen „The same cover, N scans“ (`key={id}` über `[cover.id, ...similarIds]`) und in der Ausgabenliste (`key={edition.id}`). Vermutlich steht die Google-ID doppelt in `similarIds`, oder dieselbe Google-Ausgabe kommt zweimal an. **Nicht durch 1.11 verursacht** — dessen Diff fügt keinen Key hinzu. Folge laut React: Kinder können doppelt erscheinen oder fehlen. Erst die Ursache finden, dann entdoppeln, nicht umgekehrt: eine doppelte ID ist ein Hinweis auf eine doppelte Ausgabe.

### 6.46

*Abgehakt 2026-09-14; so stand der Punkt am Tag davor.*

- [ ] **6.46 Klappentexte auch aus dem Open-Library-Werk-Datensatz.** (Aus Julians Frage vom 2026-09-13, [Risikoregister](risiken-2026-09-12.md).) Gemessen: 567 Open-Library-Ausgabendatensätze über fünf Werke, keiner mit `description`; Google liefert 6–20 je Werk — **Google ist heute die einzige Quelle für den Klappentext im `WorkPanel`**, und der Open-Library-Parser kennt das Feld nicht. Open Library führt Beschreibungen aber auf **Werk**-Ebene, und `/works/<id>.json` wird schon geholt: ein Feld in `parseWork` (String oder `{type: '/type/text', value}`), null zusätzliche Anfragen; `blurbFor` bevorzugt weiter die Sprache, nimmt aber den Werk-Text, wenn keine Ausgabe einen trägt, und nennt die Quelle („Description from Open Library"). **Gemessen am 2026-09-13** (139 Werke, 134 antworteten, 5 Fehler): **132 tragen eine Beschreibung, 99 %**, Median 631 Zeichen, 120 englisch, 3 deutsch; ohne nur *KAFF* und *Gravity's Rainbow*. 15 nennen eine Quelle (Wikipedia mit Markdown-Link, Verlag) — die Texte sind **Markdown** und zu bereinigen, und ein Text, der Wikipedia nennt, steht unter CC BY-SA: die Zuschreibung im Panel nennt dann Wikipedia, nicht nur Open Library. Damit ist Google als Klappentext-Quelle ersetzbar. Zwei Stunden, Claude; Messwerte im [Risikoregister](risiken-2026-09-12.md).

## Abgehakt ab dem 2026-09-23

*Punkte, die nach dem 2026-09-14 abgehakt wurden, stehen hier in der Reihenfolge, in der ihr Langtext archiviert wurde, nicht nach Phasen.*

### 0.8a

- [ ] **0.8a Der Rest der Tastaturprobe: Tab-Reihenfolge, Enter auf einer Kachel, Fokus-Ringe.** *Abgetrennt von 0.8 am 2026-09-10, weil Enter beantwortet ist und diese drei es nicht sind.* Alle drei brauchen dieselbe Sorte Prüfung wie 0.8 — einen Menschen an einer echten Tastatur — und dieselbe Begründung: **das Browser-Panel kann es nicht.** Es schickt Tastendrücke ohne Tastenwert, und einen Fokus-Ring, den es per `focus()` setzt, macht es nicht sichtbar.

  Zu prüfen, zwei Minuten: (a) führt Tab vom Suchfeld über die Sprach-Pillen zur ersten Karte, ohne unsichtbar irgendwohin zu springen; (b) öffnet Enter auf einer fokussierten Cover-Kachel deren Ausgabe; (c) sieht man den Fokus-Ring überhaupt — er ist heute `2px solid var(--accent)` mit 2 px Abstand, und der Akzent ist seit 6.22 dunkler und weicher, was den Ring auf Papier eher besser sichtbar macht (Kontrast 4,56 → 5,29), auf einer Cover-Kachel aber gegen ein Bild steht und nicht gegen Papier. Kommt dabei etwas heraus, wird daraus ein Punkt in Phase 6.

### 1.8

- [ ] **1.8 Händler-URLs Hugendubel und genialokal von Hand im Browser prüfen.** Beide antworten dem Skript mit 200 und rendern die Treffer erst im Browser; ihre URL-Muster sind weder bestätigt noch widerlegt. Zehn Minuten, beim Prüfen im sichtbaren Browser-Panel.

### 6.41

- [ ] **6.41 Claude in Chrome für die Prüfungen, die das Browser-Panel nicht kann.** Drei offene Punkte hängen an demselben Satz — „das Browser-Panel schickt Tastendrücke ohne Tastenwert“: **0.8a** (Tab-Reihenfolge, Enter auf einer Kachel, Fokus-Ring), **1.8** (Hugendubel und genialokal rendern erst im Browser), **6.38** (beide Varianten ansehen). Die Claude-in-Chrome-Erweiterung steuert einen echten Chrome aus VS Code heraus: Tasten, Konsole, Netzwerk, Screenshots auf Platte ([Doku](https://code.claude.com/docs/en/chrome); Pro/Max-Plan und `/login`). Playwright MCP wäre der Weg für Tests ohne Fenster. **Julian:** Erweiterung installieren, fünf Minuten. **Claude:** die drei Punkte abarbeiten, eine Stunde. Bis dahin bleibt Headless-Chrome mit `--screenshot` der Behelf (so entstanden die Brett-Screenshots am 2026-09-12) — **mit einer gemessenen Grenze: Headless-Chrome erzwingt eine Mindestfensterbreite von 500 px.** `--window-size=390,844` wird stillschweigend zu 500, die Seite wird auf 500 px gelegt, und ein 390 px breiter Screenshot zeigt nur den linken Rand davon; zweimal sah das am 2026-09-12 wie ein Überlauf aus, den es nicht gab (`innerWidth=500`, `scrollWidth=500`, per Mess-Skript im DOM). Eine Telefon-Messung braucht also Geräte-Emulation oder einen echten Browser — genau dieser Punkt.

### 6.55

- [ ] **6.55 Gewählt und fokussiert sehen gleich aus.** (Befund aus 0.8a, 2026-09-26, in Julians Chrome.) Auf der Werkseite tragen die gewählte Kachel und die mit dem Tastatur-Fokus denselben Akzent-Ring und dieselbe eingeblendete Zeile; wer mit Tab weitergeht, sieht nicht mehr, welches Cover gewählt ist. Zu bauen: ein zweites Zeichen für „gewählt“ (etwa ein dickerer Ring oder ein Haken) oder ein anderer Fokus-Stil, bei 390 und 1280 px angesehen. Eine Stunde, Claude.

### 6.56

- [ ] **6.56 Die Vorschlagsliste bleibt offen, wenn der Fokus das Suchfeld verlässt.** (Befund aus 0.8a, 2026-09-26.) Nach Tab aus dem Suchfeld liegt die Liste „Popular …“ weiter über den Sprach-Pillen und verdeckt sie, während der Fokus schon auf den Karten ist. Zu bauen: schließen bei `blur`, wenn der Fokus nicht in die Liste wandert; ein Test. Eine halbe Stunde, Claude.

### 6.49

*Abgehakt 2026-09-23; beim Aufräumen am 2026-09-26 aus der Roadmap hierher verschoben, so wie er dort stand.*

- [x] **6.49 Die Startseite liefert einem Crawler fast nichts.** Erledigt 2026-09-23. Gefunden am selben Tag beim Indexieren des Spiels: `curl https://beautifulcovers.vercel.app/` bringt **10.865 Byte**, darin **kein** „Judge a book“, keine Kachel, kein Link auf `/versus` — nur Kopf, Fuß und Titel. **Ursache am 2026-09-23 im Gegentest bewiesen** (Julian: „ja, prüfe“): der Bailout von Next. `HomeContent` liest `useSearchParams` und steckt in einem `<Suspense>`, also überspringt der Server den ganzen Teilbaum. Gemessen an der vorgerenderten Datei `.next/server/app/index.html`: **9.838 Byte, 0× „Judge a book“, 0 Buchlinks**; mit einem einzigen Eingriff — `useSearchParams()` durch ein leeres `URLSearchParams` ersetzt, sonst nichts — **29.774 Byte, die Überschrift, der Link ins Spiel und 18 Buchlinks** (die kuratierten Kacheln). Danach zurückgestellt und nachgebaut: wieder 9.838 Byte. Das trifft die Seite mit Priorität 1 in der Sitemap und damit genau den Engpass aus dem Stand („niemand kennt die Seite“). **Gebaut:** den Teil, der von `?q=` abhängt, vom Rest getrennt — Überschrift, Versprechen, die Einladung ins Spiel und die kuratierten Kacheln gehören serverseitig gerendert, das Suchfeld und die Trefferliste dürfen im Client bleiben —, danach mit `curl` nachmessen, wie viele Zeichen und wie viele Buchlinks ankommen. Der Gegentest zeigt zugleich, was zu gewinnen ist: **dreimal so viel HTML und 18 Buchlinks**, ohne dass eine einzige Zeile Inhalt dazukommt. **Ergebnis, gemessen am Produktions-Server:** die Startseite liefert **31.617 Byte statt 9.838**, darin die Überschrift, die Einladung ins Spiel, das Suchfeld und **18 Buchlinks statt keinem**; `/?q=lolita` liefert wie bisher die Hülle und holt die Treffer im Browser. Die Route ist dadurch dynamisch statt statisch (ein Rendern je Besuch, keine externe Anfrage). Die fünf Abnahmefragen im Browser geprüft, dazu Tippen, Zurück-Knopf, 1280 × 800 und 390 × 844 (dort weiter ohne Ring). Der Ring bleibt wie er war: `HeroSlot` antwortet auf dem Server „nicht Desktop“, damit ein Telefon seine sieben Cover nicht lädt (1.9). → [Historie](history.md), SPEC F1.5.

### 6.48

*Abgehakt 2026-09-23; beim Aufräumen am 2026-09-26 hierher verschoben, so wie er dort stand.*

- [x] **6.48 Ein geteiltes Cover fror die Wand ein.** Erledigt 2026-09-23 (Julian: „when I am clicking on a link to a cover from either the decade or the versus page, it gets stuck on that cover in the normal cover wall and i can’t select another one“). Die Teilen-Adresse aus 6.20 (`/book/<Werk>/cover/<Cover>`) wurde **vor** `?cover=` gelesen; ein Klick auf ein anderes Cover schrieb zwar die Query, der Pfad gewann aber weiter. Betroffen war jede Wand, die aus dem Spiel, von der Rangliste oder aus einem geteilten Link geöffnet wurde — die Jahrzehnte-Seite verlinkt `?cover=` und war nie betroffen. Nachgestellt und geprüft am Dev-Server ([Historie](history.md)): vorher blieb das große Bild bei drei Klicks dasselbe, nachher folgt es jedem Klick. Ein Zeichen Code — die Query hat Vorrang, der Pfad ist nur noch der Anfang (SPEC F2.7). Der Pfad bleibt in der Adresse stehen: ihn zu entfernen hieße, auf die andere Route zu wechseln und die Ladeszene ein zweites Mal zu zeigen, und geteilt wird ohnehin über den „Share“-Knopf, der die Adresse aus der aktuellen Auswahl baut.

### 6.36

*Abgehakt 2026-09-24; beim Aufräumen am 2026-09-26 hierher verschoben, so wie er dort stand.*

- [x] **6.36 Derselbe Entwurf bei verschiedenen Verlagen ist eine Kachel.** Erledigt 2026-09-24. **Julian hat am 2026-09-23 entschieden: falten.** („es sollten auch gleiche cover von verschiedenen verlagen gefaltet werden, wir haben dafür ja die pillen der editionen in der detailansicht. das macht auch für verschiedene verlage sinn.") **Wer:** Claude baut. ([Testbericht M8/M9](tests/2026-09-11-mobil.md).) *Unendlicher Spaß* von Kiepenheuer & Witsch und dieselbe Gestaltung als Rowohlt-Taschenbuch liegen bei dHash 19 und 22; die Regel „nie über Verlagsgrenzen oberhalb von 8" hält sie getrennt, auch wenn alles funktioniert. Für Julian sind es Dubletten. Wer die Grenze lockert, riskiert, dass echte verschiedene Cover zusammenfallen — die Schwellen wurden durch Hinsehen gesetzt (6.10), also müsste man die Paare zwischen 8 und 22 über Verlagsgrenzen wieder ansehen. Nebenbei: die deutschen Ausgaben stehen unter „Unknown", weil Open Library ihnen keine Sprache gibt.

  **Der Weg, geprüft am 2026-09-23.** Eine gelockerte Schwelle allein reicht nicht: der Code hält fest, was gemessen wurde — gleiche Gestaltung zweimal fotografiert liegt bei 12–16, ein Katalog-Scan gegen das Verlagsbild bei 14–25, **aber verschiedene Bücher teilen Layouts bei 17–22** (türkische *Gatsby*-Taschenbücher) und dasselbe gemeinfreie Gemälde taucht bei 19 über Verlagsgrenzen auf. Struktur allein trennt die beiden Fälle also nicht, und genau das war die Lage beim Spiel: dort trennt seit dem 2026-09-12 `sameJacket` (`lib/hotornot/pool.ts`) zwei Scans einer Jacke von zwei Gestaltungen über einen **Keil aus Farbe** — 0,45 Farbabstand bei 10 Bit, fallend auf 0,20 bei 20 Bit. Dieselbe Regel als vierte Stufe in `sameCover` wäre die Antwort.

  **Was dagegen spricht, technisch:** die Farbe steckt nur im gebauten Index (6.10), **nicht in den Signaturen, die eine Seite mitliefert** — dort stehen absichtlich nur Hash, Kontrast und mittlere Helligkeit, damit die Antwort klein bleibt. Zu tun wäre also: `lib/coverhash.ts` rechnet Sättigung und die 16 Hue-Eimer mit (das RGBA-Bild wird ohnehin decodiert), `/api/works/[id]?signatures=1` schickt sie mit (~35 Byte je Cover, bei 100 Covern 3,5 KB je Seite), dann die vierte Stufe in `sameCover`, und **vor dem Setzen der Schwelle die Paare zwischen 8 und 22 über Verlagsgrenzen als Kontaktbogen ansehen** (Regel aus 6.10: Schwellen durch Hinsehen).

  **Und eine Folge, die man wissen muss:** das Verdikt an den Kauf-Links benutzt dieselbe Faltung (F2.9). Eine lockerere Faltung heißt, dass ein Händlerbild öfter als „verified" durchgeht — der Grund, es mit dem Farb-Keil zu machen statt mit einer höheren Zahl.

  **Gebaut am 2026-09-24, und der Farb-Keil war die falsche Idee** ([Historie](history.md), SPEC §2.3). Gemessen an 5.427 Paaren über Verlagsgrenzen aus 30 Werken, **56 davon einzeln angesehen** (34 dieselbe Gestaltung, 22 verschiedene): der Keil des Spiels hätte 8 von 10 richtigen gefaltet **und 10 von 16 falschen** — zwei Scans einer Jacke unterscheiden sich im Ton stärker als zwei schlichte Typo-Umschläge. Jedes Maß allein überlappt vollständig; erst die drei zusammen trennen: **Abstand ≤ 13, Kontrast ≥ 30 auf beiden Seiten, Farbabstand ≤ 0,52** — 12 von 34 echten Dubletten, **0 Fehlfaltungen**. Auf der Wand: sieben Werke mit solchen Dubletten gehen von 578 auf 561 Kacheln (*Fahrenheit 451* −6, *To Kill a Mockingbird* −3). **Was es nicht kann:** 22 der 34 echten Dubletten bleiben stehen — darunter Julians *Unendlicher Spaß* (19 und 22 Bit), weil in diesem Band zu viele verschiedene Cover liegen. Dafür trägt die Seiten-Antwort jetzt die Farbe mit (gemessen 2.016 Byte auf 63 Signaturen). Bleibt offen als eigene Frage: ob ein gelernter Deskriptor den Bereich 14–22 aufschließt — das ist **6.23**.

### 5.10c

*Veröffentlicht 2026-09-25. Der Langtext unten ist der Stand vor dem Abhaken (Commit `872e8f7^`); beim Abhaken mit `872e8f7` wurde er in der Roadmap durch die Kurzfassung ersetzt, ohne hierher zu wandern — beim Aufräumen am 2026-09-26 aus der Git-Geschichte wiederhergestellt. Darunter die Kurzfassung, wie sie in der Roadmap stand.*

- [ ] **5.10c SF Masterworks als Beispiel einer Reihen-Sammlung.** (Julian, 2026-09-25: „let's whip up the collection of sf masterworks as an example list", mit der Goodreads-Liste und dem Wikipedia-Artikel.) **Gebaut 2026-09-25, Entwurf** ([Historie](history.md)): die nummerierte erste Reihe 1–73 (1999–2007) aus den ISBN-Spalten des Wikipedia-Artikels, aufgelöst über Open Library von ISBN zu Ausgabe, Cover und Werk (`lab/collections/from-isbns.ts`, Liste in `lab/collections/lists/`). 73 von 73 auf der Wand, alle Titel stimmen mit der Liste überein; 69 zeigen das Masterworks-Design, **vier nicht** (*Cities in Flight*, *Do Androids Dream of Electric Sheep?*, *The Dispossessed*, *Mockingbird*), weil Open Library unter der ISBN ein anderes Bild führt. Goodreads nicht benutzt: die Wikipedia-Tabelle trägt je Band die ISBN, die Goodreads-Liste nicht. **Noch nicht veröffentlicht** — Julian ließ vorher jedes Cover prüfen (seitliches Logo = Neuauflage; Ergebnis in der [Historie](history.md): 67 Original, 6 Neuauflage ohne Original bei Open Library). **Die sechs Originale liegen bei ISFDB** und sollen zu Open Library hochgeladen werden (Julian, 2026-09-25: „we could submit them at open library ourselves"). **Julian lädt hoch** (sein Open-Library-Konto; Claude meldet sich nirgends an): Bilder in `lab/collections/for-openlibrary/` (git-ignoriert), je auf die Ausgabenseite der Reihen-ISBN, „Add cover":
  | Nr. | Buch | Ausgabe bei Open Library | Bild | Quelle |
  |---|---|---|---|---|
  | 3 | Cities in Flight | [OL9002738M](https://openlibrary.org/books/OL9002738M) | `03-1857988116.jpg` | [ISFDB 7127](https://www.isfdb.org/cgi-bin/pl.cgi?7127) |
  | 4 | Do Androids Dream of Electric Sheep? | [OL26973599M](https://openlibrary.org/books/OL26973599M) | `04-1857988132.jpg` | [ISFDB 10310](https://www.isfdb.org/cgi-bin/pl.cgi?10310) |
  | 18 | The Sirens of Titan | [OL9002773M](https://openlibrary.org/books/OL9002773M) | `18-1857988841.jpg` | [ISFDB 109831](https://www.isfdb.org/cgi-bin/pl.cgi?109831) |
  | 24 | The Time Machine / The War of the Worlds | [OL9002775M](https://openlibrary.org/books/OL9002775M) | `24-1857988876.jpg` | [ISFDB 115191](https://www.isfdb.org/cgi-bin/pl.cgi?115191) |
  | 34 | The Fountains of Paradise | [OL20759476M](https://openlibrary.org/books/OL20759476M) | `34-1857987217.jpg` | [ISFDB 115241](https://www.isfdb.org/cgi-bin/pl.cgi?115241) |
  | 67 | Where Late the Sweet Birds Sang | [OL26783728M](https://openlibrary.org/books/OL26783728M) | `67-0575079142.jpg` | [ISFDB 122231](https://www.isfdb.org/cgi-bin/pl.cgi?122231) |

  **Nebenbefund:** Nr. 24 ist laut ISFDB der Sammelband *The Time Machine / The War of the Worlds*; Open Library führt die ISBN als *The Time Machine* und hängt sie an dieses Werk. Danach holt Claude die neuen Cover-IDs, setzt sie auf die Wand, und Julian entscheidet über das Veröffentlichen. Julian tauschte die Cover von *Do Androids Dream…* und *The Dispossessed* selbst; *Mockingbird* war doch richtig (Claudes Fehlurteil an der kleinen Vorschau). Für *Cities in Flight* hat Open Library das Masterworks-Cover von 1999 nicht — weder unter der ISBN noch am Werk noch an einer Ausgabe —, also steht das der Neuauflage 2010 da (`ol:14790877`, ISBN 9780575094178). Reihenfolge geprüft: 1–73 wie die Nummern der Reihe. **Zweite Sammlung, Entwurf:** „SF Masterworks, the relaunch“ aus den 182 Bänden ab 2010, 150 auf der Wand, 25 ohne Bild unter der Reihen-ISBN, 7 ISBNs bei Open Library unbekannt; offen für Julian.

- [x] **5.10c SF Masterworks als Beispiel einer Reihen-Sammlung.** Veröffentlicht 2026-09-25 (Julian: „let's whip up the collection of sf masterworks as an example list"): die nummerierte Reihe 1–73 (1999–2007) aus den ISBNs des Wikipedia-Artikels (`lab/collections/from-isbns.ts`), **alle 73 im Originaldesign**, in der Reihenfolge der Nummern. Jedes Cover einzeln geprüft (Julians Kriterium: das seitliche Logo heißt Neuauflage); zehn waren falsch, vier fanden sich bei Open Library, **sechs fehlten dort und liegen jetzt dort**: bei ISFDB gefunden und von Julian aus seinem Konto hochgeladen (3, 4, 18, 24, 34, 67). Nr. 24 heißt auf der Wand *The Time Machine / The War of the Worlds*, wie der Sammelband. Die Neuauflage (150 von 182) liegt als Entwurf mit Notiz im Absatz. → [Historie](history.md)

### 5.10d

*Abgehakt 2026-09-25; beim Aufräumen am 2026-09-26 hierher kopiert, so wie er in der Roadmap stand.*

- [x] **5.10d Die Sammlungen auf der Startseite.** (Julian, 2026-09-25: „we need to link to the collections from the starting page, probably best from the bottom with a little preview of the first row … not more than showing 2 rows of 2".) Gebaut und deployt 2026-09-25: Abschnitt „Collections" unter der kuratierten Wand, je Sammlung eine Karte mit der ersten Reihe ihrer Wand, zwei nebeneinander, höchstens vier, wächst mit jeder veröffentlichten Sammlung ([SPEC F8.3](../SPEC.md)). Angesehen bei 1280 und 390 px.

### 5.10g

*Abgehakt 2026-09-25; beim Aufräumen am 2026-09-26 hierher verschoben, so wie er dort stand.*

- [x] **5.10g Veröffentlichen aus `/curate`, und Fortschritt beim Suchen der Cover.** (Julian, 2026-09-25: „add an option in the online version to publish a draft"; „show me a progress whether the site is still looking for more covers".) Gebaut 2026-09-25 ([SPEC F8.6, F8.7](../SPEC.md)): Admin-Anmeldung mit dem Admin-Passwort, „Publish"/„Unpublish" je Sammlung, wirkt ohne Deploy über einen Schalter in der Redis; das Cover-Fenster sucht von selbst bis zum Ende und zeigt, wie weit es ist. Geprüft gegen einen eigenen Dev-Server mit Speicher im Arbeitsspeicher: falsches Passwort 401, Freund 403 beim Veröffentlichen, Admin veröffentlicht und nimmt zurück (der Eintrag verschwindet wieder), *Frankenstein* bis „Done — looked through all 1500 editions" mit 159 Covern. Außerdem auf Julians Wunsch der Einleitungstext von `/curate` bis auf den letzten Satz gekürzt. **Nachgebessert am selben Abend:** Julians Coverwahl im Otherwise-Entwurf (10 Cover, neuer Absatz) war gespeichert, erschien aber nicht, weil „Publish“ nur die Sammlung aus der Datei schaltete — gemeint war der Entwurf. Jetzt gibt es als Admin „Publish this draft“; dabei zeigte sich, dass die Routen der Entwürfe das Admin-Cookie nicht kannten (nur das Passwort der lokalen App) — behoben. Dazu ein sichtbares „ד auf jeder Kachel.

### 5.10h

*Abgehakt 2026-09-25; beim Aufräumen am 2026-09-26 hierher kopiert, so wie er in der Roadmap stand.*

- [x] **5.10h Die Reihenfolge der Sammlungen auf der Startseite.** (Julian, 2026-09-25: „i need a way to arrange the 4 collections shown on the starting page".) Gebaut 2026-09-25: ▲/▼ in der Admin-Liste auf `/curate`, gespeichert in der Redis, wirkt ohne Deploy; die ersten vier veröffentlichten stehen auf der Startseite ([SPEC F8.6](../SPEC.md)).

## 0.2

- [ ] **0.2 Zweiter Google-Schlüssel für die Entwicklung.** Heute bedient ein Schlüssel Arbeit und Betrieb; am 2026-09-07 kamen 305 von 1.000 Anfragen allein aus der Entwicklung. Ein zweites Cloud-Projekt mit eigenem Schlüssel verdoppelt faktisch das Budget des Betriebs. Codeseitig nichts zu tun, nur ein anderer Wert in `.env.local`. Anleitung im [README](README.md). Drei Minuten.

## 6.53

- [x] **6.53 „Other works by this author" auf der Buchseite.** (Julian, 2026-09-25: „put a 'other works by this author' function into the roadmap".) **Was der Leser sieht:** unter der Wand eines Buchs eine Reihe weiterer Bücher der Erstautorin, je mit ihrem Cover (wie die Karten der Suche oder die Sammlungswand), jede führt auf deren Wand; darüber „More by Virginia Woolf" als Link auf eine Suche nach ihr. **Woher:** eine Open-Library-Suche `author_key:<key>` sortiert nach Ausgaben, nur Werke, deren **erster** Autoren-Key ihrer ist — dieselbe Regel wie `authorCandidates` in `lib/collectionedit.ts` (sonst kommen Sammelbände, Briefwechsel und Sekundärliteratur, in denen sie nur mitgenannt ist). Das Werk selbst und seine Geschwister (6.13) fallen heraus. **Randbedingungen:** Open Library führt dieselbe Person oft unter mehreren Keys (Reed: OL27626A und OL11412010A; Mary Shelley: OL25342A und OL13677969A) — zuerst nur der Key des Werks, zusammenführen erst mit einer Messung, wie viel fehlt. **Nie Google** (das Kontingent, E10), nur ein zusätzlicher Open-Library-Aufruf, lazy beim Herunterscrollen, mit Zeitlimit, Cache und ehrlicher Stille bei Ausfall (N12) — ein stummer Katalog heißt „keine Reihe", nicht „keine weiteren Werke". Kein „all works": die Reihe zeigt die meistgedruckten, und der Text sagt nichts über Vollständigkeit. **Zu klären vor dem Bau:** wie viele Werke (Vorschlag sechs, eine Reihe), ob Übersetzungen desselben Werks als eigene Werke erscheinen (Open Library trennt sie oft) und ob die Reihe auch auf der Jahrzehnte-Seite steht. **Wer:** Claude baut; Julian sieht sich die Reihe an drei Büchern an, bevor sie live geht. **Plan liegt vor (2026-09-26):** [PLAN-6.53-other-works](docs/plans/PLAN-6.53-other-works.md) — ein Cover je Karte aus `search.json?q=author_key:…&sort=editions`, neue Route `/api/authors/[key]/works` mit eigenem Eimer, 0 Google, +1 Open-Library-Anfrage je Autor und Tag; gemessen an acht Autoren-Keys; etwa 13–14 Stunden. **Julians Antworten (2026-09-26, im Plan §9):** sechs am Desktop, drei am Telefon, plus ein Link auf eine Suche nach allen Werken; ein Cover je Karte; strenge Schwelle `max(2, 2 %)`; Titel wie im Katalog; nur die Erstautorin; bei Ausfall nur die Zeile „More by … →“; auch auf der Jahrzehnte-Seite; kuratiertes Cover; kein Jahr; gewöhnliche Links. **Idee für später (Julian: „halte 2 in der roadmap als idee“):** Mosaik wie die Suchkarten statt eines Covers — kostet sechs Editionsseiten je Seitenaufruf, erst mit Messung. **Stand 2026-09-27: gebaut, am 2026-09-27 deployt (Julian: „deploy 6.53")** auf drei Bücher (Vorschlag: *The Great Gatsby*, *Metamorphosis*, *Gone With the Wind* — sechs Kacheln, Katalogtitel, nur die Zeile). Route `/api/authors/[key]/works`, `lib/authorworks.ts`, `components/AuthorWorks.tsx`, auch auf der Jahrzehnte-Seite; eine Anfrage je Seitenaufruf, erst beim Heranscrollen oder nach Ende der Wand, null Google; gemessen an zehn Büchern ([Historie](docs/history.md#2026-09-27--more-by--unter-der-wand-lokal-gebaut-roadmap-653), SPEC F2.15). **Zwei Befunde für später:** (a) *Nineteen Eighty-Four* trägt als ersten Autoren-Key OL15318546A, unter dem nur 1984 selbst steht — die Reihe zeigt dort nur die Zeile; das Zusammenführen mehrerer Keys derselben Person (Plan §4.3) braucht eine Messung. (b) Die Suche hinter dem Link ist eine Freitextsuche: bei Harper Lee sind 3 von 18 Treffern von ihr, bei Mitchell 6 von 16; eine echte Autorensuche (`?author=<key>`) wäre ein eigener Schritt, wenn Julian sie will.

## 6.60

- [x] **6.60 Die Suche überarbeitet: Tippfehler, „Author only", Sprach-Pillen geprüft.** (Julian, 2026-09-27: „automatische smarte erkennung von tippfehlern?, möglichkeit explizit nur nach autor zu suchen, checke ob die sprachpillen noch sinn ergeben?") **Status: gebaut, von Julian zum Deploy freigegeben (2026-09-27)**; deployt wird von der koordinierenden Session. Tippfehler (SPEC F1.9): bei leerer oder schwacher Antwort eine korrigierte zweite Suche gegen eine Wortliste aus Index, Wand und Sammlungen — `gatsbee`, `pride and prejudise`, `lord of the rigns`, `Tolkein`, `Hemmingway` finden ihr Buch, kein Fehlalarm unter 30 gewöhnlichen Anfragen. Autorensuche (F1.10): `/?author=<Name>[&key=…]`, Chips „Titles & authors · Author only", Person nach Lesern, gleichnamige Datensätze dazu (*1984* bei Orwell), Harper Lee 16 von 16 statt 3 von 18; „More by …" führt jetzt dorthin (die in 6.53 offen gelassene echte Autorensuche, und für die Suche auch die mehreren Keys einer Person). Sprach-Pillen gemessen (English ohne Wirkung, 7 von 112 Fällen leer, 15 mit anderer erster Karte) und **auf Julians Entscheidung entfernt** (2026-09-27, „mach das noch, dann deploy"): die Suche filtert nicht mehr nach Sprache, `?lang=` wählt nur noch den ersten Reiter der Detailseite. Die übrigen Fragen stehen wie gebaut, offen bleibt, ob „More by …" dieselbe Namensauflösung bekommt: [PLAN-search-2026-09](docs/plans/PLAN-search-2026-09.md) §6. Die Suchroute spart den `google`-Eimer. → [Historie](docs/history.md)

## 6.75

*Abgehakt 2026-09-29, so wie er in der Roadmap stand.*

- [x] **6.75 Die Werkseite nach einem Ausfall: ein zweiter Versuch und „Try again“.** (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), A1: kalt antwortete die Werkseite nach 20,9 s mit 503, die Fehlseite hat nur „Back to search“.) Ein zweiter Versuch im Browser nach 1,5 s bei 5xx oder Netzfehler, wie Mosaik (6.5) und Suche (1.10); „Try again“ wie in der Suche (1.4); der Satz sagt, dass der Katalog nicht antwortete (N12). Der Wartesatz ab ~8 s ist Kandidat 3 von 6.3 und wird dort gebaut. Ein bis zwei Stunden, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.76

*Abgehakt 2026-09-29, so wie er in der Roadmap stand.*

- [x] **6.76 Die Startseite: das Suchfeld zuerst.** (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), A2 und A7: auf dem Telefon beginnt das Feld bei ~540 von 812 px, die Sammlungen erst nach sechs Reihen Wand.) Feld unter das Versprechen, die zwei Einladungen als eine Zeile darunter, die Sammlungsreihe höher. Claude baut hinter einem Dev-Schalter, **Julian sieht an** (390 × 844 und 1280 × 800, gemessen: Oberkante des Felds). Zwei Stunden. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.79

*Abgehakt 2026-09-29, so wie er in der Roadmap stand.*

- [x] **6.79 Nach Enter liegt das Suchfeld halb unter der Kopfzeile.** (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), zweiter Durchgang.) Erst nachstellen bei 1512 × 790 und 390 × 844; vermutlich fehlt `scroll-margin-top` in Höhe der Kopfzeile. Eine halbe Stunde, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.77

*Abgehakt 2026-09-29, so wie er in der Roadmap stand.*

- [x] **6.77 Die Seitenleiste: Kaufen vor Sammeln.** *Mockup gebaut 2026-09-29: `?panel=b` unter `next dev` an jeder Buchseite mit gewähltem Cover; erste Laden-Reihe am Telefon bei 565 statt 1.174 px, am Desktop bei 801 statt 1.338 ([Historie](docs/history.md#2026-09-29--seitenleiste-mit-den-läden-zuerst-als-mockup-roadmap-677)). Dazu **Variante C** (`?panel=c`, 2026-09-29, Julian: „mit scan leading over printing“): eine eingeklappte Zeile „30 scans of this cover, on 29 printings“, aufgeklappt je Scan ein Bild und die Drucke, die ihn tragen; ein Klick wählt Bild und Druck zugleich. Und **Variante D** (`?panel=d`, Julian: „die version … mit einem seitlichen scrollen finde ich viel besser. können wir die verbessern“): die seitliche Scan-Reihe aus A offen unter den Läden, größere Kacheln, Verlag und Jahr des Drucks unter jeder, Pfeile am Desktop; die Druck-Knöpfe entfallen. Zweite und dritte Fassung auf Julians Wunsch: Kacheln 56 × 84, die Reihe über den Kauf-Links, „Add to collection“ am Telefon neben „Close“ und danach nur „✓“; die Reihe spricht von Drucken („29 printings with this cover“), ein Druck mit zwei Scans zeigt beide und leuchtet mit beiden, die Notiz dazu rechts in der Überschrift; weniger Luft unter der Reihe am Telefon. Wartet auf Julians Blick; vor dem Merge nach `main` eine Variante übernehmen und die übrigen entfernen.* (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), A5 und zweiter Durchgang: Bild, „Add to collection“, Scan-Streifen und Druck-Chips stehen vor der ersten Laden-Reihe, die bei 800 × 600 unter der Falte liegt; „More ↓“ sieht wie ein Knopf der Wand aus.) Vorschlag: Bild → Urteil und erste Laden-Reihe → „Add to collection“ → Scans und Drucke eingeklappt. Gegen 1.2 und 1.11 prüfen, F9.3 behält seine 0 px. **Julian sieht an.** Ein halber Tag. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 5.13m

*Abgehakt 2026-09-29, so wie er in der Roadmap stand.*

- [x] **5.13m Ein Bearbeitungsmodus für die eigene Sammlung.** (Julian, 2026-09-29: „die bearbeitung für user von ihren bestehenden collections muss einfacher werden. zb muss man von einem foto einfach zu einer bestehenden collection hinzufügen können … und es sollte einen bearbeitungsmodus geben bei dem klar ist, bei welcher collection man gerade was hinzufügt mit bild oder suche. wenn ich eine collection in der create ansicht anklicke lande ich in der anzeigesicht, dort kann ich aber ncihts machen.“) **Befund:** auf `/c/<id>` kann der Besitzer nichts hinzufügen, nur über einen Link zurück auf `/create`, das die Sammlung vergessen hat; ein Foto, sechs Zufallscover und „Start from a collection“ machen immer eine **neue** Sammlung; das Ziel der Suche erscheint erst im Picker; nach jeder Änderung steht „Saved.“, während oben „Not saved yet“ steht. **Vorschlag** ([Plan](docs/plans/PLAN-5.13m-sammlung-bearbeiten.md), Mockup „Collection editing mode“ mit sieben Tafeln, 2026-09-29): ein Editor `/c/<id>/edit` mit dem Band „Editing · Titel · Done“, links „Add covers“ (Search, Photo, Ideas), rechts „You are adding to“ mit allen Covern, ✕ immer sichtbar, „Keep it“ und „Add to another instead“; die Ansicht `/c/<id>` wird ruhig und bekommt „Edit collection“; `/create` öffnet eigene Sammlungen im Editor, und jeder Start endet dort; das Foto kann in die offene Sammlung („Add 3 to …“, „already in this collection“, „another cover“); die Buchseite zeigt alle eigenen Sammlungen mit Häkchen; am Telefon die Sammlung als Leiste unten. Kein neuer Speicher, keine neuen Daten — `POST /api/walls/<id>` nimmt schon bis zu 50 Operationen. **Entschieden 2026-09-29** (Julian, im Chat; Plan §7): eigene Adresse `/c/<id>/edit`; „Save collection“ heißt „Keep it“, „Saved.“ fällt weg; die Ansicht bleibt ohne Werkzeuge, geordnet wird im Editor in einem zweiten Modus „Arrange“ (volle Breite) — Julian hatte einen „Arrange“-Knopf in der Ansicht erwogen; das Band „Editing …“ auf der Buchseite kommt; gebaut wird 1–3, dann Buchseite, dann Telefon, Ziehen später. **Schritte 1–3 gebaut am 2026-09-29** auf `claude/collection-editing-ux-562eba`, nicht gemergt, nicht deployt: Editor `/c/<id>/edit` mit „Add covers“ (Search, Photo, Ideas) und „Arrange“, Foto/Zufall/fremde Sammlung in eine bestehende Sammlung, `/create` als Lobby, die Ansicht ohne Werkzeuge mit „Edit collection“, „Keep it“; nach Julians Blick am selben Abend heißt der Hinweis „not saved yet“ und der Ausgang aus dem Editor „Stop editing“ statt „Done“ (SPEC F9.4, F9.5, F9.5a, F9.12; [Historie](docs/history.md)). Foto-Reiter am selben Abend mit Schlüssel nachgeprüft (ein Screenshot einer Cover-Wand: 7 von 7 in 10 s, „in this collection with another cover“ richtig); ein echtes Regalfoto steht aus. **Schritte 4 und 5 gebaut am selben Abend:** die Buchseite zeigt alle eigenen Sammlungen mit Häkchen und das Band „Editing …“, sobald der Tab aus dem Editor kommt; am Telefon ist die Sammlung eine Leiste unten mit Blatt (SPEC F9.3, F9.5a; [Historie](docs/history.md)). **Schritt 6, Ziehen, gebaut am selben Abend** (Maus überall auf dem Cover, Finger am Griff ⠿; geprüft mit echten Maus- und Touch-Ereignissen in Headless-Chrome). Alle sechs Schritte gebaut; **offen: Merge nach `main` und Deploy.**

## 6.80

*Abgehakt 2026-09-30, so wie er in der Roadmap stand.*

- [x] **6.80 Hörbücher in der Wand.** (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), A7: „Audible 2013“ als Kachel in Gatsbys englischer Wand, obwohl Hörbücher wegfallen, F3.4.) Gefiltert wird nach `physical_format` und Titelwörtern; ein Datensatz mit Verlag Audible und leerem Format kommt durch. Reine Hörbuchverlage als Nicht-Buch, Liste gegen die Fixtures geprüft; das Cover bleibt, wenn ein anderer Druck es trägt. Eine Stunde, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.78

*Abgehakt 2026-09-30, so wie er in der Roadmap stand.*

- [x] **6.78 Kaufen über den Druck mit ISBN, nicht über den Scan-Träger.** (Aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev), zweiter Durchgang: beim Cover „+22“ von *Nineteen Eighty-Four* führt Perma-Bound 1981 ohne ISBN, die Knöpfe sind nur Titelsuchen, obwohl 22 Drucke mit demselben Bild dahinterstehen.) Die Regel aus 6.14 bleibt für die Herkunft des Bilds; die Kauf-Knöpfe nimmt der erste Druck mit ISBN in der Reihenfolge des Markts (`orderEditionsForMarket`, `lib/linkplan.ts:357`), und das Urteil prüft genau diese ISBN — ein Test hält das fest. Ein bis zwei Stunden, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.71

*Abgehakt 2026-09-30, so wie er in der Roadmap stand.*

- [x] **6.71 Zahlen, die einander widersprechen: die Jahrzehnte-Seite zählt 181 Datensätze, die Wand 1.180, und der Zähler läuft beim Nachladen.** (Aus der [Durchsicht von außen](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): Gatsby mit 293 Covern auf der Wand, 162 aus 181 Datensätzen auf der Jahrzehnte-Seite.) Die Seite holt bis zu 600 (`app/book/[id]/decades/page.tsx:60`), 181 passt nicht dazu — Verdacht auf den abgebrochenen Lauf aus **6.43**. Erst kalt rendern und `editions.length` und `truncated` loggen; ist es 6.43, das zuerst. In jedem Fall sagt der Satz, dass nur Ausgaben mit bekanntem Jahr eingehen. 293 → 291 auf der Wand ist die bekannte Faltung beim zweiten Besuch und bleibt. *Seit 2026-09-29 auch (b) aus [Teil A des Berichts](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev) (A4): „254 covers · 1,100 of 1,180 editions checked“ → 283 → 287, die Reiter zählen mit — solange Seiten nachkommen „so far“ und Reiter ohne Zahl, Endzahlen erst nach der letzten Seite.* Ein halber Tag, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.43

*Abgehakt 2026-09-30, so wie er in der Roadmap stand.*

- [x] **6.43 Ein unvollständiger Lauf der Jahrzehnte-Seite wird 24 Stunden gecacht.** (Aus 5.4a, wo es als „Offen“ stand, beim Bewerten am 2026-09-12 herausgelöst.) Bricht der Ausgabenlauf nach einer stummen Seite ab, rendert die Seite aus dem Teil, der da ist, und ISR friert das für einen Tag ein — *Brave New World* stand so mit 41 statt 130 Datensätzen in Produktion. Das ist derselbe Riss wie 1.4 und 5.4a selbst: ein Ausfall, der wie ein Befund aussieht (N12). Zu bauen: ein Lauf, der wegen `truncated: 'error'` endete, darf nicht als fertige Seite in den Cache — kurze `revalidate`, oder werfen, damit ISR die letzte gute Fassung behält; ein Test dafür. Eine Stunde, Claude.

## 6.65

*Geschlossen 2026-09-30 ohne Code, so wie er in der Roadmap stand.*

- [x] **6.65 Dieselbe Wand, dieselbe Reihenfolge.** (Aus der [Durchsicht von außen](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): das erste Cover war beim zweiten Laden ein anderes.) Verdacht: der Vertreter einer gefalteten Gruppe hängt davon ab, welche Signaturen gerade da sind, und beim zweiten Besuch sind es mehr (SPEC §7). Erst messen (Gatsby zweimal warm, einmal kalt, erste 20 Kachel-IDs je Reiter), dann Vertreter und Stellung nur aus der Gruppe ableiten, Test mit zwei Signatur-Teilmengen. Die Ordnung der Wand selbst bleibt (E17, 6.31). Ein halber Tag, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

## 6.83

*Abgehakt 2026-10-02, so wie er gebaut wurde.*

- [x] **6.83 WorldCat nach ISBN statt nach Titel.** Aus dem Vergleich mit whichedition.com ([docs/vergleich-whichedition.md](vergleich-whichedition.md)), Julian am 2026-10-02: „ok". Whichedition verlinkt WorldCat als „Borrow — Free" mit `search.worldcat.org/search?q=bn:<ISBN-13>`; unser Link fragte nach Titel, Autor, Verlag und Jahr und listete damit jeden Druck, den eine Bibliothek führt. `SearchLinkInput.isbn13` (lib/buylinks.ts) schaltet auf `bn:` um, `BookDetail` reicht die ISBN des gewählten Drucks durch; ohne ISBN bleibt die Wortsuche. Test in `lib/__tests__/buylinks.test.ts`. Im Browser nicht geprüft: WorldCat sperrte am selben Tag schon die erste Anfrage (Cloudflare 1015).

## 4.11

*Abgehakt 2026-10-02 als Vorbereitung; sichtbar erst im Shop-Modus.*

- [x] **4.11 Provisionshinweis unter den Kauflinks.** Aus dem Vergleich mit whichedition.com: dort steht unter jedem Kaufknopf ein Satz zur Provision, Amazons Pflichtformel aber nirgends. Julian am 2026-10-02: „für shop modus vorbereiten". Gebaut: `BuyLink.affiliate` (lib/model.ts) wird gesetzt, wenn `buyLinksFor` oder `titleSearchLinksFor` eine Partner-Kennung einsetzt — also nur im Shop-Modus mit gesetzter Variable des Markts. `commissionNote(links)` gibt dann `COMMISSION_NOTE` zurück („Some of these links earn this site a small commission if you buy through them, at no cost to you. It does not change their order."), bei einem getaggten Amazon-Link dazu `AMAZON_ASSOCIATE_NOTE` („As an Amazon Associate I earn from qualifying purchases."). `EditionBlock` in `components/BookDetail.tsx` zeigt ihn unter der ersten Reihe der Läden, über alle gezeigten Links gerechnet (vorn, hinter der Klappe, „another edition"). Der Satz über die Reihenfolge stimmt, weil sie der ISBN folgt (SPEC 2.4). Offen für den Umschalttag: deutscher Wortlaut für Amazon.de, und ob „I" bleibt, wenn 4.12 die Person nennt.

## 6.84

*Abgehakt 2026-10-02.*

- [x] **6.84 Die neue Form.** Aus der Durchsicht „Was an der Seite nach Claude aussieht" ([docs/gestaltung-ki-anmutung.md](gestaltung-ki-anmutung.md)) und dem Mockup `lab/look/`. Julian wählte die Fassung „Heutige Farben, neue Form": „stell darauf um, aber schau dass die sprachbuttons die schrift vertikal mittig haben". Vorher: zu „See these covers by decade" — „hier fand ich das vorher besser, aber bitte ohne pfeil". Umgesetzt: `.chip` als Reiter ohne Rahmen mit gleichem Innenabstand oben und unten und fester Zeilenhöhe (`app/globals.css`); `.kicker` ohne Versalien und Sperrung; gestrichen „251 covers" über den Reitern, „This book", „Which cover?" über der Rangliste; Serifenüberschriften „Covers that look like this one", „Get this printing", „Or read it in another edition", „Your other collections"; „Recent searches"; Pfeile weg in Startseite, Einladung zur eigenen Sammlung, Sammlungsregal (die Überschrift „Collections" ist jetzt der Link, „See all" fällt weg), `/collections`, Leserkarten, „More by …", Jahrzehnte-Link (unterstrichen); Kopfzeile ohne „Covers, side by side."; Metazeile als zwei Sätze (`progressLabel` ohne Mittelpunkt); Druck „Verlag, Jahr (Sprache)"; Ladenknöpfe „<Laden> by ISBN / by title and year" (`lib/linkplan.ts`); Bücherring „Titel by Autor", „…, a collection". Nicht umgestellt: das Blatt am Telefon heißt weiter „Selected cover" (jetzt in normaler Schreibung), die Mittelpunkte der Jahrzehnte-Seite und die Seitentitel im Browser-Tab.

## 2.8

**2.8 Ein Buchtitel konnte Skript in die Buchseite tragen.** (Gefunden bei der Sicherheits-Durchsicht vom 2026-10-02, [docs/sicherheit-2026-10-02.md](sicherheit-2026-10-02.md) §3.) `app/book/[id]/page.tsx` schrieb die strukturierten Daten (schema.org Book) mit `JSON.stringify` in ein `<script type="application/ld+json">`. `JSON.stringify` lässt `<` stehen, und der HTML-Parser beendet ein Skript-Element beim ersten `</script>`, gleich was im JSON steht. Titel und Beschreibungen kommen von Open Library, wo jeder mit einem Konto Datensätze ändern kann, und von Google Books; der Kommentar an der Stelle sagte „never from anything a visitor typed", was stimmte und nicht reichte. Ein Titel mit `</script><script>…` wäre bei jedem Besucher der Buchseite als Code gelaufen; das Cookie `bb_visitor` ist für Skripte lesbar, die Sammlungen der Leser wären übernehmbar gewesen. Ob es je versucht wurde, ist nicht festzustellen. **Behoben:** `jsonLdHtml()` in `lib/seo.ts` ersetzt `<`, `>`, `&`, U+2028 und U+2029 durch ihre JSON-Schreibweise (gültiges JSON, liest sich als dieselben Zeichen zurück); ein Test mit einem feindlichen Titel prüft beides. Eine Content-Security-Policy (2.12) hätte den Fehler folgenlos gemacht.


## 6.85

*Abgehakt 2026-10-02, so wie er in der Roadmap stand.*

- [x] **6.85 Die Seite auf Deutsch, umschaltbar in der Kopfzeile.** (Julian, 2026-10-02: „create a feature to display the whole site in a different language, to be changed at the top of the site. first only do german. can we do this easily and is it possible to maintain over future copy writing changes etc?“) Gebaut 2026-10-02 als E23: Cookie `locale`, `proxy.ts` schreibt auf den Spiegelbaum `app/de/` um (Adressen und Caches bleiben, englische Buchseite weiter vorgerendert), der englische Satz ist der Schlüssel in `lib/i18n/de.ts`, und `lib/__tests__/i18n.test.ts` hält Code und Katalog deckungsgleich — das ist die Antwort auf „maintain“: ein umformulierter englischer Satz lässt die Tests rot werden, bis er übersetzt ist. 356 Sätze übersetzt: Kopf, Fuß, Start, Suche, Buchseite, Jahrzehnte, Sammlungen (Rahmen), 404; englisch bleiben About, Impressum, Datenschutz, Spiel, eigene Sammlung, `/curate`, `/suggest` (Liste in SPEC §2.6). Im Browser bei 390 und 1280 geprüft, Buchseite aus Fixtures (Open Library war aus der Sandbox nicht erreichbar). **Offen, Julian:** „du“ oder „Sie“; Erkennung aus `Accept-Language` oder nur der Knopf; welche der englischen Seiten als Nächstes; ob die Datenschutzerklärung deutsch werden soll; ob irgendwann `/de/`-Adressen mit `hreflang` für Google (dann werden Links sprachbewusst). → [Historie](docs/history.md#2026-10-02--die-seite-auf-deutsch-roadmap-682-spec-e23) · [Archiv](docs/roadmap-archive.md#682)

## 0.5

*Abgehakt 2026-10-03, so wie er in der Roadmap stand (erledigt am 2026-10-02).*

- [ ] **0.5 Domain.** **Zweite Recherche 2026-10-01** (Julian: Other Covers, Coverwall, Which Edition, Reprinted; „.com first because the US market is first under E9, and no hyphen"), [docs/domain-recherche.md](docs/domain-recherche.md) Teil B, 152 Namen als `.com` geprüft: **`othercovers.com` ist frei (11,25 USD) und die Empfehlung**, samt `.de`, `.org`, `.app` und GitHub-Namen; `coverwall.com` liegt bei einem Händler für 10.295 USD (`thecoverwall.com` frei); **`whichedition.com` ist seit 2026-07-13 eine laufende Seite gleichen Namens über Klassiker-Ausgaben mit Affiliate-Links — gestrichen**; `reprinted.com` ist seit 1999 geparkt, Preis nicht zu ermitteln. Eigenwillige freie Alternativen: `rejacketed.com`, `firstthus.com`, `bytheircovers.com`, `notthatcover.com`. **Markenregister für „Other Covers" geprüft 2026-10-02** (Julian: „check das für othercovers"; Teil B §10): USPTO, EUIPO, DPMA (mit Unions- und IR-Marken) und TMview, jeweils mit Kontrollsuche — **kein gleichlautender Eintrag, weder lebend noch erloschen**; am nächsten liegt ein erloschenes US-Zeichen THE OTHER COVER für Bekleidung. Nicht erfasst sind Rechte ohne Eintragung. **Julians Einwand am selben Tag** („würde ein user auf dieser seite landen, wenn er sucht? … die meisten würden … ‚frankenstein cover' oder sowas", Teil B §11): richtig, und er gilt für jeden Namen — gesucht wird das Buch, nicht die Seite; dafür zählt der Titel der Buchseite („The covers of Frankenstein by Mary Shelley") und **2.5**, nicht die Domain. Der Name zählt für die Zeile im Suchergebnis, fürs Wiederkommen und fürs Weitersagen, was für einen Namen mit „cover" spricht. **Konten für „othercovers" geprüft 2026-10-02** (Teil B §12): belegt sind Instagram (17 Follower, KI-Plattencover), damit Threads, ein verwaister YouTube-Kanal und ein Tumblr-Blog mit Fan-Albumcovern — alle drei Musik; **kein Konto** auf X, TikTok, Bluesky, Mastodon, Facebook, GitHub, Substack, Medium, und `othercovers.vercel.app` ist frei; Reddit, Pinterest, Ko-fi und LinkedIn waren nicht zu entscheiden. **Mock-up 2026-10-02** (Julian: „make a mock up with the other covers name", Teil B §13): der Name steht jetzt einmal im Code (`SITE_NAME` in `lib/seo.ts`) statt an acht Stellen, im Mock-up auf „Other Covers" gesetzt — **nur auf dem Branch `claude/project-naming-domains-edc18b`, letzter Commit, nicht deployt**; Startseite, Buchseite und beide Link-Karten bei 1280 und 390 angesehen. Befund: in der kursiven Wortmarke las sich der Name am Desktop wie „OtherCovers"; **behoben am selben Tag** (Julian: „gib minimal mehr buchstabenabstand") — Buchstabenabstand der Wortmarke von −0,025em auf +0,01em, in Kopfzeile und Karten, die Lücke zwischen den Wörtern wächst von 4,1 auf 4,8 px. Was eine echte Umbenennung noch braucht, steht in §13 (Domain/2.2, User-Agent/2.7, README, `lab/video`). **Vorbereitet am selben Abend** (Julian: „bereite das im branch vor", Teil B §14): der Branch hat `origin/main` eingearbeitet und ist die Umbenennung — ein Merge nach `main` benennt die Seite um, sonst bleibt im Code nichts von Hand zu tun. Dazu: der User-Agent gegenüber den Katalogen kommt aus `userAgent()` (Name, Adresse der Seite, lokal das richtige Repo), die Filmbilder lesen `SITE_NAME`, ein Test weist eine zweite Kopie des Namens zurück, Spec/README/CLAUDE.md nennen den Namen und wo er steht. **Achtung beim Merge:** der Branch trägt zwölf Commits des lokalen `main`, die `origin/main` nicht hat (6.82, 6.65, 6.71, 6.78, 6.80, 6.77, Kauflinks). Die sieben Schritte des Umschalttags stehen in §14. **Warenkorb bei INWX vorbereitet (2026-10-02):** `othercovers.com` 14,60 €/Jahr und `othercovers.de` 5,02 € (danach 3,91 €), 19,62 € ohne MwSt.; anmelden und bezahlen ist Julians Schritt. `othercover.com` (14,60 €) soll dazu, fehlt im Korb noch — ein Klick, der Browser-Bereich war nicht sichtbar. Die Anmeldeseiten für X, TikTok, Bluesky und eine GitHub-Organisation stehen in Reitern offen; ausgefüllt ist nichts, Konten legt Claude nicht an. **Im lokalen `main` seit 2026-10-02, nicht gepusht** (Julian: „merge die anderen änderungen mit der umbenennung in main, ohne zu pushen", Teil B §15): vorher die sechs neuen Commits des lokalen `main` (6.83, 6.84, 4.11, 4.12) eingearbeitet, 1.003 Tests, Build und beide Breiten geprüft. **Gepusht und online am 2026-10-02** (Julian: „push it now even though it has a different vercel name rn", Teil B §16): die Seite heißt „Other Covers" und wohnt bis zum Kauf der Domain weiter unter `beautifulcovers.vercel.app`; Produktion einmal angesehen (Startseite, Buchseite, Karte). Mit demselben Push gingen 6.82, 6.65, 6.71, 6.78, 6.80, 6.77, 6.83, 6.84, 4.11 und 4.12 online. Nach dem Kauf: Domain zuweisen, `NEXT_PUBLIC_SITE_URL` setzen und **neu deployen**. Ein Prompt für eine lokale Sitzung, die Warenkorb und Anmeldeseiten vorbereitet: [docs/prompt-domain-und-konten.md](docs/prompt-domain-und-konten.md). **Zweiter Anlauf in Julians Chrome am 2026-10-02 abends** (Teil B §14): der INWX-Korb hält jetzt **alle drei** Domains, 12 Monate, 34,22 € ohne MwSt., Preise wie erwartet, kein SSL-Zertifikat dabei, angehalten vor „Weiter"; Anmeldeseiten für X, TikTok, Bluesky und die GitHub-Organisation offen, nichts ausgefüllt. Instagram: erste Ausweichform ohne Profil ist `@othercovers.books`; Reddit (für die Erweiterung gesperrt), Pinterest und Ko-fi blieben ohne Urteil. **Namen aus dem Sprichwort, 2026-10-02 abends** (Julian: „what about names derived from judge a book by its cover", Teil B §17): 50 Formen geprüft; frei und am stärksten **`byitscovers.com`** (= der Untertitel der Seite, aber `byitscover.com` ist seit 2015 vergeben) und `bytheircovers.com` (Einzahl frei), dazu `judgebycovers.com`, `judgetwice.com`; je 11,25 USD, GitHub-Namen frei, Marken und Konten nicht geprüft. Mock-up „By Its Covers" mit dem Untertitel „Same book. Other covers." auf dem Branch `claude/mockup-byitscovers`, nicht für `main` (§17). Entscheidung bei Julian, bevor der Korb bezahlt wird. **Abends (§18):** Korb mit sieben Domains (die drei `othercovers`, dazu `byitscovers` und `buyitscovers` je `.com`/`.de`), 73,46 € ohne MwSt.; Julian im Bestellvorgang. `buyitscovers` ist auf jeder entscheidbaren Plattform frei, auch Instagram; Instagram `@byitscovers` ist vergeben (privat). **Umentschieden am Abend des 2026-10-02: der Name ist „Buy Its Covers", die Domain `buyitscovers.com`** (Julian: „we're switching the name to buyitscovers(.com) … make the tagline read 'Judge a book, buy its covers'"; Teil B §18). `SITE_NAME` umgestellt, die Überschrift der Startseite und der Karte heißt „Judge a book, buy its covers.", Spec, README, CLAUDE.md und der Prompt für die lokale Sitzung folgen; `buyitscovers.com` und `.de` frei, die Einzahl `buyitscover.com` seit 2013 vergeben; Markenregister und Konten für den neuen Namen **nicht** geprüft. Der INWX-Warenkorb mit den `othercovers`-Domains ist hinfällig. **Offen, Julian:** kaufen, am selben Tag die freien Konten anlegen; für jeden anderen Namen als Other Covers stehen Register und Konten noch aus. *Namensrecherche vom 2026-09-08 nach Saras Vorschlag (Griechisch/Latein für Schönheit, dazu literarische Frauenfiguren) in [docs/domain-recherche.md](docs/domain-recherche.md), mit Verfügbarkeit und Preisen. Kurzfassung: alle Einzelwörter sind als `.com` vergeben; frei und empfohlen sind **kalloscovers.com** (11,25 USD), **kallos.ink** (2,99) und **thecoverwall.com** (11,25). `calli-` verbindet Schönheit und Schrift schon von sich aus (Kalligrafie, Kalliope); aus der zweiten Spur trägt nur **Zuleika** — mit einem gleichnamigen Londoner Verlag als Haken. Kaufen muss Julian.* *Julian, 2026-09-08 abends: die Hobby-Variante soll schnell auf eine eigene Domain; im [MVP-Plan](docs/plans/PLAN-2-mvp-hobby.md) §5 ist das der erste Punkt nach dem Deploy, nicht davor.* Namen wählen und kaufen (Kandidaten: beautifulbooks.*, coverwall.*; `.com` bevorzugt, `.app` oder `.io` als Ausweichlösung). Registrar: Cloudflare Registrar (Einkaufspreis) oder INWX. DNS bei Cloudflare, Proxy **aus** für Vercel-Records.

## 3.1

- [ ] **3.1 Eine Analyse-Seite für diese Website.** (Julian, 2026-09-07.) **3.1a gebaut am 2026-10-04** (Julian: „ja, bau 3.1a“), auf dem Branch `claude/gallant-davinci-qgndje`, nicht deployt: `/go/` zählt jeden Klick als Tagessumme je Händler × Markt × Linkart in die Redis des Spiels (ohne ISBN, nur Production, nicht mit Admin-Cookie, 400 Tage), dazu `ol-failed` und `google-stop`; `/admin/insights` zeigt es online hinter dem Admin-Cookie aus `/curate`, `/api/insights` liefert JSON. Geprüft gegen eine lokale Redis im Produktions-Build, bei 1280 und 390 ([Historie](docs/history.md)). **Offen: 3.1b** (Signale aus dem Browser; Julians Entscheidungen fielen am 2026-10-04: Suchbegriffe ohne Ergebnis als Text, 90 Tage; der Datenschutzsatz aus Plan §6; kein Einwilligungsbanner — baubereit, ein Tag Claude) und die Titelsuchen über `/go/` (Plan §4). Vorläufiger Plan in [docs/plans/PLAN-B.md](docs/plans/PLAN-B.md), Abschnitt nach B4. Die Klick-Logs zeigen nur, *dass* geklickt wird; sie sind kurzlebig und nicht auswertbar. Fertige Werkzeuge beantworten „wie viele Besucher, woher, welche Seite“; die Fragen dieser Seite sind andere, und keine ist eine Seitenzahl:

  | Frage | Warum |
  |---|---|
  | Wie viele Cover hat ein Leser gesehen, bevor er ging? | Eine nach Seite 0 verlassene Detailseite hat versagt, zählt aber als Aufruf |
  | Wie oft endet eine Suche ohne Klick, und auf welcher Position wird geklickt? | Das Vertrauensversprechen, direkt gemessen |
  | Welcher Händler wird geklickt, je Markt und Linkart? | Der einzige Hebel für die Reihenfolge, Grundlage jeder Partnerbewerbung |
  | Wie oft wird ein Cover gewählt, dessen ISBN der Verlag anders zeigt? | Wird das Verdikt gelesen, schreckt `differs` ab? |
  | Wie viele Google-Anfragen kostet ein Tag wirklich? | Entscheidet 0.7 |
  | Welche Werke werden gesucht, die wir schlecht bedienen? | Die Liste der nächsten Verbesserungen und der kuratierten 500 (5.1) |

  Technik: Zähler in einem Schlüssel-Wert-Speicher (Vercel KV / Upstash), ein enger Endpunkt `/api/event` mit fester Liste erlaubter Typen, ein Sender über `navigator.sendBeacon`, der beim Verlassen genau einmal feuert, eine Seite `/admin/insights` hinter einem Token. **Keine Kennung des Lesers** (E14). Ein Tag für Speicher, Endpunkt und die drei serverseitigen Zahlen, ein zweiter für die drei clientseitigen. Auf `localhost` misst man sich selbst, deshalb erst nach Phase 2. **Vercels eigene Analytics helfen dabei nicht weiter, als sie es tun:** auf Hobby gibt es keine Custom Events (2.1), also beantwortet sie keine der sechs Fragen oben — sie zählt Aufrufe, mehr nicht. Das ist genau die Lücke, die 3.1 füllt.

  **Plan seit 2026-10-03: [PLAN-3.1-analyse.md](docs/plans/PLAN-3.1-analyse.md)** *(2026-10-04: Julian will die Ansicht online — `/admin/insights` hinter dem vorhandenen Admin-Cookie `bb_admin`, kein neues Token; und: Titelsuchen bei Händlern laufen heute **nicht** über `/go/`, auch nicht im Shop-Modus mit Partnerkennung — der Plan §4 schickt sie durch `/go/`, ohne offene Weiterleitung.)* (Julian: „mache erst einen plan was für kpis du bauen würdest und wie das analyse-dashboard aussieht“) — zwölf Kennzahlen, jede mit der Entscheidung, die sie auslöst, Leitzahl ist die Klickrate der Buchseite; ein Signal je Seitenbesuch aus dem Browser plus der exakte Zähler in `/go/`; die Ansicht im Cockpit; [Mock-up mit erfundenen Zahlen](docs/plans/PLAN-3.1-analyse-mockup.html). **Er korrigiert den Absatz darunter:** `/api/search`, `/api/works` und `/api/isbn` werden vom CDN einen Tag lang beantwortet (`s-maxage=86400`), ein Zähler auf dem Server sähe nur Cache-Fehltreffer — exakt zählt der Server nur `/go/`, alles andere muss aus dem Browser kommen. 3.1a ist damit der `/go/`-Zähler samt Token-Endpunkt (½ Tag), 3.1b die Signale aus dem Browser (1 Tag).

  **Neu bewertet am 2026-10-03** (Julian: „was brauchen wir für ein eigenes analyse-tool?"). Drei Befunde ändern den Plan: (1) **Die Klicks gehen heute verloren.** `lib/clicks.ts` schreibt eine Logzeile, und Vercel Hobby hält Logs etwa eine Stunde (CLAUDE.md) — seit dem 2026-09-07 ist also keine Zahl darüber erhalten, welcher Händler geklickt wird, genau die Zahl, die 3.3, die Partnerbewerbungen (4.1–4.3) und die Reihenfolge der Händler brauchen. (2) **Ein Speicher läuft schon:** die Redis des Spiels (F7.3, `lib/hotornot/store.ts`, `commandsFromEnv`), in Production verbunden; Vercel KV/Upstash neu anzulegen entfällt. (3) **Die Hälfte der Fragen braucht keinen Code im Browser:** Klicks je Händler/Markt/Linkart, Suchen ohne Ergebnis, Google-Anfragen je Tag und gesuchte Werke entstehen alle auf dem Server. Daraus der Vorschlag, **3.1 zu teilen**:
  - **3.1a — Zähler auf dem Server, jetzt, vor dem Shop-Modus** (etwa ein halber Tag, Claude): Tageszähler als Redis-Hashes (`HINCRBY insights:<tag>:clicks <provider>|<markt>|<art>`, ebenso `searches`, `searches-empty`, `google`, `works`), **nur Summen, keine Ereignisliste, nichts über den Leser** (E14, N11) — damit ist es kein personenbezogenes Datum und ein Satz in der Datenschutzerklärung genügt. Zählen nie blockierend und nie als Fehler (ein stummer Speicher kostet keine Weiterleitung). Bekannte Crawler werden am User-Agent erkannt und nicht gezählt, der User-Agent nicht gespeichert. Aufbewahrung: Tageshashes 13 Monate, dann `EXPIRE`. Eine Seite `/admin/insights` hinter `INSIGHTS_TOKEN` (Bearer, wie `SUGGEST_ADMIN_PASSWORD`), `noindex`, Tabellen ohne Diagramm-Bibliothek. Die Logzeile `bb.click` bleibt daneben.
  - **3.1b — Ereignisse aus dem Browser, nach einer Woche echter Besucher** (ein Tag): gesehene Cover vor dem Verlassen, Position des Klicks in der Suche, `differs`-Verdikt gesehen → Klick ja/nein; `/api/event` mit fester Typenliste, `navigator.sendBeacon` beim Verlassen, Rate-Limit-Bucket `events`. Erst dann sinnvoll, weil es ohne Besucher nur die eigenen Klicks misst.
  - **Was es nicht ersetzt:** Search Console (2.5) für die Anfragen *bei Google* und Vercel Web Analytics für Aufrufe und Herkunft — 3.1 beantwortet, was *auf* der Seite passiert. Die Partner-Dashboards bleiben die einzige Quelle für Verkäufe (3.3).
  - **Von Julian gebraucht:** ein `INSIGHTS_TOKEN` in Vercel (Production), das Ja zum Teilen, und ein Blick auf den Satz für die Datenschutzerklärung. Kein neues Konto, keine Kosten, solange die Redis im freien Kontingent bleibt (ein paar hundert Schreibbefehle am Tag).

## 6.89

**Von der Buchseite zurück zur Wand.** (Julian, 2026-10-03: „wenn man von einer wand auf eine detailseite geschickt wird muss es eine möglichkeit geben leichter zur wand zurückzukommen als nur über den browser zurückbutton“.) Eine Kachel merkt sich beim Klick ihre Wand (`components/cameFrom.ts`: Adresse mit Anker der Kachel, Name, Werk) in `sessionStorage`; die Buchseite liest das (`useCameFrom`) und setzt Namen und Ziel in den Zurück-Link der Kopfzeile, wenn das Werk dasselbe ist und keine Trefferliste in der Adresse steht. Kacheln tragen `id="t-<Werk>-<Cover>"` und `scroll-mt-24`, damit der Rückweg auf der Kachel landet. Wände: `CoverWall` mit `from` (Sammlungsseiten), `CollectionGrid` (Übersicht, Anker je Sammlung), `WallView` (Sammlungen der Leser). Nicht: die kuratierte Wand der Startseite — dorthin führt „Home“ ohnehin.

## 5.17a

**5.17a Eine Calibre-Datei auf der Seite hochladen und daraus eine Sammlung beginnen — Vorschlag, nicht gebaut; Julian entscheidet.** (Julian, 2026-10-03, zu 5.17: „das soll ja einfach erstmal nur eine sammlung initialisieren aus einer calibre datei, die man hochlädt oder verbindet".) 5.17 tut das für Julian allein, von seinem Mac aus; auf der Seite gibt es keinen Knopf dafür. Die Fassung für jeden Leser wäre ein dritter Weg auf `/create` neben Suche und Regalfoto: „From your Calibre library" nimmt `metadata.db` (bei Julian 1,1 MB für 445 Bücher), liest sie **im Browser** (die Datei verlässt das Gerät nicht; an den Server gehen nur Titel, Autor und ISBN je Buch) und legt wie der Foto-Import eine ungespeicherte Sammlung an, Treffer angehakt, Vorschläge als „maybe". Übernehmen lässt sich aus dem Lab `clean.ts` (Calibre-Titel glätten) und `assign.ts` (ISBN, sonst Autor und Titel; was ein Treffer ist) — beide rein und getestet, als eigener Schritt nach `lib/`. **Was die Messung dazu sagt:** 421 Bücher sind 593 Anfragen an Open Library und 4 Minuten; der Foto-Import hört bei 80 Büchern auf (`MAX_PHOTO_BOOKS`) und läuft in einer Anfrage — eine ganze Bibliothek braucht also Stücke mit Fortschritt und einen eigenen Eimer im Rate-Limit, sonst nimmt ein Leser mit 2.000 Büchern Open Library für alle anderen in Beschlag. „Verbinden" (Calibres Content-Server) geht aus einer Webseite nicht ohne Weiteres: der läuft im Heimnetz, und der Browser lässt eine https-Seite nicht dorthin. Der Rückweg in Calibre bleibt lokal (5.16). Aufwand: zwei Sitzungen (Datei im Browser lesen; Abgleich in Stücken und die Auswahl). Offen: ob es das für andere Leser überhaupt braucht, oder ob 5.17 für Julian genügt. Phasenfrei.

## 5.17b

**5.17b `/create` neu geordnet: ein Weg vorn, drei daneben.** (Julian, 2026-10-04: „überarbeite die oberfläche dieser seite. from a book sollte fokus oder erstes sein, sich klarer abgrenzen von from a collection. die beispielcollection sollte wyssberger sein, und 6 statt 4 cover zeigen. wahrscheinlich dann 4 wege zum anlegen, davon from a book herausgestellt. wenn man bei from a book eines anklickt, muss die seite automatisch runterscrollen zur coverauswahl“.) „From a book“ als abgesetzter erster Block auf getöntem Grund, die Coverauswahl direkt darunter; „Or start another way“ mit drei Karten nebeneinander (am Telefon untereinander): „From a collection“ (Hanspeter Wyss’ Ex-Libris-Umschläge vorgewählt, sechs Vorschau-Cover, darunter „Or start with 6 random favourites“), „From a photo“, „From your Calibre library“. Ein Klick auf ein Suchergebnis rollt die Seite zur Coverauswahl.

## 2.18a

**2.18a Vorladen aus.** Gemessen am 2026-10-05: ein Besuch von 81 s ließ 14 Buchseiten rendern, die niemand geöffnet hat, und je 4–6 Mal `/`, `/create`, `/versus` — `next/link` holt jeden sichtbaren Link, 39 Dateien nutzen es, nur `DecadeLink` schaltet es ab. Buchlinks und die Links in Kopf- und Fußzeile laden nur noch beim Zeigen mit der Maus vor; vorher und nachher an einer Sammlung zählen. Claude, 2 h, **zuerst**. Thema: Betrieb.

## 2.18n

**2.18n Crawler: ClaudeBot hat die Rechenzeit verbraucht — was dürfen Crawler?** — **Julian entscheidet.** Gemessen 2026-10-05 (2.18l): ClaudeBot folgt den Links von Buch zu Buch („More by …") in einen Raum ohne Ende — jede Werk-ID ist eine Seite, die beim ersten Abruf gerendert wird und den Katalog fragt — und holt jedes Bild über `/img`; dazu MJ12bot (719 Buchseiten in zwei Tagen). Plan 2.4 §3.3 nahm an, KI-Crawler kosteten kaum, weil sie nur vorgerenderte Seiten läsen; das ist widerlegt. Auf Pro kostet es wenig Geld (0,35 CPU-Stunden am Tag sind 6 Cent), aber es sind tausende Katalog-Anfragen von unserer Adresse, und Open Library sperrt, wer zu viel fragt. **Vorschlag:** `robots.ts` erlaubt den benannten KI- und SEO-Crawlern (ClaudeBot, GPTBot, CCBot, Bytespider, Amazonbot, Meta-ExternalAgent, MJ12bot, AhrefsBot, SemrushBot) nur die Seiten der Sitemap — `Disallow: /book/` mit einem `Allow` je veröffentlichtem Werk, `Disallow: /img/`, `Crawl-delay: 10`; Googlebot und Bingbot bleiben wie heute und werden an K14 beobachtet. Alternativen: Vercels Regelsatz „AI Bots" auf *Deny* (sperrt auch die Abrufe, mit denen Claude oder ChatGPT eine Seite für einen Leser lesen), oder nichts tun. Claude, 2 h nach der Entscheidung. Thema: Betrieb.

## 2.18k

**2.18k Ein Cover auf Zuruf ausblenden.** (J6, Julian 2026-10-05: „jetzt gleich"; offen seit dem [Risikoregister](risiken-2026-09-12.md), Abschnitt C.) Eine Liste von Cover-IDs im Repository, die Wand, Mosaik, Sammlungen, Spiel, Vorschaukarten und `/img` auslassen; ein Satz auf About mit der Adresse für Rechteinhaber (englisch und deutsch); ein Test je Weg. Claude, ½ Tag, **nach 2.18a**. Thema: Betrieb.

**Erledigt 2026-10-05** (nicht deployt): `data/hidden-covers.json`, `lib/hiddencovers.ts`, eingehängt an zwölf Stellen; `lib/__tests__/hiddencovers.test.ts` (13 Tests). → [Historie](history.md)

## 2.18o

**2.18o Bilder über Vercels Bildoptimierung, damit ein Deploy den Bild-Cache nicht leert.** (Julian, 2026-10-05, zum Befund aus 2.18k: „kann man das verbessern?".) Heute liegt jedes Bild unter einem Schlüssel mit der Deploy-Adresse im CDN; nach jedem Deploy holt jede Region jedes Bild neu durch `/img` und von Open Library. **Vorschlag:** `next/image` ohne `unoptimized`, Quelle ist die eigene Route als absolute Adresse (`remotePatterns`: `buyitscovers.com`, `/img/**`), `minimumCacheTTL` 30 Tage. Laut [Doku](https://vercel.com/docs/image-optimization) gilt dann: der Schlüssel ist Projekt + Quell-URL + Breite + Qualität + `Accept`, **ein Deploy leert ihn nicht**, ein globaler Cache steht hinter den Regionen, und unsere Funktion läuft je Bild und Breite einmal statt je Region und Deploy. Das Ausblenden (2.18k) bleibt dicht, weil `/img` die Quelle ist und 404 antwortet; das Bild im Optimierungs-Cache leert `vercel cache invalidate --srcimg <url>` ohne Deploy. **Kosten auf Pro** (Liste, gelesen 2026-10-05): Transformation 0,05–0,08 USD je 1.000, Cache-Schreiben 4–6,40 USD je Million 8-KB-Einheiten, Cache-Lesen 0,40–0,64 USD je Million — bei geschätzt 40.000 verschiedenen Bildern im Monat rund 3–5 USD; dagegen spart es die Hälfte der CPU (2.18l) nach jedem Deploy und Open-Library-Abrufe. **Zu beachten:** `useLoadingScene` lädt Bilder unter genau der Adresse der Kachel vor (sonst doppelt), `retryCoverSrc` hängt `?retry=1` an, die Ausgabe wird WebP/AVIF (kleiner, aber neu codiert — ansehen), die Signaturen (`lib/coverhash.ts`) holen weiter die Originale. Analyse: K14 zeigt danach weniger `img`; K15 braucht eine Zeile für die Bildoptimierung. **Julian entscheidet** (ein paar Dollar im Monat gegen die CPU-Spitze nach jedem Deploy); Claude, ½ Tag. Thema: Betrieb.

**Erledigt 2026-10-05.** → [Historie](history.md)

## 2.18b

**2.18b Messung: was ein Besuch kostet.** Lokal gegen `next start` mit zählenden Attrappen für Katalog und Redis: Anfragen, Funktionsaufrufe, Redis-Befehle, Katalog-Anfragen und Bytes je Seitentyp; ersetzt die Überschläge in Plan §3. Claude, ½ Tag. Thema: Betrieb.

**Erledigt 2026-10-05.** Werkzeug `lab/visitcost/`, Ergebnisse `lab/visitcost/results.json`, Tabelle in PLAN-2.18 §3. → [Historie](history.md)

## 2.18p

**2.18p Die Jahrzehnte-Seite rendert bei jedem Aufruf.** (Befund aus 2.18b, 2026-10-05.) `/book/[id]/decades` hat `revalidate = 86400`, aber kein `generateStaticParams`; der Build stuft sie als dynamisch ein (ƒ), und `next start` antwortet zweimal hintereinander mit `Cache-Control: private, no-cache, no-store`. Jeder Aufruf rendert also in einer Funktion und liest den Katalog aus dem Datencache — bei 322 Seiten, die `robots.txt` den Crawlern freigibt. Dasselbe gilt für die deutsche Spiegelseite und vermutlich für `/book/[id]/cover/[coverId]`. **Vorschlag:** `generateStaticParams` mit leerer Liste (Rendern beim ersten Abruf, dann ISR) und mit `lab/visitcost` nachmessen. Claude, 1 h. Thema: Betrieb.

## 6.91

**6.91 Ein Chip „ISBN“ unter der Hauptsuche.** (Julian, 2026-10-05, zum Vergleich mit my9books.com: „ja, einbauen mit drittem feld unter der suche "ISBN"“, dann „ich wollte es nur in der hauptsuche einbauen, nicht für das shelfportrait“.) Die Suche erkannte eine eingegebene ISBN schon seit 6.29 an der Prüfziffer und führte bei genau einem Treffer auf ihre Ausgabe — nur sah das niemand: das Feld fragt nach „A title, or a title and author“. my9books.com zeigt ein eigenes ISBN-Feld (docs/vergleich-my9books.md). Ein dritter Chip neben den beiden Modi aus 6.60 macht den Weg sichtbar, ohne einen neuen zu bauen. Zuerst irrtümlich als drittes Feld im Shelf-Portrait-Editor gebaut und vor dem Push wieder entfernt.

**Erledigt 2026-10-05.** → [Historie](history.md)

## 5.6a

**5.6a Kanäle unterscheidbar messen.** **Gebaut 2026-10-04, auf dem Branch, nicht deployt** (Julian: „baue 5.6 für das analyse-tool"): Herkunft je Plattform, `?via=` aus der Liste `VIA`, Signal `landing` aus `NavMemory`, Kanal je Buchbesuch, Karte „Kanäle" (K14) in `/admin/insights`, neuer Satz in der Datenschutzerklärung EN/DE — **wartet auf Julians Freigabe des Satzes, dann Deploy**; [Historie](docs/history.md#2026-10-04--kanäle-messbar-roadmap-56a). (Claude, Freigabe des Datenschutz-Satzes durch Julian; [Plan §3](docs/plans/PLAN-5.5-5.6-kanaele.md#3-messung-56a).) Heute fallen Reddit, Pinterest, Instagram in `social`, Hacker News und Product Hunt in `other`, In-App-Browser ohne Referrer in `direct`, und Sammlungs- und Wandseiten senden kein Signal — ein Launch verpufft ungemessen, und 5.7 kann „Referrer pro Kanal" nicht beantworten. Drei Teile: Herkunftsklassen je Plattform, Kanal-Marke `?via=<feste Klasse>` für selbst gesetzte Links (gewinnt über den Referrer), ein Landing-Signal für `/collections/<slug>`, `/c/<id>` und die Startseite ohne ID; dazu eine Tabelle „Kanäle" in `/admin/insights`. Fällt unter Punkt 6 der Analyse-Regel (CLAUDE.md). **Vor jedem Launch-Beitrag.**

**Erledigt 2026-10-05.** → [Historie](history.md)

## 5.10m

**5.10m /curate bearbeitet ab dem neuesten Stand; die Zählzeile unter einer Sammlung ist weg.** Julian, 2026-10-05, mit einem Bildschirmfoto der Hugo-Wand: „kill the sub-header and change the curate-site so i can easily change collections from the newest version“. Die Zeile „75 books by 50 authors, each with a cover from Open Library, not all of them chosen by hand yet.“ steht auf keiner Sammlungsseite mehr (die Metadaten behalten sie). Auf /curate hat jede Zeile der Sammlungsliste „Edit“: es öffnet den zuletzt geänderten Entwurf, der noch genau den Stand der Seite hält, sonst wird einer kopiert. Kopiert wird der Stand der Seite (`liveRecords`: Datei plus von /curate veröffentlichte Entwürfe), auch bei „Continue …“; vorher kopierte die Route `data/collections.json` allein.

**Erledigt 2026-10-05.** → [Historie](history.md)

## 5.19

**5.19 Eine Goodreads-Liste als Anfang für eine Sammlung oder ein Shelf-Portrait.** **Wer:** Julian entscheidet den Weg, Claude baut. (Julian, 2026-10-05: „is there a way to collect the goodreads list from a user or a public list so people can start off these for their collections or shelfportraits? for the latter one could paste a link for example and then browse through the list like through our curated one“.) Geprüft am selben Tag, aufbauend auf 6.11 (keine API seit 2020, Nutzungsbedingungen verbieten Kopieren und automatisierten Zugriff, Goodreads gehört Amazon und damit hängt 4.2 daran). **Drei Wege, nach Sauberkeit geordnet:**
  1. **Die eigene Export-Datei (empfohlen).** Goodreads → My Books → Import and export → „Export Library“ liefert `goodreads_library_export.csv` mit Title, Author, ISBN, ISBN13, Exclusive Shelf (read, currently-reading, to-read), Bookshelves, My Rating. Die Datei wird **im Browser** gelesen wie `metadata.db` bei 5.17a; aus jeder Zeile wird ein `BookQuery` (`lib/calibre/clean.ts`), und der vorhandene Abgleich (`matchCalibreBooks`, `/api/walls/calibre`, je Anfrage 8, höchstens 500 Bücher) ordnet sie Open-Library-Werken zu — kein einziger Abruf bei Goodreads, nichts von dort bei uns gespeichert außer den Titeln, die der Leser selbst mitbringt. Ein Regal-Filter (read / to-read / eigene Regale) vor dem Abgleich. Nachteil: nur im Web, nicht in der App, und der Export braucht manchmal Minuten. Neu wäre nur ein CSV-Leser in `lib/` mit Test; für `/create` ein dritter Weg neben Foto und Calibre, für `/shelfportrait` eine Browse-Liste „Your Goodreads shelf“ aus den abgeglichenen Werken, die nur im Browser lebt.
  2. **Einfügen statt Link.** Der Leser markiert eine Goodreads-Seite (eine öffentliche Liste wie „Best Books Ever“ oder ein Regal) und fügt den Text ein; die Seite liest Zeilen der Form „Titel by Autor“ heraus und gleicht sie wie in 1. ab. Funktioniert auch für **fremde, öffentliche Listen**, ohne dass der Server Goodreads fragt — der Leser kopiert, wir lesen nur Titel und Autor. Unschärfer als 1. (keine ISBN, Text-Layout kann sich ändern), deshalb Treffer als „maybe“ wie bei Calibre.
  3. **Link einfügen, der Server holt die Liste — nicht empfohlen.** Technisch geht es: ein öffentliches Regal hat einen RSS-Feed (`goodreads.com/review/list_rss/<user-id>?shelf=read`, gemessen 2026-10-05: HTTP 200, XML mit Titel, Autor, `book_id`, ISBN, Cover-URL), eine öffentliche Liste (`/list/show/…`) ist HTML. Aber `robots.txt` verbietet `/review/list_rss` und `/review/list` für alle Crawler (`/list/show` nicht), die Nutzungsbedingungen verbieten den automatisierten Zugriff ohnehin, und Anfragen aus Vercels Adressen laufen in Amazons Bot-Abwehr wie bei 2.4 und §9.3 Schritt 16. Dasselbe Risiko für das Amazon-Konto wie in 6.11 — für eine Bequemlichkeit, die 1. und 2. fast ganz abdecken.
  **Claudes Rat:** 1. bauen (der Abgleich steht schon), 2. als zweiten Schritt, wenn Leser nach fremden Listen fragen; 3. nicht. Vor dem Bau: Datenschutz — die Datei verlässt den Browser nicht, nur Titel, Autor und ISBN gehen an `/api/walls/calibre` wie heute; der Satz in der Datenschutzerklärung zu Calibre deckt das wahrscheinlich, Julian prüft ihn. Analyse-Regel 3 (neue Herkunft) prüfen. Ersetzt die Zeile „Goodreads-CSV-Import“ unter „Zurückgestellt“. Thema: Sammlungen

**Erledigt 2026-10-05**, nur Weg 1 und nur für Sammlungen, als Umschalter in der Calibre-Karte (Julian). → [Historie](history.md)

## 6.92

**6.92 Knöpfe auf dem Telefon besser treffbar; „See all“ wieder neben „Collections“.** Julian, 2026-10-06: „ich habe probleme manche buttons auf dem handy zu drücken. irgendwie reagieren die nciht sauber“ und „bei den collections auf der startseite sollte das "see all" doch wieder zurück“. Ohne Angabe, welche Knöpfe; gemessen wurde auf sechs Seitentypen bei 375 px, ob ein Knopf verdeckt ist (nein) und wie groß er ist (viele 20–30 px). Abhilfe: unsichtbare Tippfläche auf Touch-Geräten, mehr Polsterung beim wichtigsten Knopf des Shelf-Portraits. „See all“ steht wieder rechts neben der Überschrift, ohne Pfeil.

**Erledigt 2026-10-06.** → [Historie](history.md)

## 6.93

**6.93 Ein Marktwechsel auf der Buchseite lädt nur die Händlerlinks neu.** Julian, 2026-10-06: „wenn man den markt in der detailansicht eines covers umstellt, wird die ganze seite neugeladen. sollten nicht nur die händlerlinks neugeladen werden?“ Die Händlerlinks werden jetzt im Browser neu gebaut; Wand, Ladeszene und ISBN-Abfragen bleiben stehen.

**Erledigt 2026-10-06.** → [Historie](history.md)

## 0.13

**0.13 Alarm, bevor das Google-Kontingent voll ist.** (Julian, 2026-09-09: „stelle mir Vercel so ein, dass ich Bescheid bekomme, bevor mein Google-Tageslimit gesprengt wird.“) **Vercel kann das nicht** — und das ist keine Einstellung, die man findet, sondern eine Eigenschaft der Lage: Vercel sieht nur die eigenen Anfragen, nicht Googles Zähler, und die Seite selbst darf nicht mitzählen (Datencache, N9). Dazu die Grenzen des Hobby-Plans, am 2026-09-09 nachgelesen: **Cron nur einmal am Tag** und höchstens zwei je Projekt, mit einer Stunde Streuung; **Log Drains und Log-Alarme erst ab Pro**, und dann noch mit einem fremden Ziel (Datadog, Axiom) davor. Ein Alarm über Vercel wäre also teurer, gröber und ungenauer als der, den Google verschenkt.

  **Der Alarm gehört in Cloud Monitoring, weil dort der einzige ehrliche Zähler steht** — er zählt, was wirklich bei Google ankam, nicht was diese Seite abgeschickt hat. Kostenlos: Google berechnet Alarmrichtlinien frühestens ab dem 1. September 2027 (dann 0,35 USD im Monat je Metrik-Verweis). Zehn Minuten in der Konsole:

  1. **IAM & Verwaltung → Kontingente und Systemlimits**, nach Dienst `Books API` filtern, Zeile **„Queries per day"** (das Limit aus der Fehlermeldung `quota metric 'Queries' … of service 'books.googleapis.com'`).
  2. Rechts im Zeilenmenü **„Nutzungswarnung erstellen"** (*Create usage alert*), Schwelle **80 %**, als Kanal die eigene **E-Mail**, anlegen.
  3. **Einmal prüfen, dass die Mail wirklich kommt:** Schwelle vorübergehend auf einen Wert unter dem heutigen Verbrauch setzen (5 %), auf die Mail warten, dann zurück auf 80 %. Ein Alarm, von dem niemand weiß, ob er auslöst, ist keiner.
  4. Ergebnis hier eintragen: hat die Zeile das Menü, wie lange lag die Mail hinter dem Verbrauch, und bei welchem Stand kam sie.

  **Von Hand, falls die Vorlage fehlt** (nicht jeder Dienst liefert Kontingent-Metriken): Monitoring → Alerting → Richtlinie mit PromQL, `quota/rate/net_usage` gegen `quota/limit`, Verhältnis > 0,8. Für ein Tageslimit ist der **Ausrichtungszeitraum 23 Stunden**, nicht 24 — PromQL darf nur 25 Stunden Daten verlangen und der Aligner legt eine Stunde drauf.

  **Drei Haken, die dazugehören:**
  - Der Alarm setzt vermutlich ein **verknüpftes Abrechnungskonto** voraus (0.3). Das kostet für die Books API nichts, ist aber eine Entscheidung und keine Nebensache — zuerst 0.3, dann dieser Punkt.
  - 80 % sind **200 Anfragen Rest**, unter Last Minuten. Die Mail ist ein Anlass hinzusehen, kein Puffer.
  - Solange ein Schlüssel Arbeit und Betrieb bedient (**0.2**), schlägt der Alarm auch bei einer Entwicklungssitzung an, und der Betrieb merkt nichts davon.

  *Codeseitig erledigt 2026-09-09 (Claude): `lib/googlequota.ts` schreibt jetzt **eine ungeschützte Zeile** `bb.google {"event":"daily-limit"|"rate-limit","pausedForS":…,"until":…,"at":…}`, genau eine je Öffnung des Automaten, nach dem Muster von `lib/clicks.ts`. Vorher stand dort ein `debug()`-Aufruf, und weil `DEBUG` in der Produktion nicht gesetzt ist, hinterließ der Tag, an dem Google zumachte, **keine Spur außer in der Cloud-Konsole**. Das ist die Nachricht „es ist passiert", nicht „es passiert gleich" — die kann nur Google geben. Tests in `lib/__tests__/googlequota.test.ts`; SPEC N9 nachgezogen.*

**Erledigt 2026-10-06.** → [Historie](history.md)

## 6.47

**6.47 Die Suche belastet noch den `google`-Eimer.** (Nebenbefund aus [PLAN-2.4-firewall](docs/plans/PLAN-2.4-firewall.md) §6, eingetragen 2026-09-14.) `app/api/search/route.ts` ruft `rateLimited(request, 'search', 'google')`, obwohl `lib/search.ts` seit dem 2026-09-07 keine Google-Anfrage mehr stellt. Das bremst zu früh, nicht zu spät, ist also harmlos, widerspricht aber der Regel, `google` nur dort zu belasten, wo eine Google-Anfrage möglich ist (CLAUDE.md, SPEC N10). Zu tun: `'google'` dort streichen und die Beschreibung der Rate-Limits in CLAUDE.md nachziehen, die die Suche noch als Google-Aufrufer nennt. Eine halbe Stunde, Claude.

**Erledigt 2026-10-09.** → [Historie](history.md)

## 6.64

**6.64 Ein Zurück-Link.** (Aus der [Durchsicht von außen](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): „‹ Results“, „‹ Home“, „← The wall“.) `BackLink` aus `components/BookDetail.tsx:61` als eigene Komponente, die Jahrzehnte-Seite (`app/book/[id]/decades/page.tsx:123`) und jeder andere `SiteHeader left=` benutzen sie; das Ziel bleibt je Seite verschieden, Zeichen und Trefferfläche werden gleich. Eine halbe Stunde, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

**Erledigt 2026-10-09.** → [Historie](history.md)

## 6.70

**6.70 Keine Nicht-Cover im Mosaik einer Karte.** (Aus der [Durchsicht von außen](docs/tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): Buchrücken, leere Vorsatzblätter, halbe Scans in den Mosaiken der Treffer.) Der Mosaik-Pfad (`?summary=1`) holt keine Signaturen, `looksLikeScannedPage` greift dort nie. Zwei Stufen ohne neue externe Anfrage: für Werke im Index die Signaturen von der Platte (`indexSignatures`) und nach hinten sortieren wie auf der Wand; für alle anderen im Browser das Seitenverhältnis prüfen (0,5–0,85 wie F7.2) und die Kachel mit dem nächsten von sechs Kandidaten füllen. Nichts wird gelöscht. Ein halber Tag, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

**Erledigt 2026-10-09.** → [Historie](history.md)

## 1.13

**1.13 Google Books findet mit Feldsuche nichts mehr.** (Gefunden 2026-10-09 beim Bau von 5.5b.) Mit dem Schlüssel der Seite antwortet Google auf jede Suche mit `isbn:`, `intitle:` oder `inauthor:` mit `totalItems: 0` und ohne Fehler — auch für *To Kill a Mockingbird* (Harper Perennial 2006, 9780061120084) und `isbn:9780439708180`; dieselbe Anfrage ohne Operatoren („to kill a mockingbird“, 353) antwortet. Die Produktion gab beim einen Prüfabruf für 9780061120084 ebenfalls `covers: []`. Beide Google-Aufrufe der Seite benutzen die Operatoren (`lib/sources/googlebooks.ts` Z. 49 und 76): die Titelsuche auf Seite 0 und die ISBN-Abfrage des Urteils. **Folge:** jedes Urteil wird `unknown` („kein Verlagsbild“) statt `unavailable` — ein Ausfall, der als Befund erscheint (N12), und seit 6.100 führt dann überall AbeBooks; der Ausweg über Open Library (1.12) springt nicht an, weil Google formal antwortet. Seit wann, ist unbekannt (Logs halten eine Stunde). **Vorschlag (Claude):** ein Prüfstein — antwortet Google auf eine bekannte ISBN mit null Treffern, gilt Google wie bei `dailyLimitExceeded` als nicht gefragt, und das Urteil geht den Weg aus 1.12; dazu morgen einmal nachsehen, ob es vorübergehend war. **Am Abend des 2026-10-09 erneut geprüft, je eine Anfrage:** `isbn:9780061120084` 0, `intitle:mockingbird inauthor:lee` 0, „to kill a mockingbird“ 355 — unverändert. Wartet auf Julian. Thema: Kauf-Links

**Erledigt 2026-10-09.** → [Historie](history.md)

## 6.3

**6.3 Die Ladeszene endet zu spät, wenn ein Sprachfilter gesetzt ist. [T15]** *1984* mit `lang=de`: über 20 Sekunden Bühne, weil `leadLanguagesSettled` auf die deutsche Gruppe wartet und deutsche Ausgaben bei Open Library erst auf Seite 3 bis 4 liegen; ohne Filter war dieselbe Seite nach 8 Sekunden da. Die Obergrenze greift, aber 20 Sekunden fühlen sich wie ein Hänger an. Kandidaten: die Wand früher zeigen und den gewünschten Reiter nachrücken lassen, sobald er da ist (das war genau das, was 2026-09-07 abgestellt wurde, also nur mit ruhigem Übergang); oder die Grenze von 300 geprüften Ausgaben auf 200 senken; oder während der Wartezeit sagen, worauf gewartet wird. **Stand 2026-10-09** (Julian: „haben wir noch sprachfilter?“): Sprach-Pillen gibt es seit 6.60 nicht mehr; `?lang=` kommt nur noch über eine alte Adresse oder wird von der Kopfzeilen-Suche weitergetragen. Der Fall trifft also kaum noch jemanden — Vorschlag: schließen, sobald Julian zustimmt.

**Erledigt 2026-10-09.** → [Historie](history.md)

## 6.87

**6.87 Open Librarys robots.txt sperrt `/search` — auch `search.json`?** — **Julian entscheidet.** (Befund eines Agenten, 2026-09-30, selbst nachgesehen.) `https://openlibrary.org/robots.txt` hat unter `User-agent: *` die Zeile `Disallow: /search`; als Präfix trifft sie auch `/search.json`. Das nutzen die Suche der Website (`lib/sources/openlibrary.ts`) und die Lab-Werkzeuge (`from-openlibrary.ts`, die Listen-Agenten). Dagegen steht, dass Open Library `search.json` als öffentliche API dokumentiert und zur Nutzung einlädt (openlibrary.org/dev/docs/api/search); robots.txt richtet sich an Crawler. Zu klären: bei Open Library nachfragen oder die Nutzung so lassen, und ob die Lab-Agenten künftig ohne `search.json` auskommen sollen (ISBN- und Werk-Abfragen sind nicht betroffen).

**Erledigt 2026-10-09.** → [Historie](history.md)

## 2.12

**2.12 Antwort-Header und `security.txt`.** (Sicherheits-Durchsicht 2026-10-02, §3.) Die Produktion schickt außer `strict-transport-security` keinen Sicherheits-Header. In `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`, eine `Permissions-Policy`, und eine `Content-Security-Policy` **zuerst als Report-Only**, weil Next eigene Inline-Skripte schreibt und Vercels Analytics dazukommt. Dazu `/.well-known/security.txt` mit der Adresse aus dem Impressum. Claude, halber Tag.

**Erledigt 2026-10-09.** → [Historie](history.md)

## 6.71b

**6.71b Der Zähler der Wand läuft beim Nachladen.** Abgetrennt am 2026-09-30 von 6.71 (Teil b aus Teil A der Durchsicht, A4): „254 covers · 1,100 of 1,180 editions checked“ → 283 → 287, die Reiter zählen mit. Solange Seiten nachkommen „so far“ und Reiter ohne Zahl, Endzahlen erst nach der letzten Seite; E17 (Reiter frieren ein) beachten. Ein bis zwei Stunden, Claude. [Plan](docs/plans/PLAN-6.63-alltag.md)

**Erledigt 2026-10-09.** → [Historie](history.md)

## 2.19

**2.19 Datenschutzerklärung: Leser-Sammlungen, `bb_visitor`, Regalfoto an Anthropic.** ([Red-Team 2026-10-09](docs/red-team-2026-10-09.md) H1, hoch.) Beides läuft in der Produktion (Historie 2026-10-0x: `ANTHROPIC_API_KEY` gesetzt, `POST /api/walls` live), `app/privacy/page.tsx` nennt weder das Cookie (2 Jahre, `lib/walls/owner.ts:14`) noch den gespeicherten Hash, die freien Texte ohne Löschfrist, den Meldezähler, noch dass ein Foto als Base64 an Anthropic (USA) geht (`lib/recognize.ts:293–317`; sonst nichts); Z. 62 sagt noch „does not set a tracking cookie“. 5.13a nannte den Absatz als Voraussetzung. Zwei Abschnitte (Entwurf in PLAN-5.13-wand-funnel.md), ein Satz neben dem Foto-Knopf — **Vorschläge zur Abnahme (2026-10-10, Julian: „nur diesen teil nehmen“ zum Foto; den Cookie-Satz „zeig ihn mir zur abnahme“; 2026-10-10 beide abgenommen, der Cookie-Name gestrichen — „streich den cookie namen“):** *Foto:* „Your photo is sent once to Anthropic, a company in the United States, whose model reads the book titles on it. We send the picture and nothing else — no name, no cookie, no address — and we do not keep it: it is not stored on our side and does not appear in our logs. Anthropic processes it to answer and, under its API terms, does not use it to train its models.“ / „Dein Foto geht einmal an Anthropic, ein Unternehmen in den USA, dessen Modell die Buchtitel darauf liest. Wir schicken das Bild und sonst nichts — keinen Namen, kein Cookie, keine Adresse — und wir behalten es nicht: Es wird bei uns nicht gespeichert und erscheint nicht in unseren Protokollen. Anthropic verarbeitet es, um zu antworten, und verwendet es nach seinen API-Bedingungen nicht zum Trainieren seiner Modelle.“ *Cookie:* „If you make a collection, your browser gets a cookie with a random ID, set only at that moment and kept for two years. It tells this site which collections this browser may change, nothing else; the site stores a one-way hash of the ID next to each collection, not the ID itself. If you only look, no cookie is set. Delete it and your collections stay online, but can be changed from this browser only after you paste your ID again.“ / „Legst du eine Sammlung an, bekommt dein Browser ein Cookie mit einer zufälligen ID, nur in diesem Moment gesetzt und zwei Jahre gültig. Sie sagt dieser Seite, welche Sammlungen dieser Browser ändern darf, sonst nichts; die Seite speichert neben jeder Sammlung einen Einweg-Hash der ID, nicht die ID selbst. Wer nur schaut, bekommt kein Cookie. Löschst du es, bleiben deine Sammlungen online, lassen sich von diesem Browser aber erst wieder ändern, wenn du deine ID erneut einfügst.“ Die Trainings-Klausel der API-Bedingungen am Tag des Einbaus nachlesen, nicht aus dem Gedächtnis — zwei Zeilen in recht-hobbyseite.md §3.2, Deutsch dazu. Claude 2 h, **Julian nimmt den Text ab**. Thema: Recht

**Erledigt 2026-10-10.** → [Historie](history.md)

## 6.109

**6.109 Die drei Einladungen unter dem Suchfeld als Karten mit Vorschau — Mock-up.** (Julian, 2026-10-14: „wir müssen die mehr herausstellen. kannst du ein mock up machen, wie es aussehen würde, wenn es für jeden der drei punkte einen thumbnail mit vorschau gäbe?“) Gebaut als Mock-up hinter `/?invites=cards`, nur unter `next dev` (`components/HomeInviteCards.tsx`): Spiel — zwei Cover schräg mit „or“; eigene Sammlung — drei Cover im Fächer; Shelf-Portrait — ein Neuner-Raster; je Überschrift und ein Satz, Cover aus den schon geladenen Sammlungen (keine Anfrage mehr). Desktop drei Karten nebeneinander (je 278 px hoch), Telefon gestapelt mit Bild links (je 146 px, zusammen ~470 px — schiebt „Start with a classic“ eine Bildschirmhöhe nach unten). Bilder lokal in `docs/tests/2026-10-14-invites-*.png`. **Zweite Fassung 2026-10-14** (Julian: „probiere wie es aussieht, wenn die vorschauen am ende der startseite stehen“): `/?invites=bottom` — die drei Textlinks bleiben unter dem Suchfeld, die Karten stehen am Seitenende unter den Sammlungen mit der Überschrift „More to do here“ (deutsch „Was es hier noch gibt“); Desktop je 259 px, Telefon je 146 px, kein Querscrollen. **Julian entscheidet:** oben statt der Links, unten zusätzlich, oder beides; am Telefon gestapelt oder als Wisch-Reihe. Thema: Startseite

**Gebaut 2026-10-15.** → [Historie](history.md)

## 2.18c

**2.18c Die Redis vom heißen Pfad.** Startseite, `/collections` und `/c/<id>` fragen heute bei jedem Aufruf (3 `GET` mit ganzen Sammlungen, bzw. 2 `GET` + 1 `HINCRBY`). `liveRecords` 60 s je Instanz, verworfen beim Veröffentlichen; Sammlungen der Leser aus einem Cache mit Etikett; Aufrufzähler gebündelt; schweigt der Speicher, fragt die Instanz 30 s nicht. Claude, 1 Tag. Thema: Betrieb. **Gemessen 2026-10-05 (2.18b):** `/collections/<slug>` liest `collections:content`, `:published` und `:order` zweimal je Aufruf (`generateMetadata` und die Seite rufen `findCollection` je einmal, ohne `cache()`), also 6 statt 3 `GET`. **Teil erledigt 2026-10-05:** `liveRecords` läuft durch React `cache()`, eine Sammlungsseite fragt Redis 3- statt 6-mal (nachgemessen). Offen bleibt der Kern: Startseite und Sammlungen ganz ohne Redis im Rendern.

**Erledigt 2026-10-17.** → [Historie](history.md#2026-10-17--die-redis-vom-heißen-pfad-roadmap-218c)

## 2.18d

**2.18d Analyse gebündelt.** Ein Seitensignal kostet 4 Redis-Befehle; je Instanz sammeln und höchstens alle 10 s schreiben, Schalter `INSIGHTS=off`. Berührt 3.1 (Plan §4, Summentest). Claude, ½ Tag. Thema: Betrieb. **Gemessen 2026-10-05 (2.18b):** die CPU-Messung (2.18l) schreibt je Instanz und 30 s einen Stoß von 14–35 `HINCRBY`, je ein Befehl je Feld; gebündelt wäre es ein Befehl. **Teil erledigt 2026-10-05:** die CPU-Messung schreibt eine Abgabe als ein `EVAL` (Lua: alle `HINCRBY` und das `EXPIRE`), nachgemessen 1 statt 5–35 Befehle. Offen bleiben das Signal `/api/seen` und der Schalter `INSIGHTS=off`.

**Erledigt 2026-10-17.** → [Historie](history.md#2026-10-17--analyse-gebündelt-roadmap-218d)

## 2.18g

**2.18g Betriebsblock in `/admin/insights`.** Belegter Speicher, Verbindungen und Befehle je Sekunde der Redis, Zahl der Sammlungen, Fotoausgaben und Google-Stopps des Tages, je mit ihrer Grenze. Claude, ½ Tag. Thema: Betrieb. **[Red-Team 2026-10-09](red-team-2026-10-09.md) B1:** beide Uptime-Monitore sehen die zwei wahrscheinlichsten Ausfälle nicht (Suche aus der CDN, Startseite aus der Datei): ein `/api/health` (`no-store`, ein Redis-`GET`, Zustand des OL-Schalters, kein OL-Aufruf) als dritter Monitor, ein täglicher Herzschlag aus `/admin/insights`; `sendAlert`-Fehler liest niemand. Dazu B6: Stimmen `RPUSH` ohne Trim, Alarm bei 75 % Füllstand. **Weg festgelegt 2026-10-10 (Julian: „ok“):** `/api/health` mit `no-store` — ein Redis-`GET` binnen 2 s, der Zustand des OL-Schalters und des Google-Schalters, ohne OL zu fragen; Antwort `ok` oder `degraded: redis|openlibrary|google` als Text, UptimeRobot prüft auf das Wort; dazu ein täglicher Herzschlag per Mail mit drei Zahlen aus `/admin/insights`, damit Ausbleiben selbst ein Signal ist. Halber Tag. **Teil B1 gebaut 2026-10-10:** `GET /api/health` (`lib/health.ts`, `no-store`, Text): ein Redis-`GET` mit 2 s Grenze, die Google-Schalter aus dem Speicher, keine Open-Library-Anfrage; 200 „status: ok“ oder 503 „status: degraded“ — nur der Store entscheidet, Google ist Auskunft (Eimer `health` 10/min). `GET /api/heartbeat` (`lib/heartbeat.ts`), von Vercel Cron jeden Morgen 06:00 UTC (`vercel.json`), nur mit `Authorization: Bearer $CRON_SECRET`: eine Mail mit den Buchseiten-Besuchen und Shop-Klicks von gestern und dem Zustand von Store und Google, höchstens eine je Tag (`sendAlert`-Schlüssel `heartbeat:<tag>`); „could not be read“ statt einer Null, wenn der Store schweigt. **Erledigt 2026-10-10:** `CRON_SECRET` gesetzt (Claude, auf Julians Wort); deployt (d6288bb), einmal geprüft: `/api/health` 200 „status: ok“, Redis 2 ms; dritter UptimeRobot-Monitor „buyitscovers – Health (Redis, Google)“ (Keyword, Alarm wenn „status: ok“ fehlt, alle 5 min, Mail an Julian), in Julians Chrome angelegt, nachdem er sich angemeldet hatte. **Offen in 2.18g:** der Betriebsblock auf `/admin/insights`, der Füllstand-Alarm (mit der Länge der Stimmenliste, 2.20) und dass niemand `sendAlert`-Fehler liest. **Vorgehen für den Rest (2026-10-10):** Füllstand — `INFO memory` gibt es über REST nicht in allen Transporten; stattdessen `DBSIZE` plus die Längen der großen Listen (`LLEN` der Stimmen je Pool, `walls:all`, `curate:drafts`) und der gespeicherten Bytes eines Stichprobenwerts — in den Herzschlag und in `/api/health` als Zeile „store: n keys, votes m“; ein Alarm-Mail, wenn eine Liste eine Schwelle überschreitet (Stimmen 2 Mio., Wände 1.800 = 90 % von `WALLS_CAP`). Betriebsblock auf `/admin/insights` — dieselben Zahlen plus Googles und des Prüfsteins Zustand, plus die letzte Morgenmail (Datum, Ergebnis von `sendAlert`), damit ein `failed` sichtbar wird. Ein halber Tag.

**Erledigt 2026-10-17.** → [Historie](history.md#2026-10-17--betriebsblock-und-füllstand-roadmap-218g)

## 2.18h

**2.18h Fotos schließen, wenn der Speicher schweigt.** Entschieden 2026-10-05 (J3): ja. Heute läuft ein Foto weiter, wenn Zähler und Budget nicht lesbar sind; bei erschöpften Redis-Verbindungen bindet das Tagesbudget also gerade dann nicht, wenn viele kommen. Claude, 1 h. Thema: Betrieb. **[Red-Team 2026-10-09](red-team-2026-10-09.md) B4:** bestätigt — `today = 0`, `spentBefore = 0` bei Redis-Fehler (`app/api/walls/photo/route.ts:60–83`); dazu ein Nebenläufigkeits-Tor und der OL-Schalter vor den bis zu 200 Katalogsuchen je Foto.

**Erledigt 2026-10-17.** → [Historie](history.md#2026-10-17--fotos-schließen-wenn-der-speicher-schweigt-roadmap-218h)

## 2.20

**2.20 Deckel in der Redis: Meldungen, Wände, Stimmen.** ([Red-Team 2026-10-09](red-team-2026-10-09.md) M1, M2, B6.) (1) Fünf anonyme POSTs nehmen jede Leser-Sammlung von der Liste und schicken zwei Mails (`app/api/walls/[id]/report/route.ts:23`): eine Meldung je Besucher-Hash (`HSETNX`) oder signierter Token wie beim Spiel, Mail-Deckel je Stunde. (2) `POST /api/walls` ohne Deckel je Besitzer oder global; ~800 gespeicherte Wände füllen 250 MB, und `noeviction` lässt dann **alles** Schreiben scheitern: globaler Zähler wie `LINK_CAP`, Deckel je Besitzer (50), `EXPIRE` auf Besitzerlisten ungespeicherter Wände; dasselbe kleiner für Entwürfe und Vorschläge. (3) Stimmen `RPUSH` ohne Trim: `LTRIM` oder Deckel je Pool. Claude, ein Tag. Hängt mit 2.11 und 2.18g zusammen. Thema: Betrieb **Vorschlag im Einzelnen (2026-10-10, Julian: „ok, mach vorschläge“):** (1) *Meldungen:* `HSETNX walls:reported:<id> <besucher-hash> 1` — ohne `bb_visitor`-Cookie wird nicht gemeldet, sondern „sign in with your collections first“ gezeigt; der Zähler zählt nur neue Felder; `AUTO_HIDE_REPORTS` bleibt 5, aber fünf **verschiedene** Besucher; Mail an Julian höchstens eine je Wand und Stunde über `sendAlert`-Schlüssel `report:<id>:<stunde>`; die Wand-Ids der Leser-Liste bleiben aufzählbar, das ist in Ordnung, weil die Liste öffentlich ist. (2) *Wände:* globaler Zähler `walls:count` (INCR beim Speichern, DECR beim Löschen) mit `WALLS_CAP` 2.000 — darüber antwortet `POST /api/walls` 503 „the shelf is full for now“, nie 500; je Besitzer höchstens 50 Wände (Länge von `walls:owner:<hash>`); ungespeicherte Wände mit `SET … EX 30 Tage` statt dauerhaft (5.13j hat `setEx` schon), und `walls:owner:<hash>` bekommt `EXPIRE` 30 Tage, das jedes Speichern verlängert; `MAX_TILES` bleibt 500. Dasselbe für Entwürfe (`DRAFT_LIMITS` um einen globalen Deckel 200) und Vorschläge (Deckel 1.000). (3) *Stimmen:* nach jedem `RPUSH` ein `LTRIM votes:<pool> -200000 -1` — 200.000 Stimmen sind ~20 MB, die Rangliste rechnet ohnehin aus Tallies; und ein Füllstand-Alarm bei 75 % über `INFO memory` im Betriebsblock (2.18g). Tests je Deckel gegen den Memory-Store. Ein Tag. **Gebaut 2026-10-10 (Teile 1 und 2 für die Wände):** (1) eine Meldung zählt einmal je Browser — `report(id, by)` mit `HSETNX walls:reporters:<id>`, `by` ist der Einweg-Hash der Besucher-ID wie beim Besitzer; ohne Besucher-Cookie 403 und der Satz „Reports come from browsers that have made a collection here …“; ein zweiter Druck desselben Browsers ändert nichts und schickt keine Mail (die Mails sind damit je Wand höchstens zwei: erste Meldung, Abnahme). (2) `MAX_WALLS_PER_OWNER` 50 (429 beim Anlegen, auf beiden Wegen: `/api/walls` und `/api/walls/from`), `WALLS_CAP` 2.000 gespeicherte Wände (503 beim Speichern, die Wand bleibt ein Versuch); ungespeicherte Wände laufen schon seit 5.13j nach 48 h ab, ein Deckel für sie ist darum nicht nötig. **Nicht gebaut, mit Grund:** (3) `LTRIM` der Stimmen — die Rangliste zählt die Liste über feste Positionen weiter (`upto` in `lib/hotornot/game.ts`), ein Kürzen verschöbe sie; stattdessen gehört die Listenlänge in den Füllstand-Alarm von 2.18g (~80 Byte je Stimme, 250 MB ≈ 3 Mio. Stimmen). **Offen:** Deckel für Entwürfe (200) und Vorschläge (1.000); `EXPIRE` auf Besitzerlisten (kleine Id-Listen, niedrige Priorität). **Vorgehen für den Rest (2026-10-10, Julian bat um Beschreibung):** Entwürfe — `curate:drafts` ist eine Liste; vor `create` deren Länge lesen, ab 200 eine Antwort 503 „the drafts are full, publish or delete one“; je Freund kein eigener Deckel, weil das Freundes-Passwort geteilt ist. Vorschläge — dasselbe mit 1.000 gespeicherten, darüber 503 mit dem Satz, dass Julian erst aufräumen muss; kein Lesertext geht verloren, ohne dass der Sender es sieht. Je ein Test gegen den Speicher-Store. Zwei Stunden.

**Erledigt 2026-10-17.** → [Historie](history.md#2026-10-17--deckel-für-entwürfe-und-vorschläge-roadmap-220)

## 2.12a

**2.12a Die Content-Security-Policy scharf schalten.** Frühestens eine Woche nach dem Deploy von 2.12: `vercel logs --query bb.csp` in der Stunde nach einem Besuch mehrerer Seitentypen lesen (Buch, Suche, Sammlung, Shelf-Portrait, Spiel, /create mit Foto), jede gemeldete Quelle entweder in `lib/securityheaders.ts` aufnehmen oder als Fremdkörper verstehen, dann `Content-Security-Policy-Report-Only` → `Content-Security-Policy`. Nonces für Nexts Inline-Skripte wären der Schritt danach (`'unsafe-inline'` weg), über `proxy.ts` je Anfrage — erst, wenn die Richtlinie scharf ist. Claude, zwei Stunden plus die Woche. Thema: Betrieb **[Red-Team 2026-10-09](red-team-2026-10-09.md) M4:** `'unsafe-inline'` schützt nicht gegen die XSS-Klasse vom 2. Oktober (JSON-LD aus einem OL-Titel) — Nonce über `proxy.ts` und `'strict-dynamic'` gehören zum Scharfschalten; `frame-ancestors` im Report-Only ist wirkungslos. Dazu L1 (`/img` nur jpeg/png/gif/webp/avif), L2 (`SITE_URL` statt `request.nextUrl.origin` in Melde-Mails), L3 (Body-Größe vor dem Lesen).

**Erledigt 2026-10-18** (Nonces als 2.12b ausgegliedert). → [Historie](history.md#2026-10-18--die-content-security-policy-ist-scharf-roadmap-212a)

## 6.42

**6.42 Das Repository liegt in iCloud Drive, und `tsc` ist deshalb immer rot.** — **Julian entscheidet** den Ort. iCloud synchronisiert `.next/` und `node_modules/` mit und legt „… 2“-Doppeldateien und `.icloud`-Platzhalter an; am 2026-09-12 lagen acht davon in `.next/`, und weil `tsconfig.json` `.next/types/**` einschließt, bricht `npx tsc --noEmit` an `.next/dev/types/routes.d 2.ts` — einer Datei, die kein Mensch geschrieben hat. Ein Typecheck, der immer rot ist, ist keiner. Empfehlung: die Arbeitskopie nach `~/Projects`, Git ist die Sicherung; bis dahin ein `exclude` für `**/* 2.*` in `tsconfig.json` (Claude, 30 Minuten) und ein Lauf, der belegt, dass `tsc` danach grün ist.

**Erledigt 2026-10-18.** → [Historie](history.md#2026-10-18--der-tsc-ausschluss-für-doppeldateien-roadmap-642)

## 6.106

**6.106 Der Sprachschalter als Link, nicht als Handler.** ([Red-Team 2026-10-09](red-team-2026-10-09.md) U6.) In Chrome tat der erste Klick auf „Deutsch“ 3 s nach dem Laden nichts, der zweite nach 10 s schaltete um — vor der Hydration ist der Knopf tot. Ein `<a href>` mit Server-Antwort (Cookie setzen, zurückleiten) wirkt immer. Claude, 1 h. Thema: Sprache

**Erledigt 2026-10-18.** → [Historie](history.md#2026-10-18--der-sprachschalter-als-link-roadmap-6106)

## 6.11

**6.11 Goodreads: was geht, was nicht.** (Julian, 2026-09-07: bessere Anbindung, Editionsdaten, Rezensionen, Bewertungen.) Recherchiert am selben Tag, und die Antwort fällt klarer aus als erhofft.

**Eine Schnittstelle gibt es nicht mehr.** Goodreads gibt seit dem 8. Dezember 2020 keine neuen Entwicklerschlüssel aus und hat die öffentliche API zurückgezogen. Was es gibt, sind Scraper von Dritten — die aber genau das tun, was die Nutzungsbedingungen untersagen.

**Die Daten sind nicht frei.** Die Nutzungsbedingungen verbieten ausdrücklich, Inhalte des Dienstes zu kopieren, zu vervielfältigen, öffentlich anzuzeigen, zu verbreiten oder daraus Abgeleitetes herzustellen. Rezensionen gehören zwar ihren Verfassern, sind aber an Goodreads lizenziert und nicht freigegeben; der Weitergabe-Kanal für Dritte ist ein **bezahltes Abonnement** des Rezensions-Feeds, das etwa Google Play und Bibliotheken nutzen. Für uns heißt das: **Editionsdaten, Rezensionstexte und Bewertungszahlen von dort zu übernehmen, ist keine Option** — weder von Hand noch über den Scraper eines Dritten.

**Der zusätzliche Grund, es nicht zu versuchen:** Goodreads gehört Amazon. Ein Verstoß gegen deren Bedingungen gefährdet dasselbe Konto, an dem 4.2 hängt — Amazon Associates und die Product Advertising API, die das beste Handelsbild liefern würde. Ein paar Bewertungssterne sind das nicht wert.

**Was erlaubt ist und trotzdem etwas bringt: verlinken.** Ein Link auf die Goodreads-Seite eines Buchs ist gewöhnliche Verlinkung und kein Kopieren. Er passt zu den „Find this exact cover"-Links, die es schon gibt: eine Zeile „Reviews at Goodreads" neben WorldCat und Open Library, gebaut aus der ISBN (`goodreads.com/search?q=<isbn>`), ohne dass ein einziges Datum von dort bei uns landet.

**Und die Bewertungen, die wir längst haben.** Open Library liefert bei jeder Suche `ratings_count`, `readinglog_count` und `want_to_read_count` mit — wir holen sie heute schon und benutzen sie **nur** fürs Ranking (F1.4), zeigen sie aber nie an. Das ist eine offene, frei nutzbare Quelle, die nichts kostet und keine zusätzliche Anfrage braucht. „8.491 Leser bei Open Library" auf einer Karte wäre dieselbe Information, um die es geht, nur ohne Rechtsproblem.

**Zu entscheiden, bevor gebaut wird:** SPEC §1 schließt „Bewertungen" ausdrücklich aus dem Produkt aus. Gemeint sind erkennbar **eigene** Bewertungen — Leser, die bei uns Sterne vergeben — und nicht das Anzeigen einer fremden, benannten Zahl. Der Satz ist trotzdem zu schärfen, bevor irgendwo eine Zahl erscheint. Zwei Dinge stehen dabei fest: die Quelle wird genannt, und **im JSON-LD hat eine fremde Bewertung nichts zu suchen** — `aggregateRating` gilt dort als Aussage der Seite über sich selbst, und `bookJsonLd` lässt es aus genau diesem Grund weg (F2.13).

**Erledigt 2026-10-18** (Link gebaut, Beschriftung „Reviews at Goodreads“; Leserzahl auf der Karte: nein, Julian). → [Historie](history.md#2026-10-18--ein-link-zu-goodreads-roadmap-611)

## 6.5

**6.5 Kleinigkeiten aus dem Durchklick.** *Der Mosaik-Ausfall ist erledigt am 2026-09-11: die Mosaik-Anfrage einer Karte fragt nach 5xx oder Netzfehler nach 1,5 s ein zweites Mal (`components/useCardCovers.ts`), ein 404 oder 429 nicht; nachgestellt mit 503 auf jeder ersten Anfrage, alle zwölf Karten von „gravity’s rainbow“ fragten zweimal und bekamen ihr Mosaik ([Historie](history.md#2026-09-11--eine-karte-fragt-zweimal-bevor-sie-sich-mit-einem-cover-begnügt-roadmap-65)). Offen bleiben die Kleinigkeiten dahinter.* *Dazu am 2026-09-08 beim Prüfen von 6.1 im Browser gesehen: bei `alice in wonderland` antwortete eine der Mosaik-Anfragen (`/api/works/<id>?summary=1`) mit **503**, und die Karte blieb leer, ohne dass irgendwo stand, warum. Das ist derselbe Riss wie 1.4, eine Ebene tiefer: der Ausfall einer Quelle sieht aus wie ein Buch ohne Cover. Die Wiederholung aus 1.10 sitzt nur im Suchpfad. Entweder wiederholt die Mosaik-Anfrage einmal, oder die Kachel sagt, dass sie nicht geladen werden konnte. **Am 2026-09-09 im Code bestätigt:** `components/useCardCovers.ts` fängt jeden Fehler in ein leeres `catch` („never surface it") und kennt keinen zweiten Versuch — die Wiederholung aus 1.10 sitzt allein in `searchWorks`.* ~~Tippfehler-Toleranz~~ (`gatsbee` lieferte null Treffer ohne Vorschlag) — *seit 2026-09-27 in 6.60 gebaut, lokal.* Ein sichtbares Label „about this book“ auf Karten mit Sekundärliteratur, statt sie nur nach hinten zu rechnen — *seit 2026-09-29 Teil von 6.81.* Eine Verlaufskante an der seitlich scrollbaren Reiterzeile auf dem Telefon. Ein Weg von der Telefon-Schublade zurück zur Wand, ohne zu schließen, zu scrollen und neu zu tippen. `priority` auf den ersten Kacheln, die Konsole meldet auf jeder Seite LCP-Warnungen. *Recherche 2026-09-12: **höchstens ein `priority` je Seite**, auf dem einen LCP-Kandidaten — mehrere erzeugen je ein Preload, das um Bandbreite konkurriert („priority abuse“); erst mit Felddaten aus der Search Console (2.5) entscheiden ([Best Practices](best-practices-2026-09-12.md) A1).*

**Erledigt 2026-10-18:** der Weg aus der Schublade gebaut (Pfeile mit „3 of 41“, Julians Wahl), die Verlaufskante seit 6.8 gegenstandslos, `priority` zu 6.73. → [Historie](history.md#2026-10-18--der-weg-aus-der-telefon-schublade-roadmap-65)

## 6.39

**6.39 Hooks für die Regeln, die jedes Mal gelten müssen.** Vier Regeln in CLAUDE.md sind „jedes Mal“-Regeln und wurden trotzdem gebrochen, weil eine Anweisung eine Bitte ist und kein Mechanismus (offizielle Anleitung: „instructions in CLAUDE.md are advisory; hooks are deterministic“). Als Hooks in `.claude/settings.json`, Skripte unter `.claude/hooks/`: (1) `SessionStart` → `npm run worktrees -- --fetch`, damit die Übersicht nicht vergessen werden kann; (2) `PreToolUse` auf `Edit|Write` **blockt** die erzeugten Dateien `docs/worktrees.md`, `docs/kanban.html` und `data/cover-index.json` (Exit-Code 2 mit Begründung); (3) `PostToolUse` auf `Edit|Write` von `ROADMAP.md` → `npm run kanban`, damit das Brett nie eine Stunde alt ist; (4) `PreToolUse` auf `Bash` mit `git push` → erst die Worktree-Übersicht, und ein Push nach `main` fragt nach, weil `origin/main` Produktion ist; (5) ein `Stop`-Hook, der Lint und `npm run test:run` verlangt, wenn in dieser Sitzung Code geändert wurde (Deckel acht Blockaden, `stop_hook_active` beachten). Dazu als Regel, nicht als Hook: **vor jedem Merge nach `main` ein `/code-review` in frischem Kontext.** Eine Stunde, Claude; jeden Hook einmal auslösen und das Ergebnis hier eintragen.

**Erledigt 2026-10-18** (Blockliste nach Julians Wort auf alle Skript-Ausgaben erweitert; `docs/kanban.html` hieß inzwischen `docs/cockpit.html`). → [Historie](history.md#2026-10-18--fünf-hooks-für-die-jedes-mal-regeln-roadmap-639)

## 6.40

**6.40 Ein Skill `/abhaken <Nr>`, und einer für die N14-Messung.** Das Abhaken hat fünf Schritte (Kurzfassung in der Roadmap, Langtext ins Archiv, Zeile in `docs/features.md`, Messung in die Historie, `npm run kanban`), und drei Sitzungen haben Teile ausgelassen: 1.9 behielt zwei offene Kästchen im abgehakten Punkt, 5.8a kam nie in die Roadmap, 6.16 Schritt 1 wurde beim Umbau übersehen. Eine `SKILL.md` unter `.claude/skills/abhaken/` mit den fünf Schritten, der Prüfung „kein `- [ ]` mehr im Block“ und `disable-model-invocation: true`, damit sie bewusst ausgelöst wird. Zweiter Skill `/messen`: die Messung aus 6.30 (abgeschnittene Zeilen, Platzhalter gegen Feld, Seitenbreite) bei 390 und 1280 px als Befehl. Eine Stunde, Claude.

**Erledigt 2026-10-18** (`/messen` mit einem Skript in `lab/n14/`, deutsche Namen — Julian). → [Historie](history.md#2026-10-18--zwei-skills-abhaken-und-messen-roadmap-640)

## 6.44

**6.44 CLAUDE.md auf ein Drittel kürzen, ohne eine Regel zu verlieren.** 3.571 Wörter am 2026-09-12; die offizielle Anleitung: „Bloated CLAUDE.md files cause Claude to ignore your actual instructions“ — für jede Zeile fragen, ob ihr Fehlen einen Fehler verursachen würde. Der Abschnitt „Current state“ ändert sich täglich und hat in `docs/features.md` ein besseres Zuhause; „Facts about the APIs“ wird eine Doku-Seite; die Regeln (Google an zwei Stellen, keine Vollständigkeit, kein Ausfall als Befund, erzeugte Dateien nie von Hand, N14) bleiben. Claude kürzt, Julian liest gegen; Messlatte: `/doctor` schlägt nichts mehr vor, und jede Regel steht noch. Eine Stunde. Hängt mit 6.39 zusammen — was ein Hook wird, verschwindet aus dem Text.

**Erledigt 2026-10-18** (7.015 → 2.691 Wörter; Julians Gegenlesen und `/doctor` stehen aus). → [Historie](history.md#2026-10-18--claudemd-von-7015-auf-2691-wörter-roadmap-644)

## 6.63

**6.63 Zwei Klickfehler aus der Durchsicht von außen: erst nachstellen.** (Aus der [Durchsicht von außen](tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen), 2026-09-28.) (a) Ein Klick auf den Text von „Help us find the prettiest cover…“ und „Standings“ tat nichts; (b) „Details“ in der Telefon-Leiste traf direkt nach dem Wählen das Cover dahinter. Im Code nicht bestätigt (schlichte `Link`s; Leiste `fixed z-40` ohne Animation, `components/CoverSheet.tsx:117`) — der Bericht klickte mit einem Werkzeug nach Koordinaten. Erst im echten Chrome bei 455 und 390 px mit `elementFromPoint` nachstellen; lässt sich nichts nachstellen, mit der Messung schließen. Eine Stunde, Claude. [Plan](plans/PLAN-6.63-alltag.md)

**Erledigt 2026-10-18** (a: „Standings“ bekam `hit`; b: nichts nachzustellen). → [Historie](history.md#2026-10-18--zwei-klickfehler-nachgestellt-roadmap-663)

## 6.94

**6.94 Zwei Bücher, die die Suche nicht findet: *The Letter Killers Club* (Krzhizhanovsky) und *The Memory Chalet* (Judt).** **Wer:** Claude. (Beim Vorbereiten eines Shelf-Portraits aus Julians my9books-Liste, 2026-10-05.) Gefragt über `buyitscovers.com/api/search`, weil Open Library diesen Mac wieder abwies (`ECONNREFUSED`): „the letter killers club krzhizhanovsky“ und „Клуб убийц букв“ gaben null Werke, „krzhizhanovsky“ nur *Seven Stories* und Fremdes, „the memory chalet“ *A Christmas Carol* und Ähnliches, „judt“ *Jude the Obscure* und Jude Deveraux. Offen: ob Open Library die beiden Werke führt (dann ist es unsere Suche oder ihr Ranking) oder nicht (dann ein Hinweis statt Fremdtreffern, SPEC F1.7). Ein Fremdtreffer für einen Autorennamen ist schlimmer als „nichts gefunden“. Thema: Suche

**Erledigt 2026-10-18** (es war die eigene Tippfehler-Korrektur; Regel: nur anbieten, wenn das getippte Wort in der Antwort steht). → [Historie](history.md#2026-10-18--die-korrektur-die-einen-autor-überschrieb-roadmap-694)

## 6.26

**6.26 Die kuratierte Liste muss sich perfekt anfühlen.** (Julian, 2026-09-09: „die UX für alles was mit der kuratierten liste passiert muss perfekt sein. ich weiß nicht warum da manchmal noch lange ladezeiten sind oder einzelne kacheln leer bleiben.")

**Warum dieser Punkt eigener ist als 6.25:** die kuratierten Werke sind die, die in der Sitemap stehen, die die Startseite zeigt und die eine Suchmaschine zuerst findet. Bei ihnen darf nichts hakeln, und bei ihnen **muss es auch nicht**: für sie liegt alles vorgerechnet bereit — Cover-IDs und Signaturen im gebauten Index (E18, seit `5385ddd` liest `getWorkPage` sie von dort, ohne ein Bild zu holen), das gewählte Cover in `data/curated.json`.

**Zu messen, bevor gebaut wird, und zwar getrennt nach kuratiert und nicht kuratiert:** Zeit bis zur ersten Kachel, Zeit bis die Wand steht, Zahl der Kacheln ohne Bild. Wenn ein kuratiertes Werk sich messbar besser verhält als ein beliebiges, ist der Weg klar — mehr vorrechnen. Verhält es sich gleich, liegt es nicht am Index, sondern an 6.25, und dieser Punkt löst sich dort auf.

**Ein bekannter Kandidat steckt schon in der Liste:** von den kuratierten Werken werden nur die achtzehn der Startseite vorgerendert (5.1); alle übrigen entstehen beim ersten Abruf. Für eine Liste, die klein und bekannt ist, ist das die falsche Sparsamkeit — hier wäre `generateStaticParams` über alle hundert zu messen, gegen die Bauzeit, die 5.1 als Grund dagegen nennt.

**Erledigt 2026-10-18** (gemessen: warm gleich, kalt entscheiden Katalog und Cover-Host; aufgelöst in 6.25 und 6.73). → [Historie](history.md#2026-10-18--kuratiert-gegen-beliebig-die-buchseite-gemessen-roadmap-626)
## 3.1i

**3.1i Bot-Klicks und Bot-Beacons aus der Analyse halten.** **Wer:** Claude. Gefunden 2026-10-17 ([PLAN-5.6c §1.3](docs/plans/PLAN-5.6c-reichweite-zweiter-anlauf.md)): der Scraper aus 2.18f läuft mit echtem Browser — dieselben zehn alten User-Agents (Chrome 118–120, Firefox 120/121, Edge 119/120) senden den Beacon `/api/seen` (974 am 17.10.) und klicken `/go/` (81 am 16.10., 406 am 17.10., je Kennung 27–78; dazu `Lightpanda/1.0` 8), echte Browser in denselben drei Tagen 4 Klicks (`vercel metrics … --group-by clientUserAgent`). K1 zählt die Klicks als Käufe (494 im Monat, 488 Markt US), K16 die Beacons als Einstiege (1.739 „direkt“, 1.358 „öffneten ein Buch“). Bis zum 15.10. war die Analyse sauber (Renderer senden keinen Beacon). **Zu bauen:** `/go/` zählt nur eine echte Navigation (`Sec-Fetch-Mode: navigate` und `Sec-Fetch-User: ?1`), `/api/seen` nur `Sec-Fetch-Site: same-origin`, beide nur mit einem User-Agent aus diesem oder dem letzten Jahr (eine kleine Regel in `lib/insights/`, mit Test; keine Liste, die gepflegt werden muss); die Umleitung von `/go/` bleibt für alle; Tage mit erkennbarem Bot-Anteil stehen in `/admin/insights` als solche, gelöscht wird nichts. Analytik-Checkliste Punkte 5 und 7 (Definition von K1/K16 ändert sich), Plan 3.1 §3 und `docs/features.md` nachziehen. Bis dahin jede Zahl ab dem 16.10. gegen die User-Agents lesen ([umgang.md §4](docs/umgang.md)). Thema: Analyse

**Gebaut 2026-10-18.** → [Historie](history.md#2026-10-18--nur-zählen-was-ein-mensch-sein-kann-die-wächter-regel-für-go-und-apiseen-bot-tage-markiert-roadmap-31i)

## 2.9

**2.9 Next.js und `sharp` auf den aktuellen Stand.** (Aus der [Sicherheits-Durchsicht](sicherheit-2026-10-02.md) vom 2026-10-02.) `next` 16.1.4 liegt drei Unterversionen hinter 16.3.8; `npm audit --omit=dev` nennt dafür **33 Hinweise, zwei „critical"** (darunter „Unauthenticated Remote Code Execution in Image Optimization API when AVIF files are used", behoben in 16.3.3), dazu vier für `sharp` 0.34.5 (libvips, libheif; aktuell 0.35.5). Welche davon diese Seite auf Vercel treffen, ist nicht geprüft — Vercel rechnet Bilder selbst, eine Middleware gibt es nicht. **Claude:** heben, Tests, Build, die fünf Abnahme-Suchen bei 390 und 1280, `npm audit` danach ohne critical und high; ein Deploy. Halber Tag.

**Erledigt 2026-10-18** (16.4.2 und sharp 0.35.5, audit 0 statt 6, fünf Suchen lokal, deployt mit cea48d8). → [Historie](history.md#2026-10-18--nextjs-1642-und-sharp-0355-roadmap-29)

## 2.18e

**2.18e Der Katalog wird geschont.** Höchstens vier gleichzeitige Anfragen an `openlibrary.org` je Instanz, ein Automat nach abgewiesenen Verbindungen oder 403/429 (wie `lib/googlequota.ts`) mit dem Satz „The catalogue is busy", `stale-if-error` an Suche, Werk und ISBN. Claude, 1 Tag. Thema: Betrieb. **[Red-Team 2026-10-09](red-team-2026-10-09.md) B3:** `/api/isbn` cacht `{unavailable: true}` 24 h an der CDN (`app/api/isbn/[isbn]/route.ts:32`), Seite 0 von `/api/works` einen Google-Ausfall als `[]` — `no-store` oder `s-maxage=60` bei `unavailable`/leerem Google, `stale-if-error`; der Build rendert 260 kuratierte Werke mit ~3 OL-Anfragen parallel: eine Build-Prüfung, die bei zu vielen `null`-Seiten abbricht. Halber Tag. **Weg festgelegt 2026-10-10 (Julian: „ok“):** `no-store` bei `covers.unavailable`; Seite 0 ohne Google-Antwort mit `s-maxage=60` (dafür ein Feld `degraded` aus `getWorkPage`); `stale-if-error=86400` auf Suche, Works, ISBN. Halber Tag mit Tests. **Teil B3 gebaut 2026-10-10:** `lib/cachepolicy.ts` — `/api/isbn` mit `unavailable` `no-store`, mit der Katalog-Antwort (1.12) eine Stunde, mit Googles Antwort einen Tag; Seite 0 von `/api/works` mit `googleSilent` (neu in `WorkPage`, gesetzt von `searchEditionCandidatesChecked`) eine Minute; Suche, Works, ISBN mit `stale-if-error=86400`. Dabei gefunden und behoben: ein Prüfstein, der selbst scheitert (Google 503), ließ eine alte leere Antwort aus Nexts Daten-Cache als „kein Verlagsbild“ stehen — jetzt kann ein scheiternder Prüfstein eine leere Antwort nicht bestätigen (`lib/googlefields.ts`), ohne den Schalter zu öffnen. **Offen in 2.18e:** der Build-Check gegen 260 Seiten ohne Metadaten; und Nexts Daten-Cache hält leere Google-Antworten aus der Zeit von 1.13 bis zu 7 Tage (Titelsuche) bzw. 24 h (ISBN) — werden geglaubt, sobald die Prüfsteine wieder antworten.

**Erledigt 2026-10-19** (Tor zum Katalog, Pause nach Abweisung, Prüfung im Build). → [Historie](history.md#2026-10-19--der-katalog-wird-geschont-roadmap-218e)

## 6.73

**6.73 Die Wand am Telefon messen, bevor etwas gebaut wird.** (Aus der [Durchsicht von außen](tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): „images pop in over several seconds … the dominant impression of the site“, Vorschlag 36er-Seiten.) Seiten zu 36 widersprechen §1 und E17/6.31; erst messen: bei 390 × 844 und Fast 4G auf dem Dev-Server die Zeit bis zur ersten vollen Bildschirmseite, Bildanfragen vor dem ersten Scrollen, ob `loading="lazy"` greift (Headless-Chrome mit hohem Fenster, das Browser-Panel lädt verborgen alles). Dazu aus [Teil A des Berichts](tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev): bei warmem Cache nach 11–13 s noch graue Kacheln und leere Mosaike — Wasserfall der ersten 20 Bildanfragen, und ob ein atmender Platzhalter wie auf der Startwand (6.33) nötig ist. Gehört zu 6.26 und zum `priority`-Teil von 6.5 — der liegt seit 2026-10-18 ganz hier: ob die ersten Kacheln `priority` bekommen (höchstens eine je Seite, Recherche 2026-09-12), entscheidet diese Messung. Zwei Stunden, Claude. [Plan](plans/PLAN-6.63-alltag.md)

**Erledigt 2026-10-19** (gemessen, `priority` nein, Vorschläge 6.73a–c). → [Historie](history.md#2026-10-19--die-wand-am-telefon-gemessen-roadmap-673)

## 6.2

**6.2 Den Titel zeigen, nach dem gesucht wurde. [T13]** `crime and punishment` zeigt «Преступление и наказание» von „Fiódor Dostoievski“, `die verwandlung` zeigt „Metamorphosis“, `the master and margarita` zeigt «Мастер и Маргарита». Jeweils das richtige Werk, aber in einer Sprache, die der Leser nicht gesucht hat, und bei Dostojewski steht auf Platz 2 ein Übersetzer als Autor. Billigste Lösung ohne Eingriff ins Ranking: die Karte zeigt den Katalogtitel und darunter den Titel der Ausgabe, die zur Suchsprache passt („Metamorphosis · Die Verwandlung“). Die Ausgabentitel liegen auf der Detailseite ohnehin vor; für die Karte wären sie neu und müssten aus der ohnehin geladenen Seite 0 kommen. **[Red-Team 2026-10-09](red-team-2026-10-09.md) U1:** am 2026-10-09 in Chrome gespielt — „the master and margarita“ zeigt Werktitel, Autor, Beschreibung **und** „More by“ kyrillisch, bei 42 englischen Covern; das Item muss Autor und Beschreibung mit umfassen, nicht nur den Titel. **Weg festgelegt 2026-10-10 (Julian: „ok“):** Titel und Autor der Ausgabe in der Suchsprache (sonst der Sprache des Lesers), wenn es eine gibt; sonst Transkription Kyrillisch→Lateinisch als Rückfall (eine Stunde, Tabelle in `lib/`); der Katalogtitel klein darunter; Beschreibung und „More by“ ebenso. Halber Tag plus eine Stunde. Auch Schritt 3 von [PLAN-6.107-seo](plans/PLAN-6.107-seo.md).

**Erledigt 2026-10-19.** → [Historie](history.md#2026-10-19--der-titel-in-der-sprache-der-suche-roadmap-62)

## 6.69

**6.69 Vorschläge beim Tippen aus dem Index, das Werk vor dem Buch über das Werk.** (Aus der [Durchsicht von außen](tests/2026-09-28-alltagstauglichkeit.md#teil-b-durchsicht-von-außen): die Liste zeigt einen „Popular“-Treffer.) Es gibt keine Autovervollständigung, nur die feste Liste `POPULAR_SEARCHES` (`components/SearchBar.tsx:86`); Open Library je Tastendruck zu fragen verbietet die Latenz. Vorschlag: bis zu sechs Treffer mit Miniatur aus einer gebauten, kleinen Liste der veröffentlichten Werke (Titel, Autorin, Werk-ID, ein Cover; nicht `data/cover-index.json`, das server only ist), Ziel unter 40 KB gzip. Dieselbe Liste zeigt, während Open Library sucht, die passenden Werke sofort (A1c aus [Teil A des Berichts](tests/2026-09-28-alltagstauglichkeit.md#teil-a-durchklick-unter-npm-run-dev)). Die Unterscheidung Werk / Buch über das Werk kommt aus 6.81. Ein halber Tag, Claude. [Plan](plans/PLAN-6.63-alltag.md) **Julian, 2026-10-10: „ok“** zu Vorschlägen beim Tippen aus dem Index — bereit zum Bau.

**Erledigt 2026-10-19.** → [Historie](history.md#2026-10-19--vorschläge-beim-tippen-roadmap-669)
## 5.5a

- [ ] **5.5a Pin-Format 1000×1500 je Werk und je Sammlung.** Kommt vor dem ersten Pin; wie gepostet wird: [Plan §7](plans/PLAN-5.5-5.6-kanaele.md#7-wie-auf-pinterest-posten-julian-2026-10-04-wie-sollte-ich-auf-pinterest-posten). (Claude; [Plan §2.2](plans/PLAN-5.5-5.6-kanaele.md#22-bild-kanäle-erst-nach-julians-rechte-entscheidung-6).) Aus derselben Maschinerie wie die Vorschaukarte, kein Google-Aufruf, Titel, Autor, vier bis neun Cover; Hochladen von Hand. **Rechte-Entscheidung gefallen am 2026-10-17: (a), Cover mit Quellenangabe (PLAN-5.6c §9) — 5.5a kann gebaut werden**, danach das Pinterest-Konto (PLAN-5.5-5.6 §7).

**Gebaut 2026-10-31.** → [Historie](history.md#2026-10-31--das-pin-format-für-pinterest-roadmap-55a)

## 6.15

- [ ] **6.15 Fünf von sechs Karten sind dasselbe Buch. [Testfall „ansichten böll"]** *In Produktion am 2026-09-08 nachgemessen: **4 Karten statt 6**, der Roman trägt 16 statt 14 Ausgaben. Schritt 1 und 2 erledigt auf `mvp-hobby` ([Historie](history.md)): Klammerzusätze am Titelende fallen weg, der Autoren-Key führt zusammen — und trennt ausdrücklich nicht, weil Open Library Reed unter zwei Keys führt und die Trennung Mumbo Jumbo gespalten hätte. Offen: Schritt 3, die Stichprobe zu Übersetzungen.* **Stand 2026-10-22: die Stichprobe ist gelaufen** ([Historie](history.md#2026-10-22--übersetzungen-als-eigene-karten-stichprobe-über-18-suchen-roadmap-615-schritt-3), `lab/translations/`): in 12 von 18 Suchen steht das Buch auf mehr als einer Karte, 23 überzählige Karten, 16 davon Übersetzungen. **Schritt 3b (offen, Claude, ≈ 5 Min bei offener Tür):** an den 23 Paaren prüfen, ob LCC-Cutter oder `id_librarything` Original und Übersetzung verbinden; trägt eines, wird es die dritte Regel, sonst schreibt Julian-freigegeben §2.1 um. (Julian, 2026-09-08: „von 5 Ergebnissen sind 4 das richtige Buch, nur in einer anderen Sprache, das sollte so auch nicht passieren.") **Das widerspricht der Spec ausdrücklich**: §2.1 sagt, Sprache sei kein Teil der Werk-Identität und Übersetzungen seien Ausgaben desselben Werks. Die Umsetzung hält das nicht ein.

  **Gemessen am 2026-09-08**, Suche „ansichten böll", sechs Karten:

  | Karte | Was es ist |
  |---|---|
  | Ansichten eines Clowns (14 Ausg.) | das Werk, aus fünf OL-Datensätzen zusammengefasst |
  | The clown (2) | **dasselbe Buch**, englisch |
  | Opinioni di un clown (1) | **dasselbe Buch**, italienisch |
  | Opiniones de un payaso (2) | **dasselbe Buch**, spanisch |
  | Ansichten eines Clowns (Methuen's Twentieth Century German Texts) (2) | **dasselbe Buch**, kommentierte Schulausgabe |
  | Heinrich Böll–Ansichten eines Clowns, Bernd Balzer (1) | ein Buch **über** das Werk, zu Recht getrennt |

  Von 22 gefundenen Ausgaben gehören 21 zu einem einzigen Roman.

  **Warum die Regel nicht greift.** Identitätsregel 2 vergleicht normalisierten Titel **und** Erstautor. Eine Übersetzung hat einen anderen Titel, also greift sie nie. Der Fall der Schulausgabe scheitert an etwas Kleinerem: die Normalisierung schneidet Untertitel nach `:` ab, aber keine Klammerzusätze — „Ansichten eines Clowns (Methuen's …)" bleibt ein anderer Titel.

  **Was es an Verbindungen tatsächlich gibt, geprüft:**

  | Signal | Befund |
  |---|---|
  | Autoren-Key | **Bei allen fünf gleich** (`OL2633288A`). Notwendig, aber weit davon entfernt, hinreichend zu sein — sonst verschmölze Bölls ganzes Werk. |
  | `id_wikidata` | auf keinem Datensatz vorhanden |
  | Erstjahr | 1963, 1963, 1972, 1990 — Übersetzungen tragen das Jahr **ihrer** Ausgabe |
  | ISBN | keine Überschneidung, es sind verschiedene Bücher im Regal |
  | `id_librarything` | nur auf einem der fünf (`65736`) — LibraryThing gruppiert Übersetzungen sonst gut |
  | **LCC** | OL279833W: `PT-2603.00000000.O394 **A7**`, The clown: `PT-2603.00000000.O394 **A513**` — **gleiche Autoren-Cutter-Basis**, und die Ziffernfolge unterscheidet Original von Übersetzung. Die italienische Ausgabe hat gar keine LCC. |

  **Vorschlag, in drei Schritten und nach Sicherheit geordnet:**

  1. **Klammerzusätze normalisieren** (`lib/normalize.ts`): ein Titel, dem nur ein Reihen- oder Ausgabenzusatz in Klammern anhängt, ist derselbe Titel. Fängt die Methuen-Ausgabe, ist risikoarm und in einer Stunde erledigt. **Zuerst machen.**

     **Nachtrag 2026-09-09, beim Prüfen von 1.1 gesehen:** die Normalisierung wirkt nur beim *Vergleichen*, nicht beim *Anzeigen*. Überschrift und Karte lauten bei *The Great Gatsby* „**The Great Gatsby(Published In 1925)**“ — so steht der Titel wörtlich im Open-Library-Datensatz OL468431W, samt fehlendem Leerzeichen. Das trifft das meistbenutzte Testwerk der Spec und ist der erste Satz, den ein Besucher dort liest. Zwei Wege, die einander nicht ausschließen: den Klammerzusatz auch für die Anzeige abschneiden (dieselbe Regel wie in Schritt 1), und den Datensatz bei Open Library korrigieren — wozu die Seitenleiste seit 1.1 den Link anbietet.

     **Am 2026-09-09 im Katalog nachgeprüft und im Code verortet** (der erste Abruf antwortete 503, der zweite 200 — eine Episode wie in 1.10 beschrieben): `openlibrary.org/works/OL468431W.json` trägt als Titel wörtlich `The Great Gatsby(Published In 1925)`. Die Bereinigung existiert bereits, aber nur für den Vergleich: `stripTrailingBrackets` ist modulprivat in `lib/normalize.ts` und wird allein von `normalizeTitle` benutzt; auf dem Anzeigeweg wird der Rohtitel durchgereicht. Der Aufwand ist damit eine exportierte Hilfsfunktion plus die Stellen, die einen Werktitel anzeigen — **eine bis zwei Stunden für den ersten Satz, den ein Besucher auf dem meistbenutzten Testwerk der Spec liest.**
  2. **Nach Autoren-Key statt Autorennamen zusammenfassen.** Regel 2 vergleicht heute normalisierte Namen; der Key ist strenger und stabiler (Open Library führt dieselbe Person allerdings unter mehreren Keys, das bleibt zu beachten). Ändert an Böll nichts, macht aber 6.13 sicherer.
  3. **Übersetzungen: messen, dann entscheiden — und im Zweifel nicht verschmelzen.** Es gibt **keine verlässliche maschinelle Verbindung** zwischen diesen Datensätzen. Jede Regel, die stark genug wäre, „The clown" an „Ansichten eines Clowns" zu binden, bindet auch zwei verschiedene Bücher desselben Autors aneinander, und eine falsche Verschmelzung ist schlimmer als eine verpasste. Zu messen wäre, über eine Stichprobe von etwa dreißig übersetzten Werken:
     - wie oft die **LCC-Cutter-Basis** bei Original und Übersetzung übereinstimmt (die Hypothese, dass `A7` und `A513` systematisch zusammengehören, ist **zu prüfen**, nicht zu glauben),
     - wie oft `id_librarything` auf beiden Seiten steht.

     Trägt eines davon, wird es zur dritten Identitätsregel. Trägt keines, bleiben Übersetzungen **eigene Karten** — dann muss aber **§2.1 ehrlich umgeschrieben werden**, statt eine Regel zu behaupten, die der Code nicht einlöst, und die Werkseite bekommt eine Zeile „Auch erschienen als" mit den Karten, die denselben Autoren-Key und einen ähnlichen Erstveröffentlichungszeitraum haben.

  **Zusammenhang mit 6.13:** dort geht es um Datensätze mit **demselben** Titel, die die Karte bereits zusammenfasst und die Wand nicht lädt. Hier geht es um Datensätze mit **anderem** Titel, die niemand zusammenfasst. Schritt 1 und 2 gehören zu beiden.

**Erledigt 2026-10-26.** → [Historie](history.md#2026-10-26--übersetzungen-eigene-werke-geprüft-weder-lcc-noch-librarything-verbindet-sie-roadmap-615-schritt-3b)

## 6.30a

- [ ] **6.30a Dieselbe Messung über Suche, Werkseite und Jahrzehnte-Seite (N14).** *Vorbefund 2026-09-11: auf der Werkseite bei 320 px bricht der Seitentitel „Beautiful Books“ in der Kopfzeile auf zwei Zeilen um, sobald „Share“ daneben steht. Die Überbreite der Werkseite (806 px auf 390) ist behoben, gemessen von 320 bis 768 px ([Historie](history.md#2026-09-11--die-messleiste-der-sprach-pillen-machte-die-seite-am-telefon-806-px-breit-roadmap-68-n14)); beim Messen im Browser-Panel vorher einen Frame erzwingen.* Die Startseite ist nur die, die Julian fotografiert hat. Messen bei 390 und 1280 px: abgeschnittene Zeilen, Platzhalter gegen Feld, leere Flächen, Zustände, die nur ein Gerät hat. Die Messung aus 6.30 (ein Stück JavaScript im Browser, im [Historie-Eintrag](history.md#2026-09-11--vier-befunde-vom-telefon-behoben-roadmap-630-bis-633) festgehalten) als wiederverwendbares Werkzeug. Zwei Stunden, Claude. **Stand 2026-10-22:** gemessen sind die fünf Abnahme-Suchen und die Werkseite von Gatsby ohne Wand ([Historie](history.md#2026-10-22--n14-über-suche-werkseite-und-jahrzehnte-seite-gemessen-jahrzehnte-seite-offen-roadmap-630a)) — keine Überbreite, kein Platzhalter, kein leeres Bild; die Kürzungen sind die gewollten (Titel, Autorenzeile, Klappentext). **Offen: Jahrzehnte-Seite und die geladene Wand der Werkseite** (Open Library sperrte den Mac mitten in der Messung), und die geöffnete Suche am Telefon, die die Sonde nicht auslöst. Das Häkchen folgt nach diesen drei.


**Erledigt 2026-10-26.** → [Historie](history.md#2026-10-26--n14-vollständig-gemessen-suche-werkseite-mit-wand-jahrzehnte-seite-roadmap-630a)

## 6.17

- [ ] **6.17 Die Startseite zeigt 100 Werke im Wechsel statt immer derselben zwölf.** (Julian, 2026-09-08: „ich will die 12 Startseitenbücher kuratieren. Lass uns eine Liste von 100 erstellen, die im Wechsel dort auftauchen bei einem neuen Laden, aber schon vorgeladen sind, damit es schnell geht.") Heute stehen zwölf feste Werke in `lib/curated.ts`, jedes mit einer von Hand gewählten Cover-ID.

  **Die Liste gibt es schon halb:** `data/index-works.json` führt **100 Werke** (12 kuratierte, 88 nach Leser- und Ausgabenzahl gewählt), und `data/cover-index.json` kennt zu ihnen **10.362 Cover** mit Signaturen — offline, ohne eine einzige Anfrage. Daraus wird die Liste, sobald zu jedem Werk ein Cover feststeht (6.18).

  **Zu bauen:** `data/curated.json` mit Werk-ID, Titel, Autor, gewählter Cover-ID (und dem geprüften Jahr aus 6.16); `lib/curated.ts` liest sie und gibt **zwölf** davon aus. Die Auswahl muss serverseitig geschehen und darf nicht bei jedem Rendern anders sein, sonst springt die Startseite beim Hydrieren; Vorschlag: ein Zeitfenster (die Reihenfolge dreht sich stündlich weiter), damit dieselbe Auslieferung stabil ist und ein Wiederkehrer trotzdem etwas Neues sieht. **Vorgeladen heißt hier zweierlei**: die Bilder der zwölf über `<link rel=preload>` oder `priority`, und der Weg nach dem Klick — die Detailseite der zwölf sollte vorgerendert sein (`generateStaticParams` macht das heute für die zwölf; mit Rotation über 100 wären es 100 vorgerenderte Seiten, was zur ISR-Frist passt, aber den Build verlängert; zu messen).

  **1984 fliegt raus** (Julian, ausdrücklich). Damit sind es 99; das hundertste Werk kommt beim nächsten Bau des Cover-Index dazu, weil die App nur Cover zeigen kann, die der Index kennt.

  **Teilweise erledigt am 2026-09-08 spät:** die Wand zeigt **18 Kacheln statt zwölf** (drei volle Reihen zu sechs, Julian: „ich will trotzdem eine volle Startseite"), und sie nimmt sie aus `data/curated.json` — Julians eigenen Wahlen aus der Kuratier-App —, aufgefüllt aus der alten Handliste, damit die Wand vom ersten Tag des Kuratierens an voll ist. **Was noch fehlt, ist die Rotation**, und sie hängt an einer Entscheidung, nicht an Code: die Startseite wird vorgerendert, eine hier gewürfelte Reihenfolge stünde also im HTML anders als im Browser und React risse sie wieder ein. Drei Wege: (a) stündlich über ISR (`revalidate`), dann sieht ein Wiederkehrer alle Stunde etwas Neues, jeder Aufruf innerhalb der Stunde dasselbe — billig, statisch; (b) die Auswahl in einer Server-Komponente treffen und als Prop hineinreichen, dann rotiert es je Auslieferung, aber die Seite wird dynamisch und kostet je Aufruf eine Funktion; (c) nach dem Hydrieren im Browser tauschen — dann flackert die erste Reihe. **Empfehlung: (a)**, weil „vorgeladen und schnell" Julians eigene Bedingung war und (b) genau die aufgibt.

**Erledigt 2026-10-26.** → [Historie](history.md#2026-10-26--die-startseite-im-stundenwechsel-roadmap-617)

## 6.51

**6.51 Eine Checkliste vor jedem Veröffentlichen, in der Reihenfolge, in der sie abzuarbeiten ist.** (Julian, 2026-09-25, als nach dem Tausch *To the Lighthouse* → *Mrs Dalloway* auf der Startseite der Test der Ringe fehlschlug: „maybe we need to have a claude file for what to do and check in which order before publishing".) Heute steht das Wissen verstreut in CLAUDE.md, in Skript-Kommentaren und in der Historie, und jede Sitzung findet einen Teil davon erst, wenn etwas bricht. **Zu bauen:** eine Datei (Vorschlag: `docs/publish.md`, von CLAUDE.md oben verlinkt; oder ein Projekt-Skill `.claude/skills/publish/`, den Claude von selbst lädt), die in dieser Reihenfolge führt:
  1. **Welche abgeleiteten Dateien die Änderung berührt** und mit welchem Skript sie neu entstehen: `data/curated.json` → `npx tsx scripts/build-hero-rings.ts` (1.9); Index-Werke → `build-cover-index.ts`, dann `find-decade-pages.ts` und `build-hero-rings.ts`; Spielvorrat → `build-versus-pool.ts`; Sammlungen → nichts, aber die laufende Sammlungs-App liest die Datei neu.
  2. `npm run test:run`, `npx tsc --noEmit`, `npx eslint .`, `npm run build` mit der Umgebung aus dem Hauptordner (IMPRINT_*); `.next/dev/types` vorher löschen, wenn `tsc` über gelöschte Routen stolpert.
  3. **Ansehen** bei 1280 × 800 und 390 × 844 gegen `npm run dev`, was sich geändert hat; Messung statt Blick, wo Text oder Kacheln sich ändern (N14).
  4. `npm run worktrees -- --fetch`, `origin/main` hineinmergen, **ein Commit je Roadmap-Punkt**, dann `git push origin HEAD:main`.
  5. Auf den Deploy warten (`vercel ls --prod`, `vercel inspect`), dann **einmal** in Produktion prüfen, nie in Schleife (2.4).
  6. Festhalten: Historie (Messung), Roadmap (Haken, kurz), features.md, SPEC wenn sich Verhalten ändert.
  Dazu eine Liste der Fallen, die in dieser Sitzung aufgefallen sind: veralteter Typ-Cache in `.next`, der Sperr-Lock eines zweiten `next dev`, der Test auf `hero-rings.json`, und dass eine reine Doku-Änderung nicht eigens deployt wird, sondern mit dem nächsten Push mitgeht. **Wer:** Claude baut, Julian entscheidet Datei oder Skill. **Stand 2026-10-22:** Inhalt als Entwurf geschrieben in [docs/publish.md](publish.md) (Schritte 0–10 mit Quelle je Schritt, Fallen-Tabelle); die Kopfnotiz dort stellt Datei, Skill oder beides zur Wahl. **Entschieden 2026-10-22 (Julian):** `/code-review` vor dem Merge nicht bei reinen Doku-Commits („erstes nein“); das Veröffentlichen von Sammlungen bekommt einen eigenen Abschnitt („zweites ja“, Schritt 10); `npm run backup` „vor großen changes und bei denen die speicher und export route berühren“ (Schritt 6 davor, Schritt 8 danach). **Offen:** Datei oder Skill (Julian fragte nach dem Kontextpreis eines Skills) und die `Co-Authored-By`-Zeile. Noch nicht von CLAUDE.md verlinkt, nicht abgehakt.

**Erledigt 2026-10-26.** → [Historie](history.md#2026-10-26--die-checkliste-vor-dem-veröffentlichen-roadmap-651)

## 6112

- [ ] **6.112 About- und Datenschutzseite ohne Floskeln, und jeder Satz am Code geprüft.** (Julian, 2026-12-28: „checke nochmal die about und die datenschutz-seite und unsloppe sie“.) Beide Texte neu geschrieben, englisch und deutsch; fünf Aussagen der Datenschutzseite und zwei der About-Seite stimmten nicht mehr. Wortlaut freigegeben 2026-12-28 (Karte: „Ja, so veröffentlichen“). **Offen:** (a) und (b), der Awin-Satz und der About-Satz zum fehlenden Hinweis, sind mit dem Paket 4.14 erledigt (2026-12-29); (c) „The order of the shops does not depend on what they pay“ (About) und „It does not change their order“ (`COMMISSION_NOTE`): beide Sätze gestrichen, weil Provision ein Grund bei der Auswahl der vorderen Shops war (Julian, 2026-12-28: „lass diesen teil weg“; Livegang freigegeben 2026-12-29) → [Historie](history.md). → [Historie](history.md)

**Erledigt 2026-12-29.** → [Historie](history.md#2026-12-29--gekürzter-provisionshinweis-live-roadmap-6112)
