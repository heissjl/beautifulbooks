# lab/shelf/exact — Foto → die exakte Ausgabe, ohne Modell

Julian, 2026-11-22: „bau mal 5.11. aber wir müssen einen effektiven und effizienten weg zum matching finden. bisher hat die suche ewig gedauert und viele tokens gekostet“. ROADMAP **5.11a**.

## Die Frage

Die Seite liest aus einem Foto die Titel (Modell, ein Punkt je Buch) und gibt jedem Buch sein **übliches** Cover. Lässt sich das Cover auf dem Foto mit den Covern des Werks so abgleichen, dass die exakte Ausgabe herauskommt — **ohne weitere Tokens, in Bruchteilen einer Sekunde, und ohne eine falsche Ausgabe „exakt“ zu nennen?**

Am 18.11. hat das von Hand Stunden gedauert: 680 Kandidaten geholt, nach Farbe gereiht, die besten drei je Buch von einem Agenten angesehen (das kostete die Tokens).

## Maß

Wahrheit: die Vier-Sterne-Collage vom 18.11. (`docs/antwortzettel/2026-11-18/`, git-ignoriert) — 23 Bücher, 11 mit exaktem Cover auf der Seite, 9 nur in anderen Ausgaben, 3 ohne Kandidaten; je Werk die kleinen `-S`-Scans von Open Library (rund 35 × 55 px, 678 Bilder). `truth.ts` hält die 11 und die **Zwillinge** (derselbe Entwurf unter einer zweiten Cover-Id, nach Augenschein; ihn zu wählen ist richtig).

Erfolg: das richtige Cover zuerst, und eine Schwelle, unter der **kein** Buch der anderen 9 liegt.

## Starten

```bash
npx tsx lab/shelf/exact/measure.ts [--jitter]   # Handausschnitt gegen Scans, fünf Verfahren (0,3 s)
npx tsx lab/shelf/exact/points.ts [--one-look]  # nur ein Punkt je Buch, wie die Seite ihn hat (25 s)
```

## Wie es geht (`locate.ts`)

1. **Kein Ausschnitt, ein Punkt.** Um den Punkt werden Rechtecke in Cover-Form probiert (25 Höhen, 10 % auseinander; ±35 % Versatz; zwei Seitenverhältnisse). Ein Integralbild macht jedes Rechteck gleich billig: 54 Mittelwerte, egal wie groß.
2. **Erster Blick:** ein 6 × 9-Raster in Lab ohne den Farbstich des Fotos, plus ein Grau-Raster, das gegen Belichtung blind ist („combo“ in `compare.ts`). Er findet das richtige **Motiv**.
3. **Zweiter Blick**, nur für Kandidaten bis 0,08 hinter dem besten: 12 × 18-Raster, jedes Rechteck erst ein paar Pixel nachgerückt. Er trennt dasselbe Bild mit anderem Titeltext (dänische *Homegoing*, portugiesische *Annihilation*), was der erste nicht kann.

## Gemessen 2026-11-22

**Handausschnitt** (`measure.ts`, 0,3 s für alle 23): das Lab-Raster findet 11 von 11 zuerst, 10 davon unter dem nächsten falschen; der dHash der Faltung nur 8 von 11.

**Nur ein Punkt** (`points.ts`, Foto auf 480 × 640, je Buch fünf Punkte, bis ein Viertel des Covers neben der Mitte):

| | richtig zuerst | davon unter jedem falschen |
|---|---|---|
| ein Blick | 48 / 55 | 35 |
| zwei Blicke | **50 / 55** | **43** (nächster falscher 0,205) |

Rund 0,25 s je Buch in TypeScript, **null Tokens, null Netz** (die Scans lagen schon vor). Die fünf Fehler: *Hill House* dreimal, wenn der Punkt am Rand des Covers liegt; *I'm Glad My Mom Died* zweimal mit derselben Ausgabe in einer anderen Sprache — die Sprache des gelesenen Titels würde sie ausschließen (die Seite kennt die Sprache jedes Covers).

## Was das für die Seite heißt (Vorschlag, nicht gebaut)

- **Teuer ist nicht der Vergleich, sondern das Laden der Scans:** ein `-S`-Bild direkt vom Cover-Host 0,8–1,7 s, aus einer Zip-Datei des Archivs bis 15 s (umgang §10). Darum: die beiden Raster je Cover **einmal** rechnen und behalten (sie ändern sich nie), am besten im selben Durchgang, in dem `lib/coverhash.ts` die Scans für die Faltung ohnehin holt; ein Foto braucht dann für jedes Werk, das schon einmal gezeigt wurde, keinen einzigen Abruf.
- **Nur Kandidaten in der Sprache des gelesenen Titels.**
- **Drei Stufen im Ergebnis:** „exakt“ (zweiter Blick unter einer Schwelle, an mehr Fotos festzulegen), „nächstes Cover“, „übliches Cover“; ein Tipp tauscht.

## Offen

- **Ein Foto ist kein Maß** (CLAUDE.md: nur gegen einen Testsatz). Es fehlen 3–5 Fotos von **Frontcovern mit bekannter Ausgabe** — am einfachsten Julians eigene Bücher, Cover nach oben, weil er die Ausgaben in der Hand hat. Der Testsatz in `lab/shelf/testset/` sind fast nur Rücken.
- **Die Punkte sind simuliert** (Mitte der Box ± ein Viertel). Echte Punkte des Modells brauchen einen gültigen Schlüssel; der lokale war am 16.11. ungültig (umgang).
- Rücken bleiben außen vor: zu wenig Bild für diesen Weg (dafür gibt es `spineEdition` in `../match.ts`).
