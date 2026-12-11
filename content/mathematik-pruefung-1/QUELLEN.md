# Quellen und Faktenbasis: Mathematik Prüfung 1 (FMS 1A, Zahlenmengen und lineare Funktionen)

Material liegt lokal unter `material/mathematik/p1/` (gitignored, urheberrechtlich geschützt, nie committen):
zwei Skripte als OneNote-PDF (je eine sehr lange Seite, gerendert in `seiten/s1-*.jpg` «Lineare Funktionen»
und `seiten/s2-*.jpg` «Zahlenmengen») und die Probeprüfung mit Musterlösung (`seiten/ml-*.jpg`). Die wörtlichen
Transkripte (`transkript-s2a.md`, `-s2b.md`, `-s1a.md`, `-s1b.md`, `-musterloesung.md`) sind die Faktenbasis für alle
Teile und bleiben lokal. Aufgaben aus den Skripten nicht wörtlich übernehmen, sondern gleichartige mit anderen
Zahlen bauen.

| Quelle | Inhalt |
| --- | --- |
| Skript Zahlenmengen | Kap. 1 ℕ, ℕ₀, ℤ, Zahlengerade, Abgeschlossenheit · Kap. 2 ℚ, Erweitern/Kürzen, Hauptnenner (Primfaktoren), Bruchrechnen mit Vorzeichen, gemischte Zahlen, Doppelbrüche, Fehler finden · Kap. 3 abbrechende/periodische Dezimalzahlen, schriftliche Division, Kommaverschiebe-Trick · Kap. 4 irrationale Zahlen, ℝ, Mengenbild, «jede/manche/keine», Dichtheit · Kap. 5 Widerspruchsbeweis √2 · Kap. 6 Heron-Verfahren · Formelsammlung, Probetest, Lösungen |
| Skript Lineare Funktionen | Kap. 1 direkte Proportionalität (vier Merkmale, y = m·x) · Kap. 2 lineare Funktionen f(x) = m·x + q · Kap. 3 Geraden zeichnen, Lage, Punktprobe, Sonderfälle · Kap. 4 Geradengleichungen (zwei Punkte, parallel, orthogonal) · Kap. 5 Nullstelle, Schnittpunkte, Tarife · Kap. 6 gleichförmige Bewegungen · Formelsammlung, Probetest, Lösungen |
| Probeprüfung mit Musterlösung | 6 Aufgaben, 60 P: 1 Zahlenmengen (Z1, Z4) 9 P · 2 Bruchrechnen (Z2) 10 P · 3 Dezimalzahlen und Brüche (Z3) 8 P · 4 Proportionalität und lineare Funktion (L1–3, L5) 10 P · 5 Geradengleichungen und Schnittpunkt (L4, L5) 10 P · 6 Anwendungen (L2, L5, L6) 13 P. Note = 5·P/60 + 1 |

## Festlegungen (verbindlich für Lernzettel, Fragen und Kurzfassung)

- **Schreibweisen wie im Material:** Dezimalkomma (0,36), Punkte als P(3|5), Funktionen als f(x) = m·x + q bzw.
  y = m·x + q, Malpunkt «·», Minuszeichen «−» in Texten, Mengen ℕ, ℕ₀, ℤ, ℚ, ℝ mit ⊂, ∈, ∉. Periodenstrich mit
  kombinierendem Überstrich (U+0305) über jeder Periodenziffer: 0,2̅4̅ (rein periodisch), 0,26̅ (gemischt periodisch);
  im Fliesstext zusätzlich in Worten («Periode 24»), weil der Strich auf kleinen Bildschirmen schwer lesbar ist.
- **Begriffe der Lehrperson:** Hauptnenner, gleichnamig machen, Kehrwert, gemischte Zahl, Doppelbruch, abbrechend,
  rein/gemischt periodisch, Vorperiode, Periode, Kommaverschiebe-Trick, abgeschlossen bezüglich …, Gegenbeispiel,
  ℚ ist dicht, Steigung m, y-Achsenabschnitt q, Steigungsdreieck, Steigungsformel m = (y₂ − y₁)/(x₂ − x₁),
  Punktprobe, Nullstelle x₀, gleichsetzen, Schnittpunkt S, parallel (gleiche Steigung), orthogonal (m₁·m₂ = −1,
  «Kehrwert bilden, Vorzeichen wechseln»), Antwortsatz, Kontrolle.
- **Bewertung wie in der Prüfung:** Ergebnisse vollständig gekürzt; periodische Dezimalzahlen nur mit gezeigtem Trick
  (100x − x bzw. 100x − 10x); Teilpunkte pro Schritt; Antwortsatz bei Sachaufgaben. Musterlösungen der offenen
  Fragen zeigen den Rechenweg Zeile für Zeile mit kurzer Begründung rechts (wie die Musterlösung).
- **Taschenrechner:** nicht festgelegt → alle Rechnungen ohne Taschenrechner lösbar (kleine Zahlen, kürzbare Brüche).
  Heron-Verfahren nur mit 1–2 Schritten und einfachen Brüchen.
- **Kapitel Z5 (√2 irrational) und Z6 (Heron)** sind nicht Teil der Probeprüfung → je ca. 10–12 Fragen, eher Verständnis.

## Technische Regeln der App (wichtig für Fragen)

- **`zahl`-Fragen** lesen Brüche («3/4», «−11/24»), gemischte Zahlen («1 5/12»), Dezimalkomma und Minus. Bei
  Bruch-Ergebnissen `richtig` als Dezimalwert auf 6 Stellen (−11/24 → −0.458333) mit `toleranz` 0.0005 und im
  Fragetext sagen, in welcher Form eingegeben werden soll («als gekürzten Bruch, z. B. 3/4»). Die App zeigt die
  Lösung als Dezimalzahl an → die `erklaerung` beginnt deshalb immer mit dem exakten Ergebnis als Bruch.
  Ganze Zahlen und abbrechende Dezimalzahlen exakt (toleranz 0 bzw. passend klein). Bei Ablesen aus Graphen
  Toleranz einer halben Gittereinheit.
- **`kurzantwort` vergleicht ohne Sonder- und Rechenzeichen** («y = 2x + 3» und «y = 2x − 3» werden gleich, «−5» = «5»,
  «√2» = «2»). Deshalb kurzantwort NUR für Wörter/Fachbegriffe (Hauptnenner, Kehrwert, Nullstelle, irrational …),
  nie für Gleichungen, Vorzeichen, Brüche oder Wurzeln. Gleichungen → `einfachwahl` mit plausiblen Distraktoren
  (Vorzeichenfehler, m und q vertauscht, Kehrwert ohne Vorzeichenwechsel) oder `offen` mit Musterlösung.
- Koordinaten eines Punkts → zwei `zahl`-Fragen sind unschön; besser einfachwahl mit Punkten oder eine `zahl`-Frage
  für eine Koordinate.
- Abbildungen (SVG) in `public/bilder/mathematik/`: Koordinatensysteme mit Gitter, Achsen x/y mit Pfeilen, ganzzahlige
  Beschriftung, Geraden in klaren Farben, Punkte mit Namen; Zahlengerade; Mengenbild ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ; Steigungsdreieck.
