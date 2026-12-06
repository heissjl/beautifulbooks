# Ein Goodreads-Regal in 3D — was chrijas „Bookshelf“ lehrt (Recherche 2026-10-19)

Anlass: Julian, 2026-10-19: „was können wir von dieser website lernen? ich denke die darstellung könnte noch den funnel für die rahmung verbessern, wenn ich sein github bekomme? was hast du sonst noch für ideen und erkenntnisse wenn du dir das anschaust?“ — mit zwei Links: die Seite https://bookshelf-aea8f1.netlify.app und der Beitrag https://x.com/chrija/status/2111990434360938720.

**Quellen und was gesehen wurde.** Der X-Beitrag von Christoph Janz (@chrija), 2026-10-19 01:18 UTC, gelesen über `api.fxtwitter.com` um 16:30 UTC: 4.575 Aufrufe, 82 Likes, 5 Reposts; Wortlaut sinngemäß: er habe die kleine Seite gebaut, um sein Goodreads-Regal schöner zu sehen, und wer eine Fassung für die eigenen Bücher wolle, solle sich melden — dann stelle er den Code auf GitHub, oder gebe den Prompt, oder man zeige Claude/Codex die Adresse und lasse es nachbauen. Von der Seite gelesen: HTML, CSS, das JavaScript-Bundle (mit `esbuild` lesbar formatiert), die Datendatei `/data/books.json` und die Kopfzeilen der Bilddateien — alles am 2026-10-19. **Nicht gesehen:** das Video im Beitrag (3024 × 1898, nicht heruntergeladen) und die Seite selbst auf dem Bildschirm — der versteckte Browser-Bereich hat einen 0 × 0-Viewport, die WebGL-Szene zeichnete ein 300 × 150-Canvas. Alle Aussagen über Aussehen und Verhalten stammen aus Code, Stilen und Daten, nicht aus dem Hinsehen. **GitHub:** am Nachmittag des 2026-10-19 war unter `github.com/chrija` nichts zu finden — das Konto heißt `chrija76`; am Abend schickte Julian den Link, Repository und Lizenz stehen in §7.

---

## 1. Was die Seite ist

Eine **persönliche, statische Seite** (Netlify, `noindex, nofollow`, Titel „Bookshelf“, Beschreibung „A personal library, shelved.“): ein Regal in 3D mit Christoph Janz' Goodreads-Bibliothek. Kein Server, keine Schnittstelle zur Laufzeit, keine Suche, kein Konto — eine beim Build erzeugte JSON-Datei (`generatedAt` 2026-10-18T16:09Z) und Bilder. Ein Porträt einer ganzen Bibliothek, so wie unser Shelf-Portrait (5.18b) ein Porträt aus neun Büchern ist.

**Technik:** Vite, React, **React Three Fiber** (three.js) mit `drei`, `postprocessing` (Ambient Occlusion, Tiefenschärfe beim Fokussieren, Tone Mapping), `zustand` als Zustand, `troika-three-text` für Schrift in der Szene, HDRI-Umgebung von `drei-assets`. Gezeichnet wird nur bei Änderung (`frameloop: demand`).

**Daten (430 Bücher, aus dem Goodreads-Export):**

| Feld | Was drinsteht | Zahlen |
|---|---|---|
| `shelf` | read / to-read / currently-reading | 327 / 100 / 3 |
| `rating`, `avgRating`, `favourite` | eigene Sterne, Goodreads-Schnitt, Favorit | 106 × fünf Sterne, 52 × vier; 20 Favoriten |
| `dateRead`, `dateAdded`, `year`, `publisher`, `pages` (`pagesEstimated`) | Lesedatum, Jahr, Verlag, Seiten | 13 Seitenzahlen geschätzt |
| `binding` | hardcover / paperback / ebook / massMarket / unknown | 199 / 169 / 53 / 4 / 5 |
| `dims` | Höhe, Breite, Dicke in mm | 175–240 × 120–170 × 7–54,5; 183 verschiedene Formate |
| `palette` | dominant, accent, text | je Cover aus dem Bild gerechnet |
| `category`, `secondaryCategory` | 13 Themenregale mit Beschreibung („Mind and Consciousness: Neuroscience, cognition, free will … from Sapolsky and Dennett to Ramachandran and Sacks“) | größtes „Startups & Business“ (79), dann History (52), Cosmos & Physics (43) |
| `coverUrl`, `coverPlaceholder`, `coverAspect` | WebP je Buch (32 KB) und Platzhalter (172 Byte) | für das aufgeschlagene Buch |
| `spineAtlas`, `coverAtlas` | Blatt und UV-Rechteck im Textur-Atlas | 5 Rücken-Blätter, 4 Cover-Blätter |
| `links` | Goodreads-Buchseite; Amazon.de `/dp/<ASIN>` (374) oder Suche (56) | ohne Partner-Tag |

Die Beschreibungen der Kategorien lesen sich wie ein Sprachmodell-Durchgang über die Liste (bestätigt im Repository, §7: zwei Durchgänge mit Claude). Der Code kann Notizen („Notes“, `review`) auf die Buchseite setzen, die veröffentlichte Datei enthält aber kein Feld dafür. Die Cover kommen laut der Zeile unten rechts „via Goodreads, Amazon and Open Library“.

## 2. Wie sie gebaut ist (aus dem Bundle gelesen)

**Die Szene.** Ein Regal aus Nussbaum (die Holztextur ist prozedural gerechnet: Maserung, Astlöcher, Bump-Map aus einem Canvas), ein Sockel, Fächer je Ansicht — **„Spines“**: 6 Reihen, Fächer 720 × 318 mm, 320 mm tief; **„Covers“**: 7 Reihen, Fächer 1060 × 292 mm mit einer Leiste, die Bücher stehen frontal wie in einer Buchhandlung. Je Kategorie ein Fach mit **Messingschild** und dem Namen in 3D-Schrift, dazu Dekor (Vase mit Zweigen, Pflanze, Schale, Buchstützen, Messingkugel auf Travertin), ein **Tisch mit Stapeln** für „Want to read“ und ein **Lesetisch** für „Reading now“; Wand, Boden, Sockelleiste. **LED-Leisten unter jedem Boden**, und in der Szene ein **Lichtschalter „Five stars“**: er schaltet die Leisten aus und Punktstrahler über den Fünf-Sterne-Büchern an; in der Rückenansicht stehen Fünf-Sterne-Bücher 38 mm vorgezogen. Die Bewertung wird also als Licht erzählt, nicht als Zahl.

**Die Bücher.** Alle 430 in **einem instanzierten Mesh je Atlas-Blatt** (höchstens neun Zeichenaufrufe): ein abgerundeter Quader je Buch, auf seine Maße skaliert; ein eigener Shader zeichnet Rücken (aus dem Atlas), Deckel (dominante Farbe, Deckeldicke 2,6 mm Hardcover, 0,5 mm Taschenbuch), den **Buchblock mit Seitenstreifen**, den Falz-Rillen eines Hardcovers; die frontale Ansicht nimmt das Cover aus dem zweiten Atlas. Die Atlanten liegen als **KTX2 (Basis Universal)** vor: 3072 px breit, je Blatt rund 1,5 MB.

**Interaktion.** Hover: das Buch **kippt aus der Reihe** (Nachbarn lehnen sich leicht), ein Tooltip mit Titel, Autor und Sternen. Klick: das Buch **fliegt zur Kamera**, der Hintergrund wird unscharf, unten drei Pillen „Open“ · „Goodreads“ · „Amazon“ und „✕ Put back“. „Open“ schlägt es auf: zwei Seiten, im Browser auf Canvas gesetzt — links Titel, Untertitel, Autor in Sperrsatz, Verlag · Jahr, Seiten; rechts „My rating“ als Sterne, „Read <Datum>“ oder „Since <Datum>“, Kategorie, Notizen oder ein Fleuron. Die Chips oben fahren die Kamera zum Fach (`#category/<slug>`), ein Buch hat `#book/<id>`, die Ansicht `?view=covers` — **die Adresse ist der Zustand**, wie bei uns. Mausrad schwenkt, Strg+Rad zoomt, Doppelklick fährt heran, Pfeiltasten, Bild auf/ab, Escape; Ziehen mit der Maus.

**Gestalt.** Creme (`#eeeae3`) und Tinte (`#2b2620`), **EB Garamond** für Titel und die kursive Ladezeile, **Inter Tight** für die Oberfläche; drei Überlagerungen (Chips, Tooltip, Pillen) und sonst nichts.

**Gewicht, gemessen 2026-10-19:**

| Teil | Größe |
|---|---|
| JavaScript | 1,54 MB |
| Daten (`books.json`) | 0,56 MB |
| Rücken-Atlanten (5) | 6,7 MB |
| Cover-Atlanten (4) | 5,3 MB |
| CSS | 15 KB, dazu Schriften |

Rund 14 MB für einen ersten Besuch mit beiden Ansichten (Atlanten ein Jahr gecacht). Für eine persönliche Seite in Ordnung; für Such- und Buchseiten, die eine Suchmaschine und ein Telefon laden sollen, ausgeschlossen (SPEC N3, N4).

## 3. Was an den Daten gerechnet ist, nicht gemessen

Die „echten“ Buchmaße sind **abgeleitet**, nicht erhoben — nachgerechnet an den 430 Datensätzen:

- **Dicke aus der Seitenzahl:** Hardcover t = 5 + 0,060 × Seiten mm, Taschenbuch t = 1 + 0,060 × Seiten mm (R² = 1,000 bei 199 und 169 Büchern).
- **Höhe nach Einband:** Hardcover meist 235 mm, Taschenbuch 215 mm.
- **Breite aus dem Cover-Scan:** w/h weicht vom Seitenverhältnis des Scans im Mittel um 0,005 ab — die Breite folgt dem Bild.

Die Seite zeigt das ohne Kennzeichnung, und für ein Spielzeug ist das in Ordnung. Für unseren Rahmenplan gilt N12: eine Schätzung heißt Schätzung. Unser `lib/walls/dimensions.ts` (auf `origin/claude/art-funnel-lab`) kennt die Quellen `openlibrary`, `library`, `format`, `assumed` und rechnet die Breite ebenfalls aus den Proportionen des Scans — die **Dicke** ist dort aber eine Konstante (`ASSUMED_THICKNESS_CM`). Übernehmbar ist die **Regel, nicht die Zahl:** Open Library hat an vielen Ausgaben `number_of_pages`; eine Dicke aus Seiten und Einband, als Schätzung gekennzeichnet, macht die lichte Tiefe und das Gewicht des Stücks besser. Die Konstante selbst (0,06 mm je Seite) ist chrijas Annahme; aus dem Gedächtnis: 80-g-Papier hat etwa 0,1 mm je Blatt, also 0,05 mm je Seite — **vor der Übernahme an fünf Büchern aus dem Regal nachmessen**, nicht aus seinen Daten abschreiben.

## 4. Was das für Buy Its Covers heißt

### 4.1 Für den Funnel zur Rahmung (Julians Frage)

**Stand zuerst:** 5.13f — das Stück im Rahmen (echte Bücher auf Keilen vor getöntem Grund, Wandplan mit Maßen, PDF-Plan, Zähler „I'd order this piece“) — ist gebaut, liegt aber nur auf `origin/claude/art-funnel-lab` (33 Commits vor `main`, letzter 2026-09-30, 727 dahinter). Der Deploy-Schnitt `b9aee28` hat `WallPlan` und die Routen `interest`/`printings` entfernt; in Produktion gibt es `components/WallPlan.tsx` und `lib/walls/dimensions.ts` nicht. **Der Rahmen-Funnel hat auf der Seite heute also gar keine Darstellung, die sich verbessern ließe.** Der erste Schritt ist der Merge, wie ihn 5.13a beschreibt (`git revert b9aee28` nur für die Code-Teile, dann der Branch darüber), danach misst der Zähler vier Wochen lang die Nachfrage.

**Was chrijas Darstellung hinzufügen würde:** das Stück als **Gegenstand im Raum** — mit Licht, Schatten, Tiefe der Bücher, Spiegelung im Glas. Unsere Vorschau aus 5.13f ist eine maßstäbliche Zeichnung: das, was ein Rahmenbauer braucht, nicht das, was jemanden sagen lässt „das will ich an der Wand“. Jeder Rahmenladen zeigt seinen Rahmen an einer Wand. Drei Wege, nach Kosten:

| Weg | Was | Kosten | Wann |
|---|---|---|---|
| **(a) Mockup-Bild** | das Stück auf eine Wand gesetzt: Ton, Leiste, Schlagschatten, leichte Perspektive — serverseitig gerendert wie das Poster des Shelf-Portraits (`next/og`, sharp); teilbar als Bild | ½–1 Tag, 0 KB JavaScript | zuerst, nach dem Merge |
| (b) CSS 3D | Quader mit `transform-style: preserve-3d`, Cover vorn, Kante in der dominanten Farbe, Schatten — ohne WebGL, wenige KB | 1 Tag | wenn (a) trägt und eine Drehung etwas bringt |
| (c) WebGL wie chrija | Raum, Rahmen, Licht; React Three Fiber + Postprocessing ≈ 1,5 MB JavaScript, nur auf der Seite des Stücks nachgeladen, nie auf Buch- oder Wandseite | mehrere Tage | nur, wenn Stücke verkauft werden |

Die Technik von (c) ist **aus dem öffentlichen Bundle lesbar** (instanzierte abgerundete Quader, Shader für Rücken, Deckel und Buchblock, Lichtleisten, Kamerafahrt mit gedämpfter Feder); sein Repository würde die Rekonstruktion um etwa einen Tag verkürzen, mehr nicht.

**Empfehlung:** 5.13f mergen, vier Wochen zählen. Bewegt sich der Zähler kaum, zuerst (a) — und davor/danach vergleichen, denn für ein A/B reicht der Verkehr nicht. (c) erst, wenn ein Stück bezahlt wurde.

### 4.2 Sein GitHub: was es brächte, was nicht

- **Brächte:** den Szenen-Code lesbar (Komponenten, Shader, Kamera) und die **Build-Pipeline**: Goodreads-CSV → JSON, Cover von Goodreads/Amazon/Open Library, Palette je Cover, Kategorien (vermutlich ein Sprachmodell), Atlas-Packen als KTX2.
- **Nicht übernehmbar:** die Pipeline. Cover von Goodreads abzurufen und Amazon-Bilder zu nutzen verstößt gegen das, was 6.11 festgehalten hat (Goodreads-Bedingungen, Amazon-Konto) und gegen die Associates-Bedingungen; unsere Cover kommen von Open Library, Google nur auf Seite 0. Seine Daten enthalten nichts, was unsere Wand nicht hat — außer Dicke und Höhe, und die sind gerechnet (§3).
- **Lizenz:** am Nachmittag keine; seit dem Abend ist das Repository öffentlich unter MIT (§7).
- **Urteil:** nett, nicht nötig. Für (a) und (b) braucht es nichts von ihm; für (c) spart es einen Tag — und seit §7 dürfte man Szene und Shader sogar übernehmen.

### 4.3 Weitere Ideen und Erkenntnisse, nach Wert sortiert

1. **Dicke aus der Seitenzahl** (§3) — klein, ehrlich, verbessert Plan und Gewicht; gehört zu `dimensions.ts` auf dem Branch.
2. **Themenregale für große Importe.** Ein Goodreads-Export mit 300 Büchern wird bei uns eine Wand aus 300 Kacheln — Rauschen. Seine 13 Themenfächer mit Messingschild machen 430 Bücher lesbar. Für 5.19 (Weg 1, „Your Goodreads shelf“ im Shelf-Portrait) wäre eine Gruppierung nach Open-Library-Subjects ohne Modell der erste Versuch; ein Modell-Durchgang nur gezählt und bepreist (CLAUDE.md, Analytik-Regel 2).
3. **Reichweite.** 4.575 Aufrufe in 15 Stunden für einen persönlichen Beitrag zeigen ein Publikum für „meine Goodreads-Bibliothek, schön“. `buyitscovers.com/create` nimmt dieselbe CSV (5.19). Eine Antwort in seinem Thread ist ein Kandidat für den Antwortzettel aus 5.6c (Antworten statt Senden; **Julian schreibt, nie automatisch**) — sie trägt aber nur, wenn wir etwas zeigen können, das ähnlich schön ist; heute ergibt der Import ein flaches Raster.
4. **Zustand als Ding, nicht als Abzeichen:** der Lichtschalter, das vorgezogene Fünf-Sterne-Buch, das Kippen beim Hover. Für das Stück: ein Lieblingscover angestrahlt? Niedrige Priorität, aber ein Maßstab für Zurückhaltung im Editor (5.13m).
5. **Rücken.** Die Rückenansicht geht nur, weil er Rückenbilder vorgerechnet hat — aus Titel, Autor und Palette auf einem Canvas gezeichnet (bestätigt in §7, `pipeline/spines.ts`), denn kein Katalog hat Rücken. **Wir zeigen nie einen erfundenen Rücken als den Rücken des Buchs** (N12, §9.2); ob ein stilisierter, als solcher benannter Rücken in einer Regal-Ansicht erlaubt wäre, ist Julians Frage. Echte Rücken liest nur das Regalfoto (5.11a).
6. **Alles vorberechnet, Adresse als Zustand, Zeichnen nur bei Bedarf** — deckt sich mit unseren Regeln; nichts zu ändern.
7. **Gestalt:** eine Farbwelt (Creme, Tinte, Messing, warmes Licht), zwei Schriften, drei Überlagerungen. Unsere Palette steht (identitaet.md, Xanh und Jost); zu lernen ist die Zurückhaltung, nicht die Farbe.
8. **Persönlich gegen öffentlich.** Seine Seite ist ein Porträt, `noindex`, ohne Suche. Unser Gegenstück ist `/c/<id>` plus Shelf-Portrait; die Lücke ist die Schönheit der Darstellung, nicht die Funktion — und sie schließt sich auf einer eigenen, freiwillig geladenen Seite, nie auf den Seiten, die Suchmaschinen und Telefone tragen.

## 5. Werkzeug-Befunde (nach [umgang.md](umgang.md) §8, dort eingetragen)

- Ein einzelner X-Beitrag ohne Login: `https://api.fxtwitter.com/<konto>/status/<id>` antwortet mit JSON (Text, Zahlen, Medien-URLs).
- Ein fremdes Bundle lesen: `curl` für HTML, CSS, JS und die Datendatei (`fetch(` im Bundle suchen), dann `node_modules/.bin/esbuild bundle.js --format=esm > pretty.js`; der eigene Code der App steht am Ende; macOS' `grep -E` kann keine Wiederholung über 255.
- Der versteckte Browser-Bereich hat einen 0 × 0-Viewport: eine WebGL-App zeichnet ein 300 × 150-Canvas, DOM und `javascript_tool` gehen (§5).

## 6. Offen, Julian

1. **5.13f mergen** (die Revert-Folge aus 5.13a) — die Voraussetzung für alles hier.
2. chrija nach Repository und Lizenz fragen, oder von der Seite nachbauen? Nur für Weg (c) von Belang.
3. In seinem Thread antworten, mit dem Goodreads-Import? (5.6c: Julians Wort je Beitrag.)
4. Soll das Video geladen werden, um die Wirkung zu sehen? Größe unbekannt, 3024 × 1898; nicht geschehen.

---

## 7. Nachtrag am Abend: das Repository (2026-10-19)

Julian schickte um 20 Uhr den zweiten Beitrag (https://x.com/chrija/status/2112244155292569932, 18:07 UTC, um 20:10 UTC 1.516 Aufrufe, 19 Likes, 3 Antworten): **Repo https://github.com/chrija76/bookshelf** (das GitHub-Konto heißt `chrija76`, nicht `chrija` — darum fand die Abfrage am Nachmittag nichts) und der **Prompt** `PROMPT.md`, mit dem Claude Code das Projekt nachbaut; dazu die Bitte um Fotos, Videos und Adressen fremder Regale. Gelesen am 2026-10-19 über die GitHub-API und `raw.githubusercontent.com`, nichts ausgeführt.

**Was das Repository ist.** MIT-Lizenz (Copyright 2026 chrija76), angelegt am 2026-10-18 23:50 UTC, 83 Dateien, 721 KB; die erste Zeile des README: *„This repo (code, README and prompt) was written entirely by Claude (Claude Code)“*. Vite, React 19, react-three-fiber 9, drei, postprocessing, zustand, three 0.186; die Pipeline in `pipeline/` (Node, tsx) und die Szene in `src/scene/` (Bookcase, Books, CameraRig, FocusBook, FullBook, Loose, Room, layout.ts mit 19 KB — die Fächerverteilung je Kategorie, Reihen in Reihenfolge, große Bücher als Stapel am Ende einer Kategorie). Drei Tests (CSV, Maße, Layout). Ein Musterbestand von 41 Büchern in `fixtures/sample/` läuft ohne Schlüssel.

**Die Pipeline, bestätigt und genauer als aus dem Bundle gelesen:**

| Schritt | Was | Für uns |
|---|---|---|
| Daten | Goodreads-CSV, dazu das **Listen-RSS des eigenen Kontos** (`review/list_rss/<user>?key=…`) für Cover, Seitenzahlen, Beschreibungen, Durchschnittsnoten; fehlendes von der Goodreads-Buchseite (oft Bot-Sperre), Open Library (`/isbn/`, `/search.json`) und **Google Books** (`volumes?q=`) | Goodreads nie (6.11); Google nur auf Seite 0 der Werkseite (E10) — nichts davon übernehmbar |
| Cover | in dieser Reihenfolge: Override, Goodreads, **Amazon nach ISBN** (`images-na.ssl-images-amazon.com/images/P/<isbn10>.01.LZZZZZZZ.jpg`), Open Library nach ISBN, Google, sonst ein **gesetztes typografisches Cover**; lokal als WebP, nie hotgelinkt; Bilder unter 5 KB gelten als Platzhalter | Amazon-Bilder nicht (Associates); die Reihenfolge und die Platzhalter-Schwelle sind lesenswert |
| Palette | dominante Farbe als häufigstes Farbfach, Randstreifen doppelt gezählt (hält Schwarz und Weiß); Akzent und Text aus node-vibrant | vergleichbar mit `lib/imagesig.ts`; nichts Neues |
| Kategorien | **zwei Durchgänge mit Claude** (`claude-sonnet-5-5`): erst 6–9 Interessengebiete *für diese Bibliothek*, dann je Buch Haupt- und Nebenkategorie in Batches von 50; beide Dateien von Hand editierbar, nie neu gerechnet für Bücher mit Eintrag | die Idee für große Importe (5.19) — gezählt und bepreist, falls je |
| Maße | `pipeline/dims.ts`, `config.ts`: Höhe 235/215/175 mm nach Einband, unbekannt zufällig 215–240 (per Buch-ID gesät); **Dicke = Seiten × 0,06 mm + Deckel (5/1/3 mm), geklemmt 7–70 mm**; Breite = Höhe × Cover-Seitenverhältnis, geklemmt 120–170 mm; fehlende Seitenzahlen der Median, markiert. Der Kommentar im Code: *„Tune to taste: 0.05 is thin bible paper, 0.08 is pulpy“* | genau die Regression aus §3. Unser Katalog-Maß sagt 0,030 für Library of America — der Dünndruck liegt unter seiner eigenen Spanne (lab/piece3d) |
| Rücken | **auf einem Canvas gezeichnet** (`pipeline/spines.ts`, @napi-rs/canvas, 4 px/mm): dominante Farbe mit weichem Verlauf, Rauschen und Leinenstruktur bei Hardcovern, Akzentbänder oben und unten, Titel von oben nach unten, Autor am Fuß, Schrift nach Genre-Hinweis (Serif, Sans, Condensed, Caslon) | bestätigt, was §4.3 vermutete: kein Katalog hat Rücken, seine sind erfunden. Wir zeigen nie einen erfundenen Rücken als den des Buchs (N12); ein als gezeichnet benannter Rücken wäre Julians Frage |
| Atlas | KTX2 (etc1s, 3072²), Blätter nach Pixel-Hash benannt, nur geänderte neu kodiert | für ein Stück aus 30 Büchern unnötig |
| Datenschutz | `noindex`, keine Analytik, alles selbst gehostet; Rezensionen und versteckte Regale erreichen den Client nie | wie bei uns |

**Was sich an der Empfehlung ändert: nichts.** Weg (a), das Mockup-Bild ohne WebGL, bleibt der erste Schritt; `lab/piece3d` hat gemessen, dass Schatten und Leisten die Wirkung tragen. Das Repository macht Weg (c) billiger — unter MIT dürften Szene und Shader übernommen werden, und `PROMPT.md` beschreibt, wie Claude Code so etwas in einer Sitzung baut —, aber Weg (c) ist weiter erst dran, wenn ein Stück bezahlt wurde. **Nicht übernehmbar bleibt die Datenseite:** Goodreads-RSS und -Buchseite, Amazon-Bilder, Google als Anreicherung. **Lesenswert für uns:** die Cover-Reihenfolge mit Platzhalter-Schwelle, der Rücken-Zeichner (falls Julian je eine Regal-Ansicht mit als gezeichnet benannten Rücken will), die Dickenregel samt der Einsicht, dass ihr eigener Kommentar die Spanne 0,05–0,08 nennt und der Katalog 0,03 misst.
