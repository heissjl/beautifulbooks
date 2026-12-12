# Pinterest-Pins für X und Bluesky, 2026-12-04

Julian, 2026-12-04: „starte einen thread, der die erfolgreichsten 9er pins von pinterest für posts auf x und bsky vorbereitet“. Erst das Briefing, Julian entscheidet die Richtung; dann Entwürfe nach Stilblatt (PLAN-5.6c §4) in `lab/kalender/posts.json`. **Nichts gepostet.**

## 1. Zahlen (Pinterest Analytics, Julians Chrome, gelesen 2026-12-04 gegen 16:10 UTC, „Last 90 days“, nur eigene Pins)

Konto gesamt, letzte 30 Tage (3.11.–3.12.): 10.699 Impressions, 618 Engagements, 110 Saves, **10 ausgehende Klicks**.

| Pin (Neuner-Raster) | Art | Impr. | Pin-Klicks (Rate) | Saves (Rate) | Ausgehend | Link des Pins |
|---|---|---|---|---|---|---|
| Brave New World, Jahrzehnte | decades | 2.364 | 86 (3,6 %) | **32** (1,4 %) | 1 | `/book/OL64365W/decades` |
| Hugo Award, 74 Romane | Sammlung | 1.914 | **104** (5,4 %) | 28 (1,5 %) | **4** | `/collections/hugo-award-novel` |
| Penguin Clothbound Classics | Sammlung | 1.106 | 59 (5,3 %) | 6 (0,5 %) | 0 | `/collections/penguin-clothbound-classics` |
| SF Masterworks | Sammlung | 1.070 | 44 (4,1 %) | 3 (0,3 %) | 1 | `/collections/sf-masterworks` |
| Fahrenheit 451, Jahrzehnte | decades | 779 | 49 (6,3 %) | 5 (0,6 %) | 1 | `/book/OL103123W/decades` |
| Nineteen Eighty-Four, Jahrzehnte (1. Pin) | decades | 766 | 39 (5,1 %) | 5 (2,2 %) | 1 | `/book/OL1168083W/decades` |
| It, Jahrzehnte | decades | 759 | 49 (6,5 %) | 5 (0,7 %) | 1 | `/book/OL81613W/decades` |
| The Shining, Jahrzehnte | decades | 655 | 24 (3,7 %) | 4 (0,6 %) | 0 | `/book/OL81633W/decades` |
| The Otherwise Award | Sammlung | 462 | 18 (3,9 %) | 10 (**2,2 %**) | 0 | `/collections/tiptree-award` |

Lesart: Pinterest bringt Sichtbarkeit und Saves, kaum Besuche (10 ausgehende Klicks in 30 Tagen). „Erfolgreich auf Pinterest“ heißt also: das Bild wird gemerkt — nicht, dass es auf X oder Bluesky Klicks bringt. Die Übertragung ist eine Hypothese, kein Befund.

## 2. Link-Vorschauen (geprüft 2026-12-04, Julians Chrome, je Seite ein Abruf)

- **Jahrzehnte-Seiten** (`/book/<id>/decades`): Brave New World und It antworten **500** („Open Library did not answer“), Fahrenheit 451 200. Unabhängig vom Ausfall: die Seite hat **kein `og:image`** und `twitter:card` = `summary` — ein Link darauf zieht auf X und Bluesky höchstens eine kleine Karte ohne Bild.
- **Sammlungen** (hugo-award-novel, penguin-clothbound-classics, sf-masterworks, tiptree-award): 200, `summary_large_image`, 1200 × 630 — aber die Karte zeigt **zurzeit keine Cover**, nur Titel und Zeile auf dunklem Grund (Hugo und Clothbound angesehen). Auch `pin.jpg` der Hugo-Sammlung rendert gerade sechs leere Kacheln. Ursache: der Open-Library-Ausfall (history 2.18u).
- Folge: **jetzt keinen Link posten.** Bluesky speichert das Vorschaubild beim Posten, X holt die Karte einmal und hält sie tagelang — eine leere Karte bliebe stehen. Vor dem Posten die Karte einmal neu ansehen.
- Das Bild für den Post selbst hängt nicht an der Produktion: die veröffentlichten Pins liegen fertig gerendert bei Pinterest (`i.pinimg.com/originals/<pfad>.jpg`, 1000 × 1500). Pfade: Brave New World `ed/64/07/ed6407cf251403cde14c5040c7f74345`, Hugo `44/30/bf/4430bffbe8da4322051e63e8866aba5f`, Clothbound `fb/0c/62/fb0c6215131575bf220f47c732d6795b`, SF Masterworks `b7/5d/dc/b75ddc2947354c4707fe1b53447b05f5`, Fahrenheit 451 `b4/d8/54/b4d8548969e3003bdca118fec3d9e8e6`, It `11/d8/6b/11d86b2d3ce210346f45568145149bce`, Otherwise `6a/b0/f2/6ab0f2c04aefc58ab25178f5ed111ba3`. Der Cloud-Container kommt an `i.pinimg.com` nicht heran (Proxy 403); holen auf dem Mac.

## 3. Was beim Link zu beachten ist

- **`?via=bsky` zählt nicht.** `VIA` in `lib/insights/signals.ts` kennt `bluesky`, nicht `bsky`; ein unbekannter Wert wird verworfen. Also `?via=bluesky` und `?via=x`.
- Pin-Format 2:3 (1000 × 1500). Wie X ein so hohes Einzelbild in der Zeitleiste beschneidet, ist nicht geprüft.

## 4. Offen für Julian

Richtung (Briefing im Thread „Repurpose top Pinterest pins for X and Bluesky“): welche Pins, welches Bild (Pin-Bild 2:3 oder Karte 16:9), wann (nach dem Open-Library-Ausfall).

## 5. Erster Post: Hugo (2026-12-05)

Julian, 00:03 UTC: „Ohne ‚in year order‘. Ansonsten so vorbereiten auf beiden Plattformen“. Die Vorschaukarte der Sammlung zeigt um 00:10 UTC wieder Cover (14 Kacheln). In Julians Chrome angelegt, **nicht gesendet**: X als @buyitscovers (Inline-Composer auf `/home`, Text, Pin-Bild, Alt-Text), Bluesky als buyitscovers.com (Text mit Link, Pin-Bild, Alt-Text). Der Link auf X kommt nach dem Posten als zweite Antwort: `buyitscovers.com/collections/hugo-award-novel?via=x`. Einträge `x-pin-hugo` und `bsky-pin-hugo` in `lab/kalender/posts.json`.

**Gepostet am 2026-12-05 gegen 00:10 UTC** (Julian: „Schicke beide Posts ab“): X https://x.com/buyitscovers/status/2129005201658982635 mit Link-Antwort …/2129005449106137194 (Karte mit Covern), Bluesky https://bsky.app/profile/buyitscovers.com/post/3n3uzdkci522s (ohne Login geprüft: Bild, Alt-Text, Link). Messen: `via=x` und `via=bluesky` in K16, Vergleich nach einer Woche.

## 6. Als Nächstes eine Sammlung (2026-12-05)

Julian, 00:13 UTC: „Lieber als nächstes eine Sammlung als eine decade wall“. Vorschlag: Penguin Clothbound Classics (Pinterest 90 Tage: 1.106 Impressions, 59 Pin-Klicks, 6 Saves; zweitstärkste Sammlung, anderes Publikum als Hugo). Unterschrift-Entwurf: „Penguin Clothbound Classics, designed by Coralie Bickford-Smith since 2008.“ (Gestalterin und Jahr aus der Sammlungsbeschreibung der Seite). Danach SF Masterworks oder The Otherwise Award (beste Save-Rate, 2,2 %). Wartet auf Julians Ja; Karte vor dem Vorbereiten ansehen.

## 7. Zweiter Post: The Hitchhiker's Guide (2026-12-05)

Julian wählte statt Clothbound den Hitchhiker's-Pin (Jahrzehnte-Pin, bei Pinterest noch nicht veröffentlicht, geplant 8.12.) mit kürzerem Satz. Unterschrift „The Hitchhiker's Guide to the Galaxy, in six languages.“ — das Bild zeigt keine Jahrzehnte, aber sechs Sprachen. Bild direkt aus `pin.jpg` der Produktion (vollständig gerendert). In beiden Composern angelegt, nicht gesendet; Einträge `x-pin-hitchhiker`, `bsky-pin-hitchhiker`.

## 8. Kipling-Karussell auf X (2026-12-05)

Auf Julians Wort als Thread-Entwurf in X gespeichert: elf Bilder (zehn Cover, dazu das Pin-Bild), Zeile „Book carousel: Nikolaus Heidelbach's Kipling covers for Haffmans (late 1980s and 1990s)“, Link im zweiten Post. Eintrag `x-carousel-kipling`. Nicht gepostet.

## 9. Ein 5×4-Pin als Nächstes (2026-12-07)

Julian, 18:52 UTC: „lass uns eine der 5x4 pins nehmen“. Vier gibt es (Fischer Bücherei, Folio, Rowohlt Monographien, Deutscher Buchpreis), keiner ist bei Pinterest schon erschienen (geplant 10./11.12.), Zahlen gibt es also keine. **`?grid=5x4` ist nicht in Produktion** (nur auf Julians lokalem `main`): `pin.jpg?grid=5x4` von buyitscovers.com liefert am 7.12. das 3×3-Bild. Die 5×4-Bilder liegen nur in `docs/cockpit/pins/*-5x4-dev.jpg` auf dem Mac. Alle vier Sammlungsseiten antworten 200. Vorschlag: Fischer Bücherei (das bunteste Bild, Vintage-Paperback-Illustration), Unterschrift „Fischer Bücherei, 1952 to about 1970: a different picture on every cover.“ (aus dem Intro der Sammlung). Wartet auf Julians Wahl.

## 10. Fischer vorbereitet, Buchpreis-Karussell gebaut (2026-12-07)

Julian: „nehmen wir zuerst fischer“, danach „baue danach noch ein karussell mit dem deutschen buchpreis“.

- **Fischer Bücherei** (`x-pin-fischer`, `bsky-pin-fischer`): in X im Inline-Composer, in Bluesky im Composer vorbereitet, je mit dem 5×4-Pin-Bild von Pinterest (1000 × 1500) und demselben Alt-Text. Nicht gesendet. Auf X kommt der Link als erste Antwort, auf Bluesky steht er im Text.
- **Deutscher Buchpreis** (`x-carousel-buchpreis`): Thread-Entwurf in X gespeichert. Der erste Post trägt „Book carousel: the German Book Prize winners, 2005 to 2025“ und 20 Bilder, 2005 bis 2024 in Jahresfolge. **X nimmt höchstens 20 Bilder pro Post** („Please choose up to 20 photos, videos, or GIFs.“). Darum steht der 21. Preisträger (2025, *Die Holländerinnen*) mit seinem Cover im zweiten Post, vor dem Link. Ein Pin-Bild am Ende passt nicht mehr. *Annette, ein Heldinnenepos* hat bei Open Library nur einen Scan von 160 × 267 und wirkt vergrößert unscharf.

**Fischer gepostet (2026-12-07):** Auf Julians Wort ging der X-Post um 20:13 UTC raus. Danach war die Sitzung drei Stunden angehalten, deshalb kamen die Link-Antwort auf X und der Bluesky-Post erst um 23:12 UTC. Adressen stehen in `posts.json`.

**Buchpreis gepostet (2026-12-12):** Auf Julians „absenden“ habe ich das Karussell neu gebaut und gepostet, weil sich der gespeicherte Entwurf nicht mehr öffnen ließ. Adressen stehen in `posts.json`.
Julian hat entschieden, dass es keinen Extra-Post für das 21. Bild braucht. Den 2025-Post habe ich gelöscht, darunter steht jetzt nur der Link. Bei künftigen Karussellen ist bei 20 Bildern Schluss.
