# SVG-Konvertierung der ILR-Bilder — Fortschritt

Stand: 2026-12-11 (abends) · Arbeitsdatei für die nächste Session

Diese Datei hält den Stand der Neuzeichnung der Fragenbilder als Vektorgrafiken (SVG) fest.
**Nicht versioniert relevant für die App** — reine Arbeitsnotiz.

---

## 1. Kurzstatus

- **Alle 92 `figure.svg` + alle Antwort-Bilder** sind gezeichnet: 92 figure + 124 Antwort
  (117 `a/b/c/d` + 7 `stem`, inkl. `q189/stem.svg`) ⇒ **216 SVG**.
- **Review durch Gilles abgeschlossen** (jedes Bild mindestens einmal geprüft). Der aktuelle
  Stand pro Frage: **`review-tabelle.md`** (Spalten: Frage · Antwort · Status · Umsetzung ·
  Rückmeldung/to-do). Statusschlüssel: ✅ Fertig (52) · 🔧 Umgesetzt, erneute Prüfung nötig (39) ·
  ⏸ Zurückgestellt (127; wird später von Gilles angeschaut).
- **Alle Korrekturrunden sind eingearbeitet** (Symbolik, Spulen, Transistoren, Zener-/Gleichrichter-
  dioden, f0, Filter-/Blockdiagramme nach den gelernten Regeln — siehe Abschnitt 8).
- **Nicht angefasst** (bewusst): die Originale `figure.png`/`a.png`…/`question.png`, alle JSON-Dateien
  und der Quellcode.

---

## 2. Konventionen (einheitlicher Stil aller Dateien)

- `<svg … viewBox="0 0 W H" width="W" height="H">` — W/H = Pixelgröße des Originals.
- Transparenter Hintergrund (kein Hintergrund-Rechteck).
- `<title>` mit kurzer deutscher Beschreibung (Barrierefreiheit).
- Fester `<style>`-Block in jeder Datei:
  ```
  .wire{fill:none;stroke:#000;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  .res {fill:#fff;stroke:#000;stroke-width:3}
  .lbl {font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:20px;fill:#000}
  .dot {fill:#000}
  .term{fill:#fff;stroke:#000;stroke-width:3}
  .arr {fill:#000;stroke:none}
  ```
- Widerstände: IEC-Rechteck; Anschlussklemmen: offene Kreise; Knotenpunkte: gefüllte Kreise.
- **Ausschnitt-Ränder** (schwarze Linien am Bildrand aus dem PDF-Crop) werden **weggelassen**.
- Dateinamen: `figure.svg` bzw. `a.svg`, `b.svg`, `c.svg`, `d.svg`, `stem.svg` — jeweils neben dem PNG.

### Wichtiger Hinweis: `font-size="…"` wirkt NICHT
Die CSS-Klasse `.lbl{font-size:20px}` hat eine höhere Priorität als das SVG-Präsentationsattribut
`font-size="…"`. Text, der eine andere Größe braucht, wurde daher mit **`style="font-size:Npx"`**
versehen (Klasse `.lbl` bleibt gesetzt). **Korrigiert am 2026-12-11** — sowohl in den neuen
Antwort-SVGs als auch in den 17 betroffenen `figure.svg` (q048, q200, q204, q205, q207, q208,
q209, q210, q223, q286, q288, q290, q303, q337, q402, q405, q406). Ohne die Korrektur wurden
Beschriftungen fälschlich mit 20 px gerendert (z. B. in q200 deutlich zu groß und überlappend).

---

## 3. Dateien ansehen (Vorschau)

Im Ordner `preview/` (per `.gitignore` ausgeschlossen). Neu erzeugbar mit
`python3 preview/gen.py`:

| Datei | Inhalt |
|---|---|
| `preview/antworten.html` | **alle Antwort-Bilder** (a/b/c/d/stem), Original links / Neuzeichnung rechts |
| `preview/figuren.html` | alle 92 `figure.svg`, Original / Neuzeichnung |
| `preview/uebersicht2.html` | alles zusammen (figure + Antworten) |
| `preview/uebersicht.html`, `block1.html` … `block6.html` | alte Blockansichten der figure (Stand vom Anlegen) |
| `preview/_ans/` | Hilfs-Montagen je Frage (Original-Optionen nebeneinander) |
| `preview/gen.py` | erzeugt die HTML-Seiten neu |

Einfach im Browser öffnen. Nach Änderungen `python3 preview/gen.py` erneut ausführen.

---

## 4. Block 1 — figure geprüft, Korrekturen umgesetzt

Rückmeldung von Gilles und Umsetzung (unverändert aus der vorigen Session):

| Frage | Rückmeldung | Status |
|---|---|---|
| 36 | — | ok (keine Änderung nötig) |
| 47 | Rand weg; „1m" nach rechts | ✅ „1m" verschoben; Rand war nur im Original |
| 48 | Symbol = „d" (Distanz) statt σ | ✅ korrigiert |
| 52 | „doppelt gewickelte Spule um einen Kern" | ✅ neu gezeichnet — **bestätigt: perfekt** |
| 65 | U und I über den Scheitelwert (alle Teilbilder) | ✅ in a) b) c) d) korrigiert |
| 66 | schwarzer Rand weg | ✅ Rand war nur im Original — **bestätigt: gut** |
| 81 | schwarzer Rand weg | ✅ Rand war nur im Original — **bestätigt: gut** |
| 95 | „Hüllkurve eines Sinus" | ✅ neu gezeichnet — **noch nicht erneut geprüft** |
| 131 | Trafo: Spulen verdreht, Text in den Leitungen | ✅ — **bestätigt: perfekt** |
| 132 | komplett neu (Antenne, Trafo, Drehko, FET, GATE) | ✅ — **bestätigt: perfekt** |
| 96, 99, 117, 127, 134 | — | ok (keine Rückmeldung = in Ordnung) |

Fragen in Block 1 (figure): 36, 47, 48, 52, 65, 66, 81, 95, 96, 99, 117, 127, 131, 132, 134.

---

## 5. Antwort-Bilder — erstellt, noch nicht geprüft (diese Session)

Für die folgenden 30 Fragen wurden die Antwort-Optionen neu gezeichnet (Datei neben dem PNG):

| Frage | Optionen | Frage | Optionen | Frage | Optionen |
|---|---|---|---|---|---|
| 65 | a b c d | 223 | a b c | 293 | a b c d |
| 117 | a b c d | 227 | a b c d | 303 | a b c d |
| 127 | a b c d¹ | 230 | a b c d | 337 | a b c d |
| 143 | a b c d | 231 | a b c d | 344 | a b c d + stem |
| 181 | a b c d + stem | 233 | a b c d | 349 | a b c d + stem |
| 188 | a b c d + stem | 237 | a b c | 401 | a b c |
| 189 | a b c d | 251 | a b c d | 405 | a b c d |
| 190 | a b c d + stem | 253 | a b c d | 406 | a b c d |
| 204 | a b c d | 286 | a b c d | 421 | a b c d |
| 210 | a b c d + stem | 288 | a b c d | 423 | a b c d |

¹ q127: a/b/c sind reine Text-Antworten (im JSON nicht als Bild referenziert); nur `d` (Formel
n₁/n₂ = l₁/l₂) wird von der App verwendet.

**Stellen, die beim Anschauen kritisch sein können:**

- **q204, q210:** Brückengleichrichter bzw. Wellenformen; Polarität der Elkos prüfen.
- **q227, q230, q231, q233:** dichte Schaltbilder; einzelne Dioden-/Transistorrichtungen genähert.
- **q286 / q288:** sehen sich sehr ähnlich (q288 ist die kleinere Variante); Textlabels (OSC, MOD,
  DRIVER, PA, VCO, ALC, „8.056 MHz", „DEV…") bitte mitlesen.
- **q251:** Empfänger-Blockschaltbilder mit DISC/DEMOD/VFO/BFO.
- **q337:** Polaritations-Diagramme; im Original steckt ein Mauszeiger-Artefakt (nicht übernommen).
- **q401:** Hüllkurven + Spektren; im Original oben ein Crop-Rand (weggelassen).
- **q406:** b) ist die dichteste Schaltung (Näherung); Mauszeiger-Artefakt in c) weggelassen.
- **q143:** a = PNP, b = NPN, c = Symbol im Kreis, d = FET (so im Original angeordnet).
- **q127, q253:** reine Text/Formel-Bilder — Schriftart im Original ist eine Serifenschrift,
  neu gezeichnet mit dem projektüblichen Arial (fett).

---

## 6. Offene Punkte / To-do

> **Review-Tabelle:** `data/amateurfunk-ilr/questions/review-tabelle.md` — eine Zeile pro Frage.
> **Alle gemeldeten Korrekturen sind eingearbeitet.** Für die mit 🔧 markierten Dateien ist eine
> **zweite (kurze) Sichtprüfung** durch Gilles sinnvoll.

**Noch zu tun:**

1. **Zweite Sichtprüfung** der 🔧-Dateien (v. a. 225, 227, 230/231/233/237, 251, 285, 293, 405, 406, 421).
2. **127** — Gilles schaut sich das Bild später noch einmal an (⏸).
3. **App-Anbindung (andere Session):** in `data/amateurfunk-ilr/ilr-questions.data.json` die
   Verweise von `"figure.png"`/`"a.png"`… auf die `.svg`-Dateien umstellen. **Diese Datei wurde
   hier absichtlich nicht verändert.**
4. Nach der Umstellung: alte PNGs löschen (erst nach Freigabe).

---

## 7. Nützliche Befehle

Alle SVG auf gültiges XML prüfen:

```bash
python3 - <<'EOF'
import glob, xml.dom.minidom as M
n=0
for f in sorted(glob.glob('data/amateurfunk-ilr/questions/q*/*.svg')):
    M.parse(f); n+=1
print(n, 'Dateien ok')
EOF
```

Ein einzelnes Bild rendern und mit dem Original vergleichen (Chromium ist installiert):

```bash
chromium --headless --no-sandbox --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=W,H \
  --screenshot=/tmp/qNNN.png \
  file://$PWD/data/amateurfunk-ilr/questions/qNNN/figure.svg
```

Vorschauseiten neu erzeugen:

```bash
python3 preview/gen.py
```

---

## 8. Blockdiagramm-Symbole (gelernt ab 247/285)

Die Blöcke wiederholen sich in den Blockschaltbildern. Wichtig ist v. a. das **Filter-Symbol**:
mehrere übereinanderliegende Sinuswellen, wobei die **durchgestrichenen** Wellen gesperrt sind.

- **Bandpass:** 3 Wellen, obere **und** untere durchgestrichen.
- **Tiefpass:** 2 Wellen, obere durchgestrichen.
- **Hochpass:** 2 Wellen, untere durchgestrichen.
- **VFO:** 3 Wellen + Pfeil von unten-links nach oben-rechts.
- **Einfacher Oszillator:** nur 3 Wellen.
- **BFO/Quarzoszillator:** ggf. Koaxialanschluss (Punkt mit Strich nach oben) statt Welle.
- Verstärker: Dreieck; Mischer: Kreuz (X); Demodulator: Diode mit Balken.

---

## 9. Hinweise

- `.gitignore` enthält eine Zeile `preview/` (schließt auch `preview/sprint-04/` aus einer anderen
  Session aus). Auf Wunsch auf die eigenen Dateien einschränken.
- Originale `figure.png`, `question.png`, `a.png` … und alle JSON-/Quellcode-Dateien sind unverändert.
