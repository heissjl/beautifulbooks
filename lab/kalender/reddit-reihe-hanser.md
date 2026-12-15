# Reddit: Heinz Edelmanns Reihe Hanser (5.6b, 5.10)

Julian, 2026-12-15: „bereite einen reddit post vor mit der reihe hanser als großes bild so wie damals tom adams agatha christie". Gelesen als die veröffentlichte Sammlung `reihe-hanser-covers-by-heinz-edelmann` (102 Umschläge), nicht der Entwurf „Hanser typography, 1975–1990".

Bild: `docs/reddit/reihe-hanser-edelmann-footer-mosaic.jpg` (3600 × 5296, 5,4 MB, 13 Spalten), gebaut wie das Tom-Adams-Bild (`lab/kalender/reddit-vintagepaperbacks.md`), dazu auf dem Mosaik-Grund (Julian: „mit mosaik hintergrund“) und mit den echten Bandnummern: `poster_collection.py <Live-Stand> reihe-hanser-covers-by-heinz-edelmann --footer-only --no-credit --cols=13 --mosaic --volumes=lab/collections/lists/reihe-hanser-edelmann.json`. Nur Fußzeile, ohne Künstlerzeile je Kachel. *Handbuch für Einwohner* (Nr. 35) steht ohne Nummer, weil der Titel in der Liste zweimal vorkommt und der Live-Stand die Ausgabe nicht als `from` trägt. Hochladen als Reddit-Bild, nicht als Link; die eigene Seite nur im ersten Kommentar. Nicht gepostet; Julian postet selbst (Reddit ist für Claude tabu, umgang).

## Wohin

**r/VintagePaperbacks**, wie Tom Adams: Taschenbücher 1967 bis Mitte der 1970er, jede Nummer mit eigenem Bild. Zweite Wahl **r/bookcoverporn** (dort hat u/buyitscovers schon gepostet). Beide englisch, deshalb der Text englisch; die Titel auf den Umschlägen bleiben deutsch, das ist Teil des Reizes.

## Titel

> Heinz Edelmann's covers for the Reihe Hanser, 1967 to the mid-70s: 102 yellow paperbacks in series order

Mit Aufhänger:

> The Yellow Submarine designer's other yellow job: 102 of Heinz Edelmann's covers for Hanser's paperback series

## Text

> Heinz Edelmann is best known for the look of *Yellow Submarine* (1968). At the same time he was designing the Reihe Hanser, Carl Hanser's paperback series of essays, poems and politics, which started in 1967: always the same yellow ground, at first with one of his drawings or montages on almost every cover, later more often type and photographs in his layout. He did them until about the mid-1970s.
>
> These are 102 of them, labelled with their volume numbers. Many of the scans come from the Sammlung Keller's page on Edelmann, the best overview I found; I added them to Open Library so each one sits on its edition.
>
> It isn't complete. The series passed number 200 in those years, and for many volumes I couldn't find a usable scan. If you have one of the missing ones on your shelf, or you spot a cover that isn't his, I'd love to hear about it.
>
> Which one would you pick? Mine is *…*.

(Julian setzt seinen Favoriten ein oder lässt den Satz weg.)

## Erster Kommentar

> The collection is on my site, where each cover links to that book's other editions: buyitscovers.com/collections/reihe-hanser-covers-by-heinz-edelmann

## Belege, vor dem Posten

- *Yellow Submarine* 1968, Edelmann als Gestalter: allgemein bekannt, nicht eigens nachgeschlagen.
- Beginn 1967 und „bis ca. 1975": Sammlung Keller, „Ausstattung / Reihenlayout für Reihe Hanser zwischen 1967 und ca. 1975" (docs/history.md, 2026-09-26). Keller zeigt Bände bis Nr. 216 (1976); die DNB-Liste hat 205 Nummern bis 216 (`lab/collections/lists/reihe-hanser-edelmann.json`). Daher „passed number 200", nicht eine genaue Zahl der Edelmann-Umschläge: die kennt keine Quelle.
- „I added them to Open Library": die Keller-Bilder hat Julian unter seinem Konto hochgeladen bzw. Ausgaben dafür angelegt (docs/history.md, 2026-09-26 und Folgeeinträge). Falls das nicht für die Mehrheit der Wand gilt, den Halbsatz streichen.
- Der Text sagt weder „every" noch „all" über die Umschläge (CLAUDE.md, Copy).
- Die Sammlung ist veröffentlicht (`published: true` in `data/collections.json`; Live-Stand beim Bildbau gelesen), der Link im Kommentar funktioniert also.
- Ab etwa Nr. 72 sind viele Umschläge typografisch oder mit Foto statt Zeichnung (auf dem Bild gesehen). Keller führt auch sie auf Edelmanns Seite als Reihenlayout; deshalb sagt der Text „later more often type and photographs in his layout" und nicht „a drawing for each cover".
