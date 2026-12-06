# Plan für Roadmap 6.73a: die ersten Kacheln schon im HTML

Geschrieben 2026-12-06 (Julian: „mache einen plan dafür"), Stand `0cc6af1`. Nur Plan, nichts gebaut. Vorher lesen: [CLAUDE.md](../../CLAUDE.md), SPEC §3 F2.3–F2.4 und F2.12, die Messung [6.73](../history.md#2026-10-19--die-wand-am-telefon-gemessen-roadmap-673), [PLAN-6.107](PLAN-6.107-seo.md) Teil C, Roadmap [6.82b](../../ROADMAP.md) (`dpl=`). Code und Kommentare Englisch (E7), dieser Plan Deutsch.

## 1. Ziel und Messlatte

**Ziel.** Ein Besuch von außen (Google, geteilter Link, Neuladen) bekommt die ersten Kacheln des Werks im ausgelieferten HTML. Der Browser fragt die Bilder dann ab dem HTML an und nicht erst nach `/api/works`.

**Messlatte** (alles gegen `next build && next start`, nicht `next dev`, siehe §2.1):
1. **Erste Bildanfrage**: Heute kommt sie warm nach 1,1 s, kalt nach 2,7–3,3 s (Fast 4G, 390 × 844). Ziel ist, dass sie mit dem HTML kommt, also im selben Wasserfall wie das CSS. **„Erster Bildschirm voll"** soll warm um ≥ 0,8 s und kalt um ≥ 2 s sinken.
2. **Kein Umspringen**: Die Kacheln aus dem HTML stehen von ihrem ersten Bild an 15 s lang am selben Ort, bei 390 × 844 und 1280 × 800, kalt und warm. Gemessen wird per Bounding-Box je `data-cover-id` und per `layout-shift`-Einträgen (Summe 0 für diese Kacheln). Es darf auch kein leeres Einzelbild entstehen, wenn React die Kacheln übernimmt (Filmstreifen).
3. **Null** zusätzliche Google-Anfragen. Eine kalte Buchseite kostet weiter 2, die Integrationstests bleiben grün.
4. Ohne JavaScript enthält `curl` auf eine Buchseite ≥ 6 `<img>` mit Alt-Text aus `lib/seo.ts`.
5. Das HTML wird höchstens um 15 KB (gzip) schwerer.

**Nicht-Ziel.** Keine Faltung auf dem Server über Seite 0 hinaus. Keine Änderung an `/api/works`, an den Stapeln oder an der Ladeszene bei Navigation innerhalb der Seite. Kein `priority` für ein Einzelbild (in 6.73 entschieden). Die Bild-Sitemap für Buchseiten gehört zu 6.107 und ist hier höchstens ein Folgeschritt (§5 Schritt 7).

## 2. Befund im Code

### 2.1 Die Buchseite liefert vermutlich gar nichts von `BookDetail` im HTML. Das ist zu prüfen, bevor gebaut wird

`components/BookDetail.tsx` liest `useSearchParams()` und steckt in `BookDetailPage` in einem `<Suspense>` **ohne Fallback**. Die Route ist ISR (`revalidate = 86400`, 18 vorgerendert). Next nimmt in einer statisch gerenderten Route den ganzen Teilbaum bis zur nächsten Suspense-Grenze aus dem Server-Rendern. Dasselbe wurde auf der Startseite gemessen (6.49: 9.838 statt 29.774 Byte, 0 statt 18 Links). **Erwartung:** Im Produktions-HTML von `/book/<id>` fehlen nicht nur die Kacheln, sondern auch das `<h1>`, die Zählzeile und der Block „In these collections".

Die Prüfung in 6.107 Teil A („fünf Links im Server-HTML") lief unter `next dev`. Dort rendert jede Seite dynamisch, und genau dort tritt der Effekt nicht auf. Ob Teil A in der Produktion wirkt, ist damit offen. Nachweis in Schritt 0: `.next/server/app/book/<id>.html` nach `npm run build` lesen.

Das ist nicht nur ein Hindernis, sondern auch der Hebel. **Der Fallback dieser Suspense-Grenze ist genau das, was im ISR-HTML landet**, ohne dass die Seite dynamisch wird. Dort entstehen die Kacheln (§3.1).

### 2.2 Seite 0 auf dem Server ist nicht Seite 0 im Browser

| | `loadWork` in `page.tsx` | erster Abruf in `useWorkPages` |
|---|---|---|
| Google-Titelsuche | nein (`googleBooks: false`) | ja (`ownPage`) |
| Signaturen | nein | erst im zweiten Abruf (`signatures=1`) |
| Markt, Kauflinks, `earning` | nein | ja (Cookie, je Leser) |
| Geschwister (6.13) | ja | ja |

Daraus folgt: Würde der Server die ersten neun aus seiner Seite 0 nehmen, sortiert der Browser danach Google-Cover nach Jahr dazwischen (`newestFirstOrder`), und die Kacheln rücken. Ohne Signaturen kann der Server weder falten noch Titelseiten-Scans ans Ende stellen (`notCoverLike`). Der Browser faltet sie dann weg, und eine Kachel verschwindet.

### 2.3 Was schon hilft

`newestFirstOrder` sortiert zuerst nach Stapel (`coverPage`), erst innerhalb eines Stapels nach Jahr. Ein später geladener Stapel wird angehängt und verschiebt nichts (SPEC F2.4, 2026-09-26). Ein gefaltetes Cover zählt mit dem frühesten Stapel seiner Scans. **Bekommen die Server-Kacheln einen eigenen, frühesten Stapel, verschiebt kein späterer sie.** Offen bleiben dann nur noch die Faltung und das Layout um sie herum.

### 2.4 Was heute die Wand verschiebt, auch ohne dieses Vorhaben

Diese Verschiebungen fallen heute kaum auf, weil die Wand erst nach der Ladeszene erscheint. Bei Kacheln ab dem ersten Bild schieben sie sichtbar:
- **`ScanProgress`** gibt `null` zurück, sobald der Gang fertig ist. Dann fallen 1 px plus `mb-6` weg, und die Wand springt am Ende des Gangs **25 px nach oben**.
- **`DecadeLink`** (`belowTabs`) erscheint bei nicht vorgemessenen Werken erst mit `merged.done` und schiebt die Kacheln nach unten.
- Die **Sprach-Pillen** brechen um (am Telefon bis zu 2, am Desktop bis zu 3 Zeilen). Kommt mit Stapel 2 eine Sprache dazu, wächst die Zeile.
- Die **Zählzeile** im `TitleBlock` („… so far, from 100 of 379 editions checked" und am Ende „… from 379 editions") ändert ihre Länge und bricht am Telefon womöglich anders um.

### 2.5 Bild und Übergabe

- Ohne `is-loaded` setzt `CoverImage` jedes Bild auf Deckkraft 0 (`.cover-img`) und blendet es nach `onLoad` ein. Ersetzt React die Server-Kacheln durch neue `<img>`, beginnt jedes wieder unsichtbar. Das ist ein Blinken, selbst wenn das Bild im Speicher-Cache liegt.
- Die Bildadresse ist `/_next/image?url=…/img/…&w=384&q=75` plus `dpl=` (6.82b). Server und Browser erzeugen dieselbe Adresse, also gibt es keinen doppelten Abruf. **Für Google Bilder** ändert sich die Adresse aber mit jedem Deploy, weil `dpl` mitwandert. Ein indexiertes Bild hat dann nach dem nächsten Deploy eine neue URL.

## 3. Entwurf

### 3.1 Wo die Kacheln entstehen

`app/book/[id]/page.tsx` gibt `BookDetailPage` einen Server-Teil als Prop mit: `firstTiles={<FirstTiles id={id} />}`. `BookDetailPage` setzt ihn als **Fallback** seiner Suspense-Grenze ein. Damit gilt:
- **Harter Aufruf (ISR-HTML):** Next rendert den Fallback ins HTML, also Titel, Zählzeile, Pillenzeile, die Kacheln und die Sammlungen. Im Browser rendert React `BookDetail` und ersetzt den Fallback.
- **Navigation innerhalb der Seite:** Der Fallback wird nicht gezeigt, und `BookDetail` läuft wie heute samt Ladeszene. `FirstTiles` steckt in einer eigenen `<Suspense fallback={null}>` und hält die Navigation nicht auf.
- Die Route bleibt ISR. Kein `searchParams` auf dem Server, keine Funktion je Besuch.

Nebeneffekt: Das `<h1>` und die Sammlungen stehen wieder im HTML, falls §2.1 sich bestätigt. Steht im Fallback derselbe `TitleBlock`, braucht es dafür keine zweite Schreibweise.

### 3.2 Was in den ersten Kacheln steht

Eine reine Funktion `firstTiles(page, signatures, n = 9)` in `lib/firsttiles.ts` (neu, mit Test). Ihr Ergebnis heißt im Folgenden der „Keim", die Übergabe der Server-Kacheln an den Browser:
1. Grundlage ist Seite 0 **ohne Google** (`googleBooks: false`, derselbe gecachte Editionsabruf wie `loadWork`).
2. Es zählt nur die Gruppe, die der Browser ohne `?lang=` vorn zeigt. `orderGroups` mit `preferred = undefined` gibt Englisch, sonst Deutsch. **Fehlt beides auf Seite 0, gibt es keinen Keim.** Dann könnte die Leitsprache noch kommen, und der Reiter würde wechseln (`leadLanguagesSettled`). Die Seite verhält sich dann wie heute.
3. Signaturen kommen zuerst aus dem Cover-Index, der nichts kostet. Für die übrigen der ersten **15** Kandidaten wird `hashCovers` mit derselben Frist wie in der API aufgerufen. **Eine Kachel kommt nur in den Keim, wenn der Server sie beurteilen konnte:** Sie hat eine Signatur, ist nicht `notCoverLike` und ist mit `foldDuplicateCovers` (gleiche Schwellen) gegen die anderen Kandidaten gefaltet. Was keine Signatur bekam, erscheint später im Browser hinter dem Keim. Dadurch wird nur die Reihenfolge anders, die Kacheln springen nicht.
4. Höchstens 9, mindestens 3. Mit weniger als 3 gibt es keinen Keim.

### 3.3 Übergabe an den Browser

- `FirstTiles` schreibt neben die Kacheln einen Datenblock `<script type="application/json" id="bb-seed">` mit Werk-Id, Covern, deren Ausgaben (nur die Felder, die Kachel, Beschriftung und Sprache brauchen) und Signaturen. Er wird wie das JSON-LD maskiert (`jsonLdHtml`). Die CSP betrifft ihn nicht, denn er wird nicht ausgeführt.
- Gelesen wird er **einmal, beim ersten Rendern im Browser**, in einem `useState`-Initialisierer in `useWorkPages` (`readSeed(workId)`, gibt auf dem Server `null` zurück). Zu diesem Zeitpunkt steht der Fallback noch im DOM, und der Block bleibt in einer Modulvariablen. Es gibt keinen Effekt und kein `setState` im Effekt.
- Der Keim wird **nicht** verwendet, wenn die Adresse `?lang=` mit einer anderen Sprache als der des Keims, `?isbn=` oder `?q=` mit einer ISBN trägt. Dann verhält sich die Seite wie heute. (Server-Kacheln stehen bis zum JavaScript im Bild und weichen dann der Ladeszene. Das betrifft fast nur geteilte Suchlinks und wird gezählt, §4.)
- Der Keim wird in `useWorkPages` zum **Stapel −1**: `mergeWorkPages` bekommt ihn als erste Seite, und `coverPage` gibt seinen Covern den Rang 0 vor allem anderen. Seite 0 aus `/api/works` (mit Google und Markt) läuft danach wie heute. Ihre Cover mit denselben Ids behalten Rang 0 (`mergeWorkPages` behält den ersten Stapel). `pagesLoaded` und `checked` zählen den Keim nicht, so bleiben die Signale (3.1) und die Zählzeile ehrlich.

### 3.4 Drei Regeln, damit nichts umspringt

1. **Die Ladeszene entfällt bei vorhandenem Keim.** `inScene` ist von Anfang an falsch, und die Wand rendert sofort aus dem Keim. Titel, Autor und Markt kommen aus dem Keim, bis Seite 0 da ist. Die Seitenleiste wartet auf Seite 0 wie heute auf die Wahl.
2. **Keim-Kacheln werden nicht weggefaltet.** `buildWall` bekommt neben `pinnedId` eine Menge `settledIds`. Eine Gruppe, die eine Keim-Kachel enthält, wird von ihr angeführt. Zwei Keim-Kacheln falten **nie** zusammen (der Server hat das schon entschieden). Ein später geladener Scan derselben Jacke faltet weiter in die Keim-Kachel, ihre `similarIds` und Ausgaben wachsen, das Bild bleibt. Preis: Findet der Browser mit vollständigeren Signaturen zwei Keim-Kacheln doch gleich, stehen beide für diesen Besuch nebeneinander. So sieht heute auch ein erster Besuch aus, wenn das Hashen nicht fertig wurde (Historie 2026-09-09).
3. **Das Layout um die Kacheln hält still.** Für jede Ursache aus §2.4 wird die Höhe festgehalten, statt sie wachsen oder verschwinden zu lassen: `ScanProgress` behält seine Zeile, wenn er fertig ist (unsichtbar statt `null`). `DecadeLink` bekommt einen festen Platz, der schon steht, wenn `data/decade-pages.json` das Werk kennt. Kennt die Datei es nicht, kommt der Link unter die Wand statt darüber, bis der Gang fertig ist. Die Pillenzeile und die Zählzeile bekommen eine Mindesthöhe, **aber erst nachdem Schritt 3 gemessen hat, ob sie überhaupt umbrechen** (§5).

Außerdem kommen die Kachel und `CoverImage` aus **einer** Komponente für Server und Browser (heute rendert `CoverGallery` sie inline). Beginnt eine Kachel mit Keim, prüft `CoverImage` per Callback-Ref `img.complete` und setzt dann sofort `is-loaded`. So blinkt nichts, wenn React den Fallback ersetzt. Die erste Reihe (3 am Telefon, 4–5 am Desktop) lädt im HTML ohne `lazy`. Dann findet sie schon der Preload-Scanner, nicht erst das Layout. Das ist kein `priority`, also kein `fetchpriority=high` für ein Einzelbild.

## 4. Was es kostet

- **Google: 0.** Der Keim fragt Google nie. Die zwei Anfragen einer kalten Seite bleiben die der Browser-Seite 0 und der ISBN-Wahl.
- **Open Library: 0 zusätzliche Editionsabrufe** (Seite 0 liegt im Daten-Cache, `loadWork` holt sie ohnehin). Dazu kommen höchstens 15 Cover-Abrufe zum Hashen je ISR-Erzeugung und Werk und Tag, bei kuratierten Werken meist 0 (Index). Im Build sind es für die 18 vorgerenderten Werke höchstens 270 Bildabrufe bei `covers.openlibrary.org`. Das ist zu messen, weil Open Library eine Adresse sperrt, die zu viel fragt (umgang §1). Liegt es über ~100, hasht der Build nicht, und der Keim nimmt nur Index-Signaturen.
- **Zeit:** Die ISR-Erzeugung eines kalten Werks wird um die Hash-Frist länger (bis 4 s, einmal am Tag). Der Leser merkt das nur, wenn er der erste nach Ablauf ist, und Next liefert dann die alte Fassung aus (stale-while-revalidate).
- **HTML:** 9 Kacheln plus Datenblock. Geschätzt sind es 5–10 KB gzip, gemessen wird in Schritt 4.
- **Produkt:** (a) Wer von außen kommt, sieht keine Ladeszene und kein Mosaik mehr (F2.12), sondern sofort die Wand. Das ist der Zweck, steht aber gegen eine Entscheidung von 2026-09-10 („Werkseite von außen sollte ein Mosaik bekommen"). (b) Google-Cover von Seite 0 stehen nie unter den ersten neun, sondern dahinter (D1).

## 5. Schritte

| # | Schritt | Ergebnis, das ihn abschließt |
|---|---|---|
| 0 | **Befund prüfen.** `npm run build`, dann in `.next/server/app/book/OL468431W.html` (Gatsby, vorgerendert) und einer ISR-Seite nach `<h1>`, „In these collections", `<img>` und `BAILOUT_TO_CLIENT_SIDE_RENDERING` suchen. Eine `curl`-Prüfung gegen die Produktion (eine Anfrage). | Zahlen in der Historie. Bestätigt sich §2.1, bekommt 6.107 A eine Notiz: in Produktion nicht wirksam bis 6.73a. |
| 1 | **Gerüst ohne Kacheln.** Fallback mit `TitleBlock` und `InCollections`, `FirstTiles` liefert nur den Titel. | Build zeigt `<h1>` und Sammlungen im HTML. Auf dem Telefon gibt es keinen Sprung zwischen Fallback und Ladeszene (Bounding-Box des Titels). Kann allein ausgeliefert werden und behebt §2.1. |
| 2 | **`lib/firsttiles.ts`** plus Tests an den Fixtures (Gatsby, *Nineteen Eighty-Four*, ein Werk ohne Englisch auf Seite 0, eines mit Titelseiten-Scans). | Für diese Werke gleicht der Keim den ersten neun der Browser-Wand nach vollständigem Gang unter Regel 3.4.2, ohne Google-Cover. |
| 3 | **Verschiebungen messen, bevor etwas reserviert wird.** `lab/wall-phone/measure.ts` um einen Beobachter erweitern: Bounding-Box der ersten 9 `data-cover-id` alle 100 ms, `layout-shift`-Einträge. Zehn Werke (die 5 Abnahmefragen, 5 aus der Sitemap), heutiger Stand, nach dem Ende der Szene. | Liste, welche Ursache aus §2.4 wie oft und um wie viele px schiebt. Daraus folgt, welche Mindesthöhen 3.4.3 wirklich braucht. |
| 4 | **Keim, Stapel −1, `settledIds`, Kachel-Komponente, `img.complete`.** | Tests für `mergeWorkPages` mit Keim (Rang, Zähler ohne Keim) und für `foldDuplicateCovers` mit `settledIds`. HTML-Größe gemessen. |
| 5 | **Layout festhalten** nach Befund aus Schritt 3. | Messlatte 2: 0 px Bewegung bei 390 und 1280, kalt und warm, zehn Werke. |
| 6 | **Messen wie 6.73** (Fast 4G und ohne, kalt und warm, `next start`) und **einmal nach dem Deploy** gegen die Produktion. Fünf Abnahmefragen aus SPEC §3 F1. `npm run build`. | Tabelle vorher/nachher in der Historie. Messlatte 1, 3, 4, 5 erfüllt oder benannt, warum nicht. |
| 7 | **Google Bilder** (Teil C, Erwartung, nicht gemessen). Search Console, Suchtyp „Bild", Seiten `/book/*`, 8 Wochen vor und nach dem Deploy. Dazu bekommen die Buchseiten Bild-Einträge in der Sitemap, mit **derselben** Adresse wie das `<img>`. | Eine Zahl nach 8 Wochen. Die Adresse hängt an D3. |

Aufwand: 1–1½ Tage (bisher stand ½–1 Tag auf der Roadmap). Schritt 0–1 sind ein halber Tag und lohnen sich allein.

## 6. Julians Entscheidungen

- **D0 — ob.** Die Roadmap sagt „Julian entscheidet". Empfehlung: Schritt 0 und 1 auf jeden Fall, der Rest nach dem Befund von Schritt 0.
- **D1 — Google-Cover unter den ersten neun?** (a) **Empfohlen:** Der Keim ist nur Open Library, Google-Cover kommen dahinter. Damit gibt es keinen dritten Google-Aufrufer und keinen Build, der Google fragt. (b) Der Server fragt Google wie der Browser. Dann braucht es eine Messung, ob der geteilte Daten-Cache die zweite Anfrage wirklich auffängt, auch im Build (18 Werke je Deploy). Und die Regel „zwei Stellen" bekäme eine Fußnote.
- **D2 — Ladeszene von außen.** Kommt ein harter Aufruf mit Keim, fallen Mosaik und Fächer weg (F2.12 ändert sich). Bei Navigation innerhalb der Seite bleibt beides.
- **D3 — feste Bildadresse für Google Bilder.** Heute wandert `dpl=` mit jedem Deploy (6.82b). Für die Keim-Kacheln entweder `/img/M/<id>` direkt (wie die Bild-Sitemap der Jahrzehnte-Seiten, ohne Optimierer, aber dafür größer) oder `/_next/image` ohne `dpl` als schlichtes `<img>` (6.82b-Vorschlag). Empfehlung: die zweite Variante, zusammen mit 6.82b entscheiden. Ohne D3 bringt Teil C wenig, die Ladezeit gewinnt trotzdem.

## 7. Risiken

- **Die Annahme aus §2.1 ist falsch** (Next 16.4 rendert den Teilbaum doch). Dann entfällt das Fallback-Muster, und die Kacheln müssen in `BookDetail`s Server-Render. Dafür muss `useSearchParams` aus dem ersten Render heraus, wie in 6.49. Schritt 0 entscheidet das, bevor gebaut wird.
- **Doppelte Jacke unter den neun**, wenn der Server zwei Scans nicht als gleich erkennt, der Browser aber schon. Das wird in Schritt 6 gezählt. Ist es häufig, geht die Faltschwelle für die Keim-Auswahl nicht nach oben (6.10: Schwellen nur nach Ansehen der Paare), sondern der Keim nimmt nur Kacheln mit Index-Signatur.
- **Lese-Zeitpunkt des Datenblocks:** Ändert Next die Reihenfolge, in der der Fallback-DOM entfernt wird, findet `readSeed` nichts. Dann fällt die Seite auf heute zurück und springt einmal. Ein Test im Lab (Schritt 6) prüft, dass die Kacheln aus dem Keim kommen (`data-seed` am Element).
- **Hydration unter `next dev`:** Dort rendert `BookDetail` auf dem Server, und der Fallback erscheint nie. Lokal ist das Vorhaben deshalb nur mit `next start` sichtbar. Das steht in umgang §9.

## 8. Analytik-Checkliste (CLAUDE.md)

(1) kein Shop-Link. (2) kein bezahlter Aufruf. (3) kein neuer Pfad. (4) Die Kacheln tragen weiter `data-cover-id`. `pagesLoaded` zählt den Keim nicht, und `useReportVerdict` bleibt unberührt. Neu ist ein Signal „Keim benutzt / verworfen (Grund)" als feste Klasse, damit §3.3 gezählt wird. Das ist eine neue Klasse in `lib/insights/signals.ts`, plus Test. Die Datenschutzerklärung ändert sich nicht, denn es ist keine Kennung und kein Freitext. (5) Es gibt keinen Zähler in einer gecachten Route, der Keim zählt im Browser. (6) Es wird nichts gespeichert. (7) Kein neuer KPI, die Ladezeit misst das Lab.
