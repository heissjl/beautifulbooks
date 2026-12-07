# X-Reichweite: Ryans „unsexy“-Rezept gegen X' Code geprüft — 2026-12-07

Julian, 2026-12-07: „Für unsere X Reichweite, überlege ob das hier stimmt“ — https://x.com/ryangrowthh/status/2129894438931738801 (7.12.2026, 44,9 k Aufrufe). Gehört zu ROADMAP 5.6c.

**Der Post:** 3–5 Posts/Tag · 3 h Abstand · 30 Kommentare/Tag · 1 Bild/Tag · 1 Quote-Post/Tag · 2–3 Videos/Woche · 1–2 Artikel/Woche · Grok zum Recherchieren, Claude zum Schreiben, Gemini für Bilder · sonntags Analytics · Gewinner wiederverwerten · 90 Tage durchhalten.

## Quellen und ihr Gewicht

- **Code:** `github.com/xai-org/x-algorithm`, Stand des Klons 2026-12-07 (`home-mixer/params/param.rs`, letzter Sync laut Kopfzeile 2026-12-04). Der Code nennt Gewichte auf **vorhergesagte Wahrscheinlichkeiten** einer Handlung, nicht auf Zählungen (Kommentar in `param.rs`). **Repo ≠ Live:** der `vm-ranker` hat eigene Produktionswerte, viele Schalter laufen als Experiment.
- **X' Aussagen:** Musk 2026-07-29 („We haven't [penalized links] for over a year“), Nikita Bier 2026-07-28 an Zuckerberg (Links müssen nicht mehr in die Antwort) — [ppc.land](https://ppc.land/x-drops-year-old-link-penalty-musk-tells-zuckerberg-on-platform/). Änderungsliste der Releases: [keywordseverywhere](https://keywordseverywhere.com/news/social-algorithm-updates/x-algorithm-open-source/).
- **Daten Dritter:** [Buffer, State of Social Media Engagement 2026](https://buffer.com/resources/state-of-social-media-engagement/) (Median-Engagement auf X: Text 3,56 %, Bild 3,40 %, Video 2,96 %, Link 2,25 %; Reichweite je Post sinkt mit höherer Frequenz — plattformübergreifend, nicht X allein; Median nicht-Premium-Konten zuletzt 0 %).
- **Eigene Zahlen:** @buyitscovers am 2026-12-07: **6 Follower**, letzte fünf Posts 6–15 Aufrufe (Profil ohne Login gelesen). Oktober (PLAN-5.6c §1): Antworten in fremden Threads 69 und 93 Aufrufe, Bildpost ohne Link 93 gegen Antwort mit Link 15.

## Die Gewichte, die zählen (home-mixer, 2026-12-04)

| Handlung (vorhergesagt) | Gewicht |
|---|---|
| Link kopieren (teilen) | **20,0** (seit 18.11.) |
| Antwort / Quote | 5,0 / 5,0 |
| Teilen per DM | 5,0 |
| Antwort, wenn Autor und Leser sich gegenseitig folgen | +15 Bonus (seit Juli 2026) |
| Autor folgen | 4,0 |
| Teilen | 2,118 |
| Repost | 1,0 |
| Like | 0,708 |
| Klick / Link öffnen / Foto aufklappen / Verweilen | 0,274 / 0,2 / 0,05 / 0,05 |
| Video-Qualitätsansicht / Video öffnen / Profilklick | 0 / 0 / 0 |
| Nicht interessiert / Stummschalten / Blockieren / Melden | −55,72 / −58,8 / −31,2 / −234 |

Dazu: Posts älter als **48 h** fallen aus „For You“ (`MAX_POST_AGE`). Ein **Kaltstart-Platz** hebt Posts von Autoren mit ≤ 50.000 Followern, die ≤ 2 h alt sind und < 200 Impressionen haben — aber nur, wenn sie schon unter den Kandidaten eines Lesers sind (`author_cold_start.rs`). Die **Autoren-Diversität** im Value-Model ist im veröffentlichten Stand fest abgeschaltet (`enable_author_diversity: false`). Kein Premium-Faktor in den Ranking-Gewichten gefunden. Spam-Regeln erkennen **Antworten mit doppeltem Text** und drosseln sie (`botmaker-rules`, `BBQDuplicateTextReplies…`).

## Behauptung für Behauptung

| Behauptung | Urteil | Begründung | Für buyitscovers |
|---|---|---|---|
| 3–5 Posts/Tag | **Halb.** | Kein Volumenbonus; jeder Post ist ein eigenes Los (Kaltstart-Platz je Post). Aber Füllware erhöht vorhergesagtes „nicht interessiert“ (−55,7), und das lernt das Modell am Autor. Buffer: Reichweite je Post sinkt mit Frequenz. | Engpass ist geprüftes Material (Ausgabe → Druck → Bild, umgang §8). **1 guter Post/Tag** schlägt 4 schnelle. |
| 3 h Abstand | **Erfunden.** | Kein solcher Parameter. Relevant sind 2 h (Kaltstart) und 48 h (Ausschluss). | Egal; Zeitpunkt nach Lesern (US-Abend/EU-Morgen), nicht nach Uhr. |
| 30 Kommentare/Tag | **Richtung stimmt, Zahl nicht.** | Deine Antworten sind Vertrieb, kein Rankingsignal für deine Posts. Sie tragen, weil sie unter großen Posts stehen; Spamregeln für gleichlautende Antworten; „Autor folgen“ (4,0) entsteht dort. | Belegt: Antworten 69–93 Aufrufe gegen 6–15 eigene. **Antwortzettel weiter, 3–5 Antworten mit Bild/Tag, Julians Zeile.** 30 von Hand mit Prüfung ist nicht machbar, automatisiert verboten (PLAN-5.6c §5). |
| 1 Bild/Tag | **Neutral.** | Foto-Aufklappen 0,05; Bilder wirken nur über Like/Teilen/Verweilen. Buffer: Text ≈ Bild auf X. | Bilder sind ohnehin das Produkt. Kein Argument für mehr. |
| 1 Quote-Post/Tag | **Missverstanden.** | Quote = 5,0 gilt, wenn **andere dich** zitieren. Selbst zitieren landet in deiner Zeitleiste — bei 6 Followern bei niemandem. | Antwort statt Quote. |
| 2–3 Videos/Woche | **Für X falsch (Stand Code).** | Video-Gewichte im Home-Mixer 0; Video-Karussell größtenteils aus. Buffer: Video unter Text und Bild. | Kein Video. Karussell-Posts (Bildserien) behalten. |
| 1–2 Artikel/Woche | **Unbelegt.** | Kein Artikel-Gewicht; „Artikel schlagen Threads“ stammt aus Content-Farmen. Verweilen zählt 0,05, die Verweildauer 0,0075. | Nein. |
| Grok/Claude/Gemini | **Kein Rankingthema.** `GrokAnalyzeWeight` = 0. | KI-Bilder widersprächen dem Kern der Seite (echte, belegte Cover); KI-Zeilen hat Julian verworfen (Skill §5, 2026-11-08). | Nur Recherche. |
| Sonntags Analytics, Gewinner wiederverwerten, 90 Tage | **Stimmt, generisch.** | Wiederverwerten ok; X verbietet nur Duplikate über eigene Konten. | Messen über t.co/`?via=` und `/admin/insights`, nicht nur X-Aufrufe. |

## Was der Post auslässt

1. **Teilen schlägt alles:** Link kopieren 20, DM 5 — ein Post, den man jemandem schickt („Choose your aesthetic“, Ausgabenvergleiche eines Buchs), ist das passende Format für die Seite.
2. **Links:** keine ausdrückliche Strafe im Code (Link öffnen 0,2), Musk: seit über einem Jahr keine. Trotzdem bleibt S7 (Link in die Antwort): unsere 93 gegen 15 und Link-Posts neuer Konten landeten im Oktober in „graduated access“.
3. **Premium:** im Code kein Faktor, aber Buffer misst für nicht-Premium-Konten zuletzt einen Median von 0 % Engagement. Ein Monat Premium als Versuch mit Vorher/Nachher-Zahl wäre der einzige Hebel, der nicht Arbeit kostet — **Julians Entscheidung** (Kosten).
4. **Negatives Feedback** ist das teuerste Signal; Masse und Spamantworten kosten mehr, als sie bringen.
5. **Kaltstart:** hebt nur, wer schon Kandidat ist. Mit 6 Followern entscheidet das Einbettungsmodell, ob ein Post überhaupt jemandem vorgeschlagen wird — Antworten in aktiven Bücher-Threads bringen das Konto in diese Nachbarschaft.

**Fazit:** Das Rezept ist für Creator-Konten mit Publikum und Zeit geschrieben. Für @buyitscovers tragen davon nur die Antworten — und die macht der Antwortzettel schon. Ändern: Posts aufs Geteilt-werden bauen, kein Video, keine Artikel, keine KI-Bilder, Link unten; offen ist ein Premium-Versuch.

## Nachtrag: was ein Monat Premium ändern würde (Julian, 2026-12-07: „Was könnte sich mit einem Monat pro ändern?“)

**Was X selbst zusagt** ([help.x.com/using-x/x-premium](https://help.x.com/da/using-x/x-premium)): Basic (ab 3 $/Monat) „reply prioritization“, Premium „larger reply prioritization“ plus blauer Haken nach Prüfung, Premium+ „largest“. Sonst: längere Posts, Bearbeiten, Media Studio (Planen), weniger Werbung. Antrag auf Creator-Einnahmen ab Premium — mit 6 Followern ohne Belang. „Grok Bot“ (aus Ryans Rezept) gibt es nur in Premium+.

**Was der Code zeigt:** Im „For You“-Ranking (Home-Mixer) kein Premium-Faktor. Aber das Ranking der **Antworten unter einem Post** bekommt als Merkmal `author_verified` (`phoenix/…/recsys.proto`, `ReplyCandidateFeatures`, neben Negativ-Feedback, `fav_by_root_author`, `focal_author_follows_author`). Der Reply-Ranker selbst ist nicht veröffentlicht; Stärke unbekannt.

**Was das für @buyitscovers heißt:** Premium wirkt genau auf den einen Kanal, der bei uns trägt — Antworten unter großen Bücher-Posts. Sie rutschen im Thread nach oben, wo gelesen wird. Auf die eigenen Posts (6 Follower) wirkt es nach Code nicht; Buffers 0 % Median für nicht-Premium-Konten ist eine Korrelation (aktive Konten kaufen eher Premium), kein Beleg für einen Faktor. Realistisch: mehr Aufrufe je Antwort, mehr Profilbesuche, ein paar Follower; keine Wende bei den eigenen Posts.

**Versuch, wenn Julian will:** Premium (nicht Basic: der Haken ist vermutlich das Merkmal `author_verified`, [V]), vier Wochen, gleiche Zahl Antworten wie vorher. Maß: Median-Aufrufe je Antwort gegen die Ausgangswerte (Oktober–November: 15–93), Profilbesuche und t.co-Besuche in `/admin/insights`. Unter dem Doppelten: kündigen.

## Nachtrag 2: Massis Antwort-Thread, was davon in den Antwortzettel gehört (Julian, 2026-12-07: „Schau welche Tipps wie hieraus noch für die x und bsky Antwortzettel nutzen können“)

**Der Thread:** https://x.com/massi_corveth/status/2129939407440605489 (7.12.2026, 93,4 k Aufrufe). Behauptet 45 → 1.143 Follower in vier Tagen mit ~1.000 Antworten, gepostet von Hand; Claude Code in der Cloud sucht über treg.to (bezahlter Drittanbieter für X-Suche, als MCP) Posts unter 30 min in der Nische, gibt 10 Links mit Zahlen und Entwurf; Regeln: unter 12 Wörtern, über die anderen, keine KI-Merkmale (Wikipedias „Signs of AI writing“), nie zweimal dasselbe Konto, auf Antworten antworten; Formate finden über Aufrufe ÷ Follower; „reply jail“ nach ~300 Antworten am Tag. **Der letzte Beitrag ist Werbung für treg.to**; die Followerzahl ist nicht nachprüfbar, und in der Growth-Nische folgen sich Antwort-Konten gegenseitig — das überträgt sich nicht auf Bücher.

**Was der Code dazu sagt:** Die Merkmale des Reply-Rankers (`ReplyCandidateFeatures` in `recsys.proto`) sind Negativ-Feedback, Grox-Score, `author_verified`, **`fav_by_root_author`** (der Autor des Posts hat die Antwort geliked) und **`focal_author_follows_author`** (er folgt dem Antwortenden). „Kleine und mittlere Konten antworten zurück“ ist also nicht nur Höflichkeit: ein Like des Posters hebt die Antwort im Thread.

| Tipp | Übernehmen? | Wie im Zettel |
|---|---|---|
| Frische Posts, unter 30 min | **Ja, für X — aber nur mit Vorrat.** Heute: 72-h-Fenster, Prüfung nach §4 dauert je Eintrag Viertelstunden, der Post ist dann durch. | Einen **Vorrat geprüfter Bilder mit Unterschrift** für die Bücher und Reihen anlegen, die in Hauls immer wieder liegen (Le Guin, Dick, Penguin Modern Classics, Masterworks, NYRB …). Dann ist eine Antwort auf einen frischen Post ein Griff in den Vorrat statt einer neuen Prüfung. Bluesky lebt 24–48 h, dort bleibt das Fenster. |
| Kleine und mittlere Konten zuerst | **Ja.** Code-Beleg oben; unsere besten Treffer waren genau solche (maddis_books, 3 k Aufrufe). | Kandidaten-Reihenfolge: Poster mit 500–20.000 Followern und Aufrufen über ihrem Schnitt vor großen Konten; große nur bei laufendem Format. |
| Aufrufe ÷ Follower, um Formate zu finden | **Ja.** Billig und besser als Likes allein. | Spalte `views/followers` in der X-Liste, `likes/followers` in `zettel_bsky.py`; das Format der Woche steht im Befund des Zettels. |
| Auf Antworten antworten | **Ja.** Jede Antwort an uns ist ein Gespräch unter einem fremden Post. | Neuer Schritt: vor dem Zettel die Antworten an @buyitscovers / buyitscovers.com seit dem letzten Lauf lesen, je eine Zeile Fakten, Julian schreibt. |
| Nie zweimal dasselbe Konto | Schon Regel (§3). | — |
| Über sie, nicht über mich; unter 12 Wörtern | **Teilweise.** Unsere Unterschrift beschreibt das Bild und darf nichts über das Exemplar des Posters sagen (§5) — das bleibt, weil sie geprüft sein muss. Der Bezug auf den Poster ist Julians Zeile. | Unterschrift unter 15 Wörter halten; in den Fakten „worauf du dich beziehen kannst“ nennen (ihr Cover ist die erste Kachel). |
| Keine KI-Merkmale | Schon Regel (§5). | Wikipedias „Signs of AI writing“ als Prüfliste in §5 verlinken. |
| 1.000 Antworten in 4 Tagen | **Nein.** | Jede Antwort trägt ein Bild und eine geprüfte Zeile; bei Masse greifen Spamregeln (gleichlautende Antworten) und das Negativ-Feedback (−55,7) — für ein Konto, dessen Kern „belegt“ ist, das falsche Risiko. 5–10 am Tag ist die Obergrenze, die sich von Hand prüfen lässt. |
| treg.to für die X-Suche | **Nicht jetzt.** Neuer Drittanbieter mit Konto und Zahlung (Julians Entscheidung), Datenherkunft und X-Bedingungen ungeprüft. | Wenn der Zettel ohne Julians Chrome laufen soll: die offizielle X-API, Lesen laut Recherche vom 17.10. 0,005 $ je Abruf — gleicher Nutzen, kein Dritter. |
