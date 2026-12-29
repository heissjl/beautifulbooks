# Rechtliche Pflichten im Shop-Modus: Banner, Kennzeichnung, Gewerbe, Urheberrecht, Sammlungen

Stand: 2026-12-28, Recherche von Claude auf Julians Frage („checke unverbindlich rechtlich, ob ich noch ein banner oder andere anforderungen brauche“, dann „erweitere auch ob es sonst noch andere rechtliche pflichten gibt in D“). **Keine Rechtsberatung.** Ergänzt [recht-hobbyseite.md](recht-hobbyseite.md) (2026-09-08), das für den Hobby-Modus geschrieben ist; wo beide sich widersprechen, gilt für den Shop-Modus dieses Dokument. Umsetzung: ROADMAP 4.14.

Verträge, Behördenpapiere und Urteile wurden über ein Lesewerkzeug ausgewertet, das zusammenfasst; vor einem Schriftsatz oder einer Zusage an Dritte ist der Wortlaut nachzulesen. Aussagen ohne Link sind Einschätzung.

## 1. Ergebnis

| Frage | Antwort | Sicherheit |
|---|---|---|
| Banner auf der ganzen Seite? | Die Seite selbst setzt kein Cookie, das eines braucht | für Cookies klar, für die Besucherzählung strittig (§ 2.3) |
| Awin-Links (Waterstones, genialokal) | brauchen eine Einwilligung vor dem Awin-Cookie; bei der Prüfung meldete jeder Link Awin stillschweigend, sie liege vor (Abhilfe: § 2.1) | vertraglich klar |
| Provisionshinweis | da und ausreichend nah am Link; er sagt nicht, *welche* Links gemeint sind | gut vertretbar |
| Gewerbeanmeldung | Pflicht ab Beginn, keine Ausnahme für wenige Besucher | klar, Randstreit um Bagatelle |
| Impressum | Angaben vollständig; „private Seite“ passt nicht mehr | Angaben klar, Satz riskant |
| Cover und Klappentexte | keine Lizenz; der Shop-Modus verschlechtert die Lage | größtes Kostenrisiko |
| Sammlungen der Leser | DSA-Pflichten für Hosting, Meldeweg genügt nicht | wahrscheinlich anwendbar |
| Barrierefreiheit (BFSG) | trifft nicht zu | gut vertretbar |

## 2. Banner

### 2.1 Awin: der Vertrag verlangt eine Einwilligung

- Awins [GDPR-Annex](https://www.awin.com/docs.awin.com/Legal/Publisher+Terms/2023/DE+GDPR+Annex.pdf) Ziffer 2.2 verpflichtet den Publisher, für Cookies, die Awin nach einem Klick zuweist, vorher eine Einwilligung einzuholen; Ziffer 2.3 verlangt Nachweise binnen 14 Tagen, Ziffer 2.5.4 einen Link auf Awins Datenschutzerklärung. **Der Link fehlt heute.** Nicht geprüft: ob für Julians Konto eine neuere Fassung des Annex gilt.
- Awin schreibt dasselbe zum [TDDDG](https://www.awin.com/gb/compliance-and-regulations/tdddg-impact-on-affiliate-tracking) und nennt eine Ausnahme nur für Cashback- und Bonusseiten ([Publisher-FAQ](https://success.awin.com/articles/en_US/Knowledge/Cookie-Consent-Publisher-FAQs)).
- **Technisch:** Ein Link trägt `cons=1` (Einwilligung) oder `cons=0` (keine). Fehlt der Parameter, geht Awin von einer Einwilligung aus. Bei `cons=0` setzt Awin kein Cookie und reicht keine Klick-Kennung an den Shop weiter ([Consent Signals](https://help.awin.com/developers/docs/consent-framework-for-partners)). `viaAwin` in `lib/buylinks.ts` setzt keinen Parameter. Die Seite erklärt Awin also bei jedem Klick etwas Unzutreffendes.

**Außerhalb des Vertrags ist die Lage offener.** § 25 TDDDG trifft den, der im Gerät speichert, und das ist Awin. Ein [Fachbeitrag](https://www.dr-datenschutz.de/affiliate-marketing-mit-dem-datenschutz-in-einklang-bringen/) hält für möglich, dass ein bloßer Textlink kein Banner braucht, sieht aber eine gemeinsame Verantwortlichkeit nach Art. 26 DSGVO als wahrscheinlich. Der [BVDW](https://www.bvdw.org/wp-content/uploads/2023/08/211213_OH_Rechtliche_Grundlagen_AM.pdf) erwartet die Einwilligung beim Publisher und ohne sie einen Link, der kein Cookie setzt.

| Weg | Folge |
|---|---|
| (a) `cons=0` an jeden Awin-Link | sauber ohne Banner; Awin kann einen Kauf wohl nicht mehr zuordnen, also voraussichtlich keine Provision von Waterstones und genialokal (Schluss aus Awins Beschreibung, nicht bestätigt) |
| (b) Frage beim Klick, „mit“ oder „ohne“ Awin-Cookie | Provision bei Zustimmung, kein Banner auf der Seite; braucht gleichwertige Knöpfe, Widerruf und einen Nachweis (Ziffer 2.3) |
| (c) Banner auf der ganzen Seite | üblich, hier unverhältnismäßig: gefragt würden alle für zwei Shops |
| (d) so lassen | Vertragsverstoß gegenüber Awin, dazu das Datenschutzrisiko |

**Empfehlung war:** jetzt (a), (b) erst, wenn echte Leser dort klicken. **Entschieden hat Julian (b)** (2026-12-28). Gebaut als eigene Seite `/leave` vor dem Shop (`lib/networkchoice.ts`): zwei gleich aussehende Knöpfe; „Ja“ führt mit `cons=1` zu Awin, „Nein“ direkt zum Shop, ohne Awin zu berühren. Ohne Antwort geht nichts an Awin, und der Link selbst trägt `cons=0`. Die Antwort gilt für einen Klick.

**Was (b) offen lässt:** Die Seite speichert keinen Nachweis je Einwilligung; belegen kann sie nur, wie gefragt wird. Ob das für Ziffer 2.3 reicht, ist ungeklärt. Der Widerruf besteht darin, Awins Cookies im Browser zu löschen, weil die Seite selbst nichts hat, was sie zurücknehmen könnte. Julian sieht sich den Punkt noch einmal genauer an (ROADMAP 4.14).

### 2.2 Bookshop.org

Der Link führt direkt zum Shop, ohne Netzwerk dazwischen; Cookies setzt der Shop auf seiner eigenen Seite. In der gelesenen [Hilfeseite](https://support.bookshop.org/en/support/solutions/articles/65000168990-if-i-m-an-affiliate-do-i-have-to-disclose-that-on-my-website-newsletter-or-social-media-posts-) steht nur die Pflicht zum Provisionshinweis. Die vollständigen Programmbedingungen wurden nicht gelesen.

### 2.3 Besucherzählung: strittig

`recht-hobbyseite.md` §3.2 sagt, § 25 TDDDG greife nicht, weil nichts gespeichert werde. **Das ist zu sicher formuliert.** Die Vorschrift erfasst auch das *Auslesen*:

- Die [DSK](https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf) sieht einen Zugriff, wenn JavaScript aktiv Eigenschaften des Geräts ausliest (Rz. 24); Reichweitenmessung gehört nicht von selbst zum Basisdienst (Rz. 77).
- Der [EDSA](https://edpb.europa.eu:443/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf) fasst es weiter: auch Code, der den Browser Angaben senden lässt (Rz. 33), und Tracking-Links, ausdrücklich im Affiliate-Marketing (Rz. 49). Ob eine Ausnahme greift, lässt er offen. Die Leitlinien sind kein Gesetz.

Für die Seite spricht: keine Kennung, kein Wiedererkennen über Tage, Tagessummen. Dagegen: Vercels Skript und das eigene Signal lesen die Herkunftsseite im Browser und senden sie oder eine Klasse davon. Das Warten auf die erste Berührung (2.18t) bleibt im Arbeitsspeicher der Seite und ändert daran wenig. **Einschätzung:** kleines Risiko, kein Banner nötig, aber nicht behaupten, es sei geklärt. Die sichere Alternative ist Zählen nur auf dem Server.

**Digital Omnibus:** ändert heute nichts. Der Rat hat im Oktober 2026 sein Mandat beschlossen, das Parlament noch keine Position ([Stand November 2026](https://racoonmedia.de/ratgeber/digital-omnibus-dsgvo-cookies-ratsmandat/)).

## 3. Weitere Pflichten

### 3.1 Gewerbe und Steuer: Pflicht

Die Anmeldung nach § 14 GewO muss vor Beginn erfolgen, Bußgeld bis 1.000 € ([IHK Hannover](https://www.ihk.de/hannover/hauptnavigation/recht/gewerberecht/neuer-inhalt1x1-des-gewerberechts/wissenswertes-zur-gewerbean-ab-und-ummeldung-5186734)). Maßstab ist die Absicht, Gewinn zu erzielen, nicht die Zahl der Besucher. Wer angenommene Partnerprogramme scharf schaltet, hat diese Absicht dokumentiert. Das Argument „Bagatelle“ gibt es, es trägt hier schwach. Unabhängig davon laufen seit dem 2026-12-28 die Fristen aus der [Anleitung](guides/gewerbe-anmeldung.md): Berufsgenossenschaft eine Woche, Fragebogen beim Finanzamt ein Monat, also bis 4. und 28. Januar 2027. Auch die Umsatzsteuer auf Auslandsabos (§ 13b UStG) hängt an der Unternehmereigenschaft.

### 3.2 Impressum

Name, Anschrift und E-Mail genügen [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html); USt-IdNr. oder W-IdNr. erst, wenn vorhanden. Fehlende Angaben kosten bis 50.000 € ([§ 33 DDG](https://www.gesetze-im-internet.de/ddg/__33.html)).

**„Dies ist eine private Seite“ sollte weg.** Nr. 22 im [Anhang zum UWG](https://www.gesetze-im-internet.de/uwg_2004/anhang.html) verbietet den Eindruck, ein Unternehmer handle nicht geschäftlich. Der Provisionssatz dahinter mildert das, der Widerspruch bleibt. Vorschlag: „Diese Seite wird von einer Einzelperson betrieben; einige ihrer Shop-Links bringen ihr eine kleine Provision.“

**§ 18 Abs. 2 MStV:** Die thematischen Sammlungen mit eigenen Texten können journalistisch-redaktionell sein. Eine Zeile „Verantwortlich nach § 18 Abs. 2 MStV: Name, Anschrift“ beendet die Frage. Empfehlung, keine klare Pflicht.

### 3.3 Werbekennzeichnung

[§ 6 Abs. 1 DDG](https://www.gesetze-im-internet.de/ddg/__6.html) und § 5a Abs. 4 UWG verlangen, dass der kommerzielle Zweck erkennbar ist. Das OLG Köln ließ ein Einkaufswagen-Symbol ohne Erklärung nicht genügen ([6 W 102/20](https://ohn.haendlerbund.de/recht/urteile-entscheidungen/134234-affiliate-link-kennzeichnung-einkaufswagen-symbol)). Der Satz unter den Kauflinks erklärt die Provision im Klartext und steht dort, wo geklickt wird. **Lücke:** „Einige dieser Links“ sagt nicht, welche. Ein Sternchen an den verdienenden Knöpfen schließt sie.

**Reihenfolge der Shops:** Julian will den Einfluss der Provision auf die Auswahl der vorderen Shops nicht ansprechen (2026-12-28); der Satz „An ihrer Reihenfolge ändert es nichts“ ist deshalb gestrichen. Damit ist eine womöglich falsche Aussage weg, die Frage nach einer Pflicht zur Angabe aber nicht:

- [§ 5b Abs. 2 UWG](https://www.gesetze-im-internet.de/uwg_2004/__5b.html) verlangt die Hauptparameter eines Rankings von jedem Unternehmer, bei dem Verbraucher nach Waren *verschiedener Anbieter* suchen können, auch wenn anderswo gekauft wird. Laut [Omsels](https://www.omsels.info/die-verbote-oder-was-darf-ich-nicht/%C2%A7%C2%A7-5a-5b-uwg-informationspflichten/%C2%A7-5a-abs-1-uwg-wesentliche-informationspflichten/ranking-%C2%A7-5b-abs-2-uwg) fallen Vergleichsportale darunter, und eine Provision kann ein solcher Parameter sein.
- **Dagegen:** Gesucht wird hier ein Buch, kein Angebot. Die Shop-Links sind Vorlagen aus der ISBN, ohne Preis, Bestand oder Trefferliste. **Dafür:** Ranking ist jede vom Unternehmer veranlasste relative Hervorhebung ([§ 2 UWG](https://www.gesetze-im-internet.de/uwg_2004/__2.html)), und vorn stehende Shops sind hervorgehoben.
- Der BGH hielt schon vor dieser Regel den Hinweis für nötig, dass ein Preisportal nur Anbieter aufnimmt, die Provision zahlen ([I ZR 55/16](https://www.beck-aktuell.de/heute-im-recht/rechtsprechung/bgh-betreiber-eines-preisvergleichsportals-muss-auf-provisionspflicht-der-beim-vergleich-beruecksichtigten-anbieter-hinweisen-2017-04-27)). Hier stehen auch Shops ohne Provision, der Fall liegt also günstiger.
- Belegt ist der Einfluss im eigenen Repository: SPEC §2.4 gibt einem provisionsfähigen Link auf genau diese Ausgabe den Vorrang (Julian, 2026-09-09).

**Einschätzung:** Anwendung offen, eher nicht als eindeutig ja; ein Urteil zu einer Seite wie dieser habe ich nicht gefunden. Weglassen beseitigt das Risiko nicht, weil es gerade um eine unterlassene Angabe ginge. Sauber wären ein kurzer Satz, wonach die Shops geordnet sind, oder vordere Shops, die ohne Blick auf die Provision gewählt werden. **Berichtigt 2026-12-29:** Das Zweite allein genügt nicht. Gilt § 5b Abs. 2, sind die Hauptparameter auch ohne Provision anzugeben ([PLAN-4.15 §6](plans/PLAN-4.15-shop-auswahl.md)).

**Pins und Posts:** Das OLG München verlangt für Vorschauen auf einen Beitrag mit Affiliate-Links eine Kennzeichnung ([29 U 2633/24 e, 30.10.2025](https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2025-N-38058?hl=true)), ließ aber offen, ob das auch gilt, wenn die Links selbst ausreichend gekennzeichnet sind. Es ging um ein Medienportal. Übertragbar ist es am ehesten auf Pins, die auf Buchseiten mit Kauflinks führen; ein kurzer Hinweis in den Profilen ist billig.

### 3.4 Urheberrecht: das größte Kostenrisiko

- Ein Buchcover ist in der Regel geschützt. Erschöpfung und Zitatrecht helfen laut [WBS](https://www.wbs.legal/it-und-internet-recht/verwendung-der-fotografie-eines-buchcovers-im-rahmen-einer-buchrezension-ohne-zustimmung-des-urhebers-14143/) (2012) meist nicht, und eine Analogie zu § 58 UrhG kommt nur ohne Einnahmen in Betracht. Dass ein Katalog das Bild zeigt, ist keine Lizenz. **Ein Urteil zu einer Cover-Suche mit Partnerlinks habe ich nicht gefunden.**
- Die Seite liefert die Cover über `/img` selbst aus. Sie kann sich also nicht darauf berufen, fremde Bilder nur einzubetten.
- **Neu durch den Shop-Modus:** Die Deckelung der Abmahnkosten (Gegenstandswert 1.000 €) gilt nur für natürliche Personen, die das Werk nicht gewerblich nutzen ([§ 97a Abs. 3 UrhG](https://www.gesetze-im-internet.de/urhg/__97a.html)). Mit Provision fällt dieser Schutz wahrscheinlich weg.
- **Klappentexte** können eigene Sprachwerke sein. Die Buchseite zeigt sie aus Google Books und Open Library (bis sechs Zeilen sichtbar).
- **Pins** sind weitere Kopien auf fremden Plattformen, oft weiter weg vom Kauflink.
- Praktisch dürften Verlage selten gegen Seiten vorgehen, die ihre Bücher zeigen; das ist eine Vermutung. Eher melden sich Illustratoren, Fotografen oder deren Bildagenturen. Es hilft: schnelles Entfernen auf Zuruf (2.18k, vorhanden), keine Cover-Drucke, bei Pins Verlage mit Freigabe bevorzugen. Entfernen beseitigt Ansprüche für die Vergangenheit nicht.

### 3.5 Sammlungen der Leser: DSA

Öffentliche Sammlungen mit Titel, Name und Text sind gespeicherte Nutzerinhalte, die Seite ist dafür Hostingdienst. [Art. 19](https://lxgesetze.de/dsa/19) befreit Kleinstunternehmen nur von den Zusatzpflichten für Plattformen, nicht von den Hosting-Pflichten. Rein private, unentgeltliche Angebote können ganz herausfallen ([Plutte](https://www.ra-plutte.de/dsa/)); mit Provisionen ist das schwerer zu vertreten.

- **Meldeweg ([Art. 16](https://lxgesetze.de/dsa/16)):** Der Knopf „Report this collection“ antwortet jedem ohne eigene Sammlung mit einer Absage und dem Verweis auf das Impressum. Eine Begründung oder Adresse lässt sich nicht angeben, eine Empfangsbestätigung gibt es nicht. Billigste Lösung: daneben ein Link „Rechtswidrigen Inhalt melden“ als Mail mit vorausgefülltem Betreff, Adresse der Sammlung und Grund.
- **Kontaktstelle (Art. 11, 12):** ein Satz im Impressum mit E-Mail und Sprachen.
- **Regeln (Art. 14):** drei Sätze, was in Sammlungen nicht erlaubt ist und dass nach fünf Meldungen automatisch ausgeblendet wird.
- **Begründung (Art. 17):** Wer ausblendet, sagt dem Ersteller warum. Der Hinweis auf der eigenen Sammlung tut das für Meldungen teilweise.

### 3.6 Datenschutz neben dem Banner

Die Fehler im Text (Cover angeblich direkt von Open Library, „vier Dinge“ im Browser, „keine Formulare“) korrigiert der Thread zur Datenschutzseite. Zusätzlich:

- **Verarbeitungsverzeichnis (Art. 30 DSGVO):** wohl nötig, weil laufend verarbeitet wird. Die Tabelle in `recht-hobbyseite.md` §3.2 ist fast eines; es fehlen Foto, Sammlungen, Löschfristen.
- **Auftragsverarbeitung (Art. 28):** Vercel ist durch Pro abgedeckt (0.12). Für Redis und Anthropic nicht geprüft.

### 3.7 Was nicht zutrifft

- **BFSG:** erfasst Seiten, auf denen Verbraucher einen Vertrag schließen; Seiten ohne Bestellfunktion nicht ([IT-Recht Kanzlei](https://www.it-recht-kanzlei.de/barrierefreit-online-medien-uebersicht.html)). Zudem sind Dienstleister unter zehn Beschäftigten und bis 2 Mio. € ausgenommen.
- **AGB, Widerrufsbelehrung, Preisangaben, Verpackungsregister:** hängen am eigenen Verkauf. Die Seite verkauft nichts und zeigt keine Preise.
- **Verbraucherschlichtung (§ 36 VSBG):** erst ab elf Beschäftigten.
- **Buchpreisbindung:** bindet Verkäufer; für die Seite zählt nur genialokals Verbot, Provision weiterzugeben ([Programmnotiz](guides/affiliate-programme.md)).

## 4. Reihenfolge

Stand 2026-12-29: 1, 2, 4, 5 und 6 sind gebaut und von Julian freigegeben; 3 ist offen.

1. Awin-Links: `cons=0` (Julian entscheidet zwischen (a) und (b)).
2. Datenschutzseite: „kein Tracking“ und „braucht kein Banner“ streichen, Link auf Awins Erklärung.
3. Gewerbe anmelden, Fragebogen bis 28. Januar (Julian).
4. Impressum: „private Seite“ ersetzen, Kontaktstelle und § 18 Abs. 2 MStV ergänzen.
5. Sammlungen: Meldelink und kurze Regeln.
6. Sternchen an den verdienenden Links.

Für eine Anwältin lohnen sich zwei Fragen: Cover und Klappentexte mit Provision, und ob die Besucherzählung ohne Einwilligung trägt.
