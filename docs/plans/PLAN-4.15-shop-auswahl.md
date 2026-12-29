# PLAN 4.15: Nach welchem Schema die vorderen Shops ausgewählt werden

Stand: 2026-12-29. **Vorschlag, noch nicht entschieden, nichts gebaut.** Anlass: Julian, 2026-12-29: „mir ist nicht klar nach welchem schema wir das machen sollen“. Keine Rechtsberatung.

## 1. Empfehlung

**Drei Wege zum Buch, je Weg ein Shop.** Drei Knöpfe sollen drei verschiedene Möglichkeiten bieten, nicht dreimal dieselbe.

| Platz | Kriterium | US | UK | DE |
|---|---|---|---|---|
| Neu, unabhängig | verkauft neue Bücher, und unabhängige Buchhandlungen verdienen am Kauf | Bookshop.org | Bookshop.org | **genialokal** (heute Thalia) |
| Neu, direkt | der Link öffnet ohne Partner-Kennung die Seite zu dieser ISBN, nicht eine Trefferliste | Amazon | Amazon | Amazon |
| Gebraucht | Marktplatz vieler Händler, der sich nach ISBN *und* nach Titel, Verlag und Jahr fragen lässt | **AbeBooks** | **AbeBooks** | **ZVAB** |

Fett ist, was sich ändert. Der Marktplatz steht heute nur dann vorn, wenn das Verlagsbild das Cover nicht bestätigt; neu stünde er immer in der Reihe.

**Reihenfolge innerhalb der Reihe:** wie heute nach der Wahrscheinlichkeit, dass dieses Cover noch neu verkauft wird. Bestätigt das Verlagsbild das Cover (`verified`) oder läuft die Abfrage noch, stehen die zwei Neu-Shops vorn, sonst der Marktplatz. Die Reihe behält damit immer dieselben drei Knöpfe; heute kommt nach der Abfrage oft einer dazu.

**Unverändert bleiben** die Fälle, in denen Neu-Shops kaum helfen: fremde ISBN (AbeBooks und eBay, in DE ZVAB und Booklooker), keine ISBN und falsches Cover (Suche nach Titel und Jahr), 979-8 (Amazon).

## 2. Warum diese Kriterien

- **Neu gegen gebraucht** ist für diese Seite der wichtigste Unterschied: Ein älteres Cover gibt es meist nur gebraucht.
- **Der direkte Link** spart dem Leser einen Schritt und lässt ihn das Foto sofort vergleichen. Bookshop.org zählt hier absichtlich nicht: Der Link führt nur *mit* Partner-Kennung direkt aufs Buch (`lib/buylinks.ts`), das Kriterium würde also Provision belohnen. In UK erfüllt auch Blackwell's die Form. Den Ausschlag gibt, dass die Produktseite bei Amazon UK in der Messung vom 2026-09-07 meist erreichbar war, bei Blackwell's nicht zu bestätigen.
- **„Unabhängig“ ist eine Haltung, kein messbarer Nutzen.** So muss sie auch auf der Seite stehen. Sie gilt in allen drei Märkten gleich. Bookshop.org UK gibt 30 % an den Laden, über den verkauft wird, sonst 10 % in einen gemeinsamen Topf ([Bookshop.org UK](https://uk-support.bookshop.org/en/support/solutions/articles/65000177784-how-does-bookshop-org-work-with-independent-bookshops-)). genialokal ist der Gemeinschaftsshop der Genossenschaft inhabergeführter Buchhandlungen ([Recherche](../../lab/buy-local/README.md)).

## 3. Probe: Folgt das Schema doch nur der Provision?

| Shop | verdient heute | Platz im Schema |
|---|---|---|
| Bookshop.org US | ja | vorn |
| genialokal | ja, bei Zustimmung | vorn (**neu**) |
| Waterstones | ja, bei Zustimmung | hinter der Klappe |
| Bookshop.org UK | nein | vorn |
| Amazon, alle Märkte | nein | vorn |
| AbeBooks, ZVAB | nein | vorn (neu) |
| Thalia | nein, Awin-Antrag abgelehnt | hinter der Klappe (**neu**) |

Nicht durchgehend. **Der Tausch in DE sieht trotzdem schlecht aus:** Der Shop, der zahlt, rückt vor, und der Shop, der abgelehnt hat, geht zurück. Tragfähig ist er nur, weil dasselbe Kriterium in US und UK gilt und Waterstones trotz Provision hinten bleibt. Fällt „unabhängig“ in einem Markt weg, fällt die Begründung überall.

## 4. Schwächen

1. **Zwei von drei Knöpfen gehören zu Amazon.** AbeBooks und ZVAB sind [Amazon-Töchter](https://en.wikipedia.org/wiki/AbeBooks). Booklooker wäre in DE unabhängig, sein Titelpfad ist aber nicht bestätigt (1.8); Biblio für US und UK ebenso (4.10). Sobald einer bestätigt ist, neu entscheiden.
2. **genialokal kostet einen Klick mehr.** Vor jedem Awin-Link fragt `/leave` nach der Einwilligung (4.14). Heute betrifft das einen Shop hinter der Klappe, dann den ersten in DE. Ohne die Partner-Kennung entfiele die Frage, die Provision auch.
3. **Kein Shop ist auf Bestand geprüft.** Das Schema sagt, wofür ein Shop da ist, nicht ob er das Buch hat.
4. **Die Klickzahlen stützen nichts.** Sie sind durch Bots verfälscht (2.18t), und was vorn steht, wird ohnehin öfter geklickt.

## 5. Verworfene Schemata

| Schema | Vorn stünden | Warum nicht |
|---|---|---|
| **Nur messbare Funktion**, ohne „unabhängig“ | US und UK Amazon, AbeBooks; DE Amazon, ZVAB | am leichtesten zu begründen, aber die Reihe gehört ganz zu Amazon |
| **Alphabetisch, alle offen** | US 5, UK 6, DE 7 Knöpfe | am neutralsten; dem Leser nimmt niemand die Wahl ab |
| **Abholung im Laden** | DE Thalia, genialokal, Hugendubel; UK Waterstones | in US kein Shop der Liste; „lokal kaufen“ hat schon eine eigene Zeile (5.12) |
| **Meistgeklickt** | unbekannt | siehe Schwäche 4 |
| **So lassen** | wie heute | Thalia neben Amazon lässt sich nur mit Bekanntheit begründen, und dafür liegt kein Beleg vor |

## 6. Was das rechtlich löst und was nicht

Eine Auswahl ohne Blick auf die Provision nimmt den heikelsten Punkt weg: eine Provision, die mitentscheidet und verschwiegen wird. **Sie erledigt § 5b Abs. 2 UWG nicht**, anders als [recht-shop-modus.md §3.3](../recht-shop-modus.md) und ROADMAP 4.14 (e) nahelegten. Gilt die Vorschrift hier, was offen ist, verlangt sie die Hauptparameter *jedes* Rankings und ihre Gewichtung, auch ohne Provision, und zwar von der Anzeige aus unmittelbar und leicht zugänglich ([§ 5b UWG](https://www.gesetze-im-internet.de/uwg_2004/__5b.html), [Omsels](https://www.omsels.info/die-verbote-oder-was-darf-ich-nicht/%C2%A7%C2%A7-5a-5b-uwg-informationspflichten/%C2%A7-5a-abs-1-uwg-wesentliche-informationspflichten/ranking-%C2%A7-5b-abs-2-uwg); beide über ein zusammenfassendes Werkzeug gelesen).

Darum gehört zum Schema ein kleiner Link unter der Shop-Reihe, „How these shops are chosen“ / „Wie diese Shops ausgewählt sind“, auf den Abschnitt der About-Seite. Der Provisionshinweis bleibt.

## 7. About-Text

**Der heutige Absatz passt nicht zum Schema und ist schon heute unvollständig:**
- Er erklärt die Reihenfolge, nicht die Auswahl der Shops.
- Er sagt, der Marktplatz stehe vorn, wenn das Verlagsbild ein *anderes* Cover zeigt. Im Code steht er auch vorn, wenn kein Bild vorliegt, der Vergleich scheitert, Google nicht antwortet oder nur der Katalog das Cover bestätigt (`usedFirst` in `lib/linkplan.ts`, am 2026-12-29 durchgespielt).
- Die Reihenfolge folgt also nicht nur der ISBN, sondern auch dem Bildvergleich.

**Entwurf, noch nicht freigegeben:**

> The shops shown first cover different ways to get the book: a shop for new books where independent bookshops earn from the sale, a shop whose link opens the page for this ISBN directly, and a marketplace for used books. Preferring independent bookshops is this site’s choice. If the publisher’s current image matches the cover, the shops for new books come first; if it does not, or this could not be confirmed, used copies come first. If the ISBN was issued outside your language area, or there is none, only marketplaces lead.

> Die Shops, die zuerst erscheinen, stehen für verschiedene Wege zum Buch: ein Shop für neue Bücher, an dessen Verkäufen unabhängige Buchhandlungen verdienen, ein Shop, dessen Link direkt die Seite zu dieser ISBN öffnet, und ein Marktplatz für gebrauchte Bücher. Dass unabhängige Buchhandlungen bevorzugt werden, ist eine Entscheidung dieser Seite. Stimmt das aktuelle Bild des Verlags mit dem Cover überein, stehen die Shops für neue Bücher vorn; stimmt es nicht oder ließ es sich nicht bestätigen, das gebrauchte Angebot. Wurde die ISBN außerhalb deines Sprachraums vergeben oder gibt es keine, stehen nur Marktplätze vorn.

Den Satz „Provision spielt keine Rolle“ enthält der Entwurf nicht: Julian will das Thema nicht ansprechen (2026-12-28).

## 8. Umbau nach der Entscheidung

1. `lib/linkplan.ts`: `LEAD` und `CATALOGUE_SHOPS` nach §1, `usedFirst` ändert nur noch die Reihenfolge; Regel 3 und der Kommentar „shops that can pay commission“ werden durch die Kriterien ersetzt. `earningProviders` in `lib/buylinks.ts` ist unbenutzt und entfällt.
2. SPEC §2.4: Tabelle, und Julians Vorrang für provisionsfähige Links (2026-09-09) als aufgehoben markieren. **Solange er dort steht, widerspricht er dem Schema.**
3. Link unter der Reihe, About-Absatz, `lib/i18n/de.ts`.
4. Tests: die Reihe je Markt und Fall; dieselbe Reihe mit und ohne gesetzte Partner-Variablen.
5. Ansehen bei 390 × 844 und 1280 × 800: drei Knöpfe statt zwei. Analyse: keine neue Zahl; der Händleranteil (K3) ist über den Umbau hinweg nicht vergleichbar.

Ein neuer Shop bekommt künftig nur dann einen vorderen Platz, wenn er ein Kriterium besser erfüllt; die Provision wird dabei nicht betrachtet, und der Grund steht hier mit Datum.
