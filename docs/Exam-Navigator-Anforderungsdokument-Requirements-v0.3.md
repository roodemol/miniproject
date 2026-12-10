---
gse:
  type: doc
  title: "Exam Navigator — Anforderungsdokument / Requirements v0.3"
  origin: external
  source: "Gilles Risch - LX3GR (RL / ILR)"
  sprint: 0
  status: draft
  created: "2026-12-10"
  updated: "2026-12-10"
  traces:
    derives_from: []
---

# Exam Navigator – Anforderungsdokument / Requirements

**Version: 0.3 (Entwurf / Draft) · Datum / Date: 2026-12-10**

**Autor / Author:** Gilles Risch - LX3GR

**Lizenz / Licence:** Dokument: CC BY-SA 4.0 · Software: EUPL v1.2

> **Zweck / Purpose** Dieses Dokument beschreibt die Anforderungen für eine vollständige Neuimplementierung des **Exam Navigators** (bisher: „RL Amateur Radio Exam Trainer"). Es dient als Spezifikation für Entwickler oder als Eingabe für einen KI-Programmierassistenten (z. B. Claude Code / OpenCode). Das Dokument wird schrittweise erweitert.
>
> This document describes the requirements for a complete reimplementation of the **Exam Navigator** (formerly "RL Amateur Radio Exam Trainer"). It serves as a specification for developers or as input for an AI coding assistant (e.g. Claude Code / OpenCode). The document will be extended step by step.

## 1. Projektüberblick / Project Overview

### DE

Der Exam Navigator ist eine generische, mehrsprachige Lernplattform zur Prüfungsvorbereitung. Das erste Prüfungsthema ist der luxemburgische Amateurfunk (BASE, NOVICE, HAREC); weitere Themen folgen. Die Anwendung soll vollständig neu implementiert werden, basierend auf den Erfahrungen mit dem bestehenden Prototypen.

**Träger / Sponsor:** Réseau Luxembourgeois (RL)

**Zielgruppe:** Kursteilnehmer des Amateurfunkkurses Luxemburg

**Lizenz Software:** EUPL v1.2

**Lizenz Fragendaten:** © ILR – Institut Luxembourgeois de Régulation (nicht durch EUPL abgedeckt)

### EN

The Exam Navigator is a generic, multilingual learning platform for exam preparation. The first exam subject is Luxembourg amateur radio (BASE, NOVICE, HAREC); further subjects will follow. The application is to be completely reimplemented based on the experience with the existing prototype.

**Sponsor:** Réseau Luxembourgeois (RL)

**Target audience:** Participants of the Luxembourg amateur radio course

**Software licence:** EUPL v1.2

**Question data licence:** © ILR – Institut Luxembourgeois de Régulation (not covered by EUPL)

### 1.1 Projektname / Project Name

**DE:** Der Projektname lautet **Exam Navigator** (FR: *Navigateur d'examen*). Der Name ist bewusst themenneutral, damit weitere Prüfungsbereiche (Binnenschifffahrtsfunk, Führerscheintheorie u. a.) ohne Umbenennung integriert werden können. Der Name „RL" bleibt als Sponsor und als Branding des Bereichs Amateurfunk erhalten (siehe Abschnitt 21.2), ist aber nicht Teil des Projektnamens.

**EN:** The project name is **Exam Navigator** (FR: *Navigateur d'examen*). The name is deliberately subject-neutral so that further exam areas (inland waterway radio, driving theory, etc.) can be integrated without renaming. "RL" remains as sponsor and as the branding of the amateur radio area (see section 21.2) but is not part of the project name.

### 1.2 Verzeichnisstruktur / Directory Structure

**DE:** Das Projekt ist wie folgt strukturiert. Jedes Prüfungsthema erhält ein eigenes Unterverzeichnis unter `/data/`; Quellcode, Tests und Dokumentation sind themenunabhängig.

**EN:** The project is structured as follows. Each exam subject has its own subdirectory under `/data/`; source code, tests and documentation are subject-independent.

```
exam-navigator/
├── src/                    Quellcode / Source code
├── tests/                  Tests zur Verifikation des Codes in src / Tests verifying the code in src
├── docs/                   Dokumentation / Documentation
└── data/
    ├── amateurfunk-ilr/    Daten der aktuellen Prüfung / Data for the current exam
    ├── binnenfunk/         Geplant / Planned
    └── fuehrerschein/      Geplant / Planned
```

**DE – Regeln:**

- `/src`: gesamter Quellcode der Anwendung (siehe Abschnitt 20 für Modul- und Header-Konventionen); enthält keine themenspezifischen Daten
- `/tests`: Tests spiegeln die Struktur von `/src` (siehe Abschnitt 20, TDD)
- `/docs`: Dokumentation, u. a. dieses Anforderungsdokument
- `/data/<thema>/`: alles, was ein Prüfungsthema mitbringt: Fragenkatalog (JSON), Bilder (SVG), Erklärungen, Merkblätter, Branding (Logo, Farbschema) und Konfiguration (Sprachen, Lizenzstufen, Prüfungsregeln)
- Ein neues Prüfungsthema wird durch ein neues Unterverzeichnis unter `/data/` hinzugefügt, ohne Änderungen am Code in `/src`
- Noch nicht implementierte Themen (`binnenfunk`, `fuehrerschein`) erscheinen auf der Startseite ausgegraut (siehe Abschnitt 21.1)

**EN – Rules:**

- `/src`: all application source code (see section 20 for module and header conventions); contains no subject-specific data
- `/tests`: tests mirror the structure of `/src` (see section 20, TDD)
- `/docs`: documentation, including this requirements document
- `/data/<subject>/`: everything an exam subject brings: question catalogue (JSON), images (SVG), explanations, fact sheets, branding (logo, colour scheme) and configuration (languages, licence levels, exam rules)
- A new exam subject is added as a new subdirectory under `/data/` without changes to the code in `/src`
- Subjects not yet implemented (`binnenfunk`, `fuehrerschein`) appear greyed out on the home screen (see section 21.1)

## 2. Plattform-Konzept und Prüfungsauswahl / Platform Concept and Exam Selection

### DE

Die Anwendung ist als generische Lernplattform konzipiert, die verschiedene Prüfungsthemen unterstützen kann — nicht nur Amateurfunk. Beim Start wählt der Benutzer über ein Eingangsmenü das gewünschte Prüfungsthema aus. Das gewählte Thema bestimmt, welche Fragenkataloge, Lernmodi und Merkblätter verfügbar sind.

**Unterstützte Prüfungsthemen (Initial):**

- Luxembourg BASE (ECC 089)
- Luxembourg NOVICE (ERC 32)
- Luxembourg HAREC (T/R 61-02)

**Lizenz-Hierarchie:** BASE ⊂ NOVICE ⊂ HAREC (jede höhere Lizenz schließt den Stoff der niedrigeren ein)

**Erweiterbarkeit: Das System muss so entworfen sein, dass neue Prüfungsthemen ohne Umbau der Grundarchitektur hinzugefügt werden können. Jedes Thema bringt seinen eigenen Fragenkatalog, seine eigenen Kategorien und ggf. eigene Merkblätter mit.**

**Geplante zusätzliche Themen (Zukunft):**

- Funkprüfung für die Binnenschifffahrt (CORVNI)
- Führerscheintheorie (Straßenverkehr)
- Weitere Themen nach Bedarf

**Eingangsmenü:** Beim Start der Anwendung wählt der Benutzer das Prüfungsthema aus einer Liste. Innerhalb eines Themas wählt er anschließend die Lizenzstufe (z. B. BASE / NOVICE / HAREC beim Amateurfunk) oder das Teilgebiet. Das Eingangsmenü muss erweiterbar sein, ohne dass die restliche Anwendungslogik angepasst werden muss.

### EN

The application is designed as a generic learning platform that can support different exam subjects — not only amateur radio. At startup the user selects the desired exam subject via a home menu. The chosen subject determines which question catalogues, study modes and fact sheets are available.

**Supported exam subjects (initial):**

- Luxembourg BASE (ECC 089)
- Luxembourg NOVICE (ERC 32)
- Luxembourg HAREC (T/R 61-02)

**Licence hierarchy:** BASE ⊂ NOVICE ⊂ HAREC (each higher licence includes the content of the lower ones)

**Extensibility: The system must be designed so that new exam subjects can be added without redesigning the core architecture. Each subject brings its own question catalogue, its own categories, and optionally its own fact sheets.**

**Planned additional subjects (future):**

- Inland waterway radio examination (CORVNI)
- Driving theory (road traffic)
- Further subjects as needed

**Home menu:** At startup the user selects the exam subject from a list. Within a subject the user then selects the licence level (e.g. BASE / NOVICE / HAREC for amateur radio) or the topic area. The home menu must be extensible without requiring changes to the rest of the application logic.

## 3. Fortschritt und Persistenz / Progress and Persistence

### DE

Der Lernfortschritt des Benutzers muss dauerhaft gespeichert werden.

**Anforderungen:**

- Pro Frage wird gespeichert: wie oft beantwortet, wie oft korrekt, Zeitstempel der letzten Antwort
- Pro Prüfungssimulation: Ergebnis, Datum, bestandene/nicht bestandene Teilprüfungen
- **Lokale Speicherung (Priorität 1):** Cookies (Browser) oder JSON/XML-Datei (lokale App)
- **Server-seitige Konten (Zukunft):** Benutzerkonten mit 2-Faktor-Authentifizierung (z. B. Google Authenticator / TOTP)
- Fortschritt muss zwischen Geräten synchronisierbar sein (bei Server-Konten)
- Export/Import des Fortschritts als JSON-Datei
- Unterbrochene Lernsitzung kann beim nächsten Start fortgesetzt werden ("Weitermachen wo ich aufgehört habe") Speicherung des letzten Prüfungsthemas und der letzten Lizenzstufe

### EN

The user's learning progress must be stored persistently.

**Requirements:**

- Per question: how often answered, how often answered correctly, timestamp of last answer
- Per exam simulation: result, date, passed/failed sub-tests
- **Local storage (Priority 1):** Cookies (browser) or JSON/XML file (local app)
- **Server-side accounts (future):** User accounts with two-factor authentication (e.g. Google Authenticator / TOTP)
- Progress must be synchronisable between devices (with server accounts)
- Export/import of progress as a JSON file
- Interrupted learning session can be resumed on next launch ("continue where I left off") Last exam subject and licence level saved

## 4. Mehrsprachigkeit / Multilingual Support

### DE

Die Benutzeroberfläche und die Fragen müssen in mehreren Sprachen verfügbar sein.

**Anforderungen:**

- Sprache umschaltbar zur Laufzeit (ohne Neuladen der Seite)
- Alle UI-Texte, Fragetexte und Antworten wechseln sofort
- **Pflichtsprachen (Initial):** Französisch (FR), Deutsch (DE)
- **Geplante Erweiterungen:** Englisch (EN), Luxemburgisch (LB)
- Sprachdatei-Architektur: I18n-Ressourcendateien, getrennt von der Anwendungslogik
- Die verfügbaren Sprachen sind pro Prüfungsthema konfigurierbar: Der Amateurfunk-Katalog (ILR) enthält FR und DE; ein zukünftiger Katalog könnte z. B. nur EN und ES enthalten
- Fallback: wenn die gewählte Sprache für einen Text fehlt, wird die erste verfügbare Sprache des jeweiligen Themas angezeigt (nicht global FR/DE)

### EN

The user interface and questions must be available in multiple languages.

**Requirements:**

- Language switchable at runtime (without reloading the page)
- All UI texts, question texts and answers switch immediately
- **Required languages (initial):** French (FR), German (DE)
- **Planned extensions:** English (EN), Luxembourgish (LB)
- Language file architecture: i18n resource files, separate from application logic
- Available languages are configurable per exam subject: the amateur radio catalogue (ILR) contains FR and DE; a future catalogue could contain only EN and ES, for example
- Fallback: if the selected language is missing for a text, the first available language of the respective subject is shown (not a global FR/DE default)

## 5. Fragentypen / Question Types

### DE

Die Anwendung muss verschiedene Fragetypen unterstützen. Neue Fragetypen müssen ohne Umbau der Grundarchitektur hinzufügbar sein.

**Fragetyp 1a: Multiple Choice – Einzelantwort (mcsa)**

- Genau eine korrekte Antwort (Standard im ILR-Katalog)
- Antworten werden zufällig gemischt
- Sofortige Rückmeldung nach Auswahl
- Falsche Antworten rot markiert, korrekte grün
- Bewertung: korrekt / nicht korrekt (kein Teilergebnis)

**Fragetyp 1b: Multiple Choice – Mehrfachantwort (mcma)**

- Mehrere korrekte Antworten möglich; der Student wählt alle zutreffenden aus
- Bewertung: alle richtigen gewählt und keine falschen = korrekt; andernfalls nicht korrekt (alternativ: Teilpunkte möglich, wenn so konfiguriert)
- Antworten werden zufällig gemischt
- Visuelles Feedback zeigt welche Auswahlen richtig/falsch waren
- Hinweis in der Aufgabenstellung: "Wähle alle zutreffenden Antworten"

**Fragetyp 2: Exakter Textabgleich (match-text)**

- Benutzer gibt eine Texteingabe, die mit einer erwarteten Antwort verglichen wird
- Groß-/Kleinschreibung und Leerzeichen werden normalisiert
- Rückmeldung: korrekt / nicht korrekt

**Fragetyp 3: Freie Texteingabe (open-text)**

- Benutzer schreibt eine freie Antwort
- Selbstbewertung: Benutzer sieht die Musterlösung und bewertet sich selbst (korrekt / teilweise / falsch)
- **Zukunft (KI-Bewertung):** KI bewertet die Antwort und vergibt Teilpunkte

**Fragetyp 4: Zuordnung (matching) – Zukunft**

- Elemente einer Liste werden Elementen einer anderen Liste zugeordnet

### EN

The application must support different question types. New question types must be addable without redesigning the core architecture.

**Question type 1a: Multiple choice – single answer (mcsa)**

- Exactly one correct answer (standard in the ILR catalogue)
- Answers are shuffled randomly
- Immediate feedback after selection
- Wrong answers highlighted in red, correct in green

**Question type 1b: Multiple choice – multiple answers (mcma)**

- Several correct answers possible; the student selects all that apply
- Scoring: all correct options selected and no wrong ones = correct; otherwise not correct (alternatively: partial scoring if so configured)
- Answers are shuffled randomly
- Visual feedback shows which selections were correct/incorrect
- Task wording includes a note: "Select all answers that apply"

**Question type 2: Exact text match (match-text)**

- User enters text that is compared to an expected answer
- Upper/lower case and spaces are normalised
- Feedback: correct / not correct

**Question type 3: Free text input (open-text)**

- User writes a free answer
- Self-evaluation: user sees the model answer and evaluates themselves (correct / partial / wrong)
- **Future (AI evaluation):** AI evaluates the answer and assigns partial scores

**Question type 4: Matching (future)**

- Elements of one list are matched to elements of another list

## 6. Lernmodi / Study Modes

### DE

Die Anwendung bietet verschiedene Lernmodi. Allen Modi gemeinsam ist eine seitliche Navigationsleiste (Sidebar), die eine Übersicht aller Fragen der aktuellen Sitzung zeigt.

**Seitennavigation (Fragen-Sidebar) – gilt für alle Lernmodi:**

- Eine seitliche Leiste zeigt alle Fragen der aktuellen Lernsitzung als nummerierte Schaltflächen
- Jede Schaltfläche zeigt den Status der Frage an:
  - Noch nicht beantwortet (neutral)
  - Korrekt beantwortet (grün)
  - Falsch beantwortet (rot)
  - Aktuell angezeigte Frage (hervorgehoben)
- Durch Klicken auf eine Schaltfläche springt der Benutzer direkt zu dieser Frage
- Die Sidebar ist auf Mobilgeräten einklappbar (Toggle)
- Bei der Prüfungssimulation zeigt die Sidebar zusätzlich: beantwortet / übersprungen / nicht beantwortet (ohne korrekt/falsch zu verraten, solange die Prüfung läuft)

**Modus 1: Thementraining (practice-by-topic)** – Benutzer wählt ein oder mehrere Themengebiete (Kategorien) aus dem Fragenkatalog; Fragen werden sequenziell oder zufällig gestellt; unbegrenzte Zeit.

**Modus 2: Zufällige Fragen (random)** – Zufällige Auswahl aus allen Fragen des gewählten Prüfungssystems; unbegrenzte Zeit.

**Modus 3: Wiederholung falscher Fragen (wrong-answers)** – Nur Fragen, die der Benutzer beim letzten Durchgang falsch beantwortet hat, oder mit einer Erfolgsquote unter einem konfigurierbaren Schwellenwert.

**Modus 4: Einzelne Frage (single-question)** – Direkte Navigation zu einer Frage per Fragenummer; nützlich für den Unterricht und zur Referenz.

**Modus 5: Prüfungssimulation (exam-simulation)** – Simuliert die echte ILR-Prüfung; HAREC: 3 Teilprüfungen (Technik, Betrieb, Vorschriften) mit Zeitlimit gemäß T/R 61-02; NOVICE: gemäß ERC 32; BASE: gemäß ECC 089; Countdown-Timer pro Teilprüfung; Auswertung am Ende (bestanden / nicht bestanden); Ergebnis wird im Fortschritt gespeichert.

### EN

The application offers different study modes. All modes share a lateral navigation bar (sidebar) showing an overview of all questions in the current session.

**Question sidebar – applies to all study modes:**

- A side panel shows all questions of the current learning session as numbered buttons
- Each button shows the status of the question:
  - Not yet answered (neutral)
  - Answered correctly (green)
  - Answered incorrectly (red)
  - Currently displayed question (highlighted)
- Clicking a button jumps directly to that question
- The sidebar is collapsible on mobile devices (toggle)
- In exam simulation mode the sidebar additionally shows: answered / skipped / not answered (without revealing correct/incorrect while the exam is running)

**Mode 1: Topic training (practice-by-topic)** – User selects one or more topic areas (categories) from the question catalogue; questions presented sequentially or randomly; unlimited time.

**Mode 2: Random questions (random)** – Random selection from all questions of the chosen exam system; unlimited time.

**Mode 3: Repeat wrong answers (wrong-answers)** – Only questions answered incorrectly in the last round, or with a success rate below a configurable threshold.

**Mode 4: Single question (single-question)** – Direct navigation to a question by question number; useful for teaching and reference.

**Mode 5: Exam simulation (exam-simulation)** – Simulates the real ILR examination; HAREC: 3 sub-tests (technique, operating, regulations) with time limit per T/R 61-02; NOVICE: per ERC 32; BASE: per ECC 089; countdown timer per sub-test; evaluation at the end (passed / failed); result stored in progress history.

## 7. Statistiken / Statistics

### DE

- Pro Frage: Anzahl Antworten gesamt, Anzahl korrekte Antworten, Erfolgsquote (%), letztes Antwortdatum
- Pro Kategorie: Fortschrittsbalken, Erfolgsquote
- Gesamtübersicht: Lernfortschritt über alle Fragen und Kategorien
- Prüfungssimulationen: Liste aller Simulationsergebnisse mit Datum
- Visualisierung als Diagramm (z. B. Lernkurve über Zeit)

### EN

- Per question: total answers, correct answers, success rate (%), last answer date
- Per category: progress bar, success rate
- Overall view: learning progress across all questions and categories
- Exam simulations: list of all simulation results with date
- Visualisation as chart (e.g. learning curve over time)

## 8. Merkblätter / Fact Sheets

### DE

Neben dem Fragentraining enthält die Anwendung Merkblätter mit nützlichen Informationen.

**Geplante Merkblätter:**

1. **NATO-Alphabet** – Tabelle mit Buchstaben, Codewörtern, Aussprachehilfe; mit Audio-Aussprache (optional)
2. **Luxemburger Bandplan** – Frequenzbänder, Modi, Leistungsgrenzen für BASE/NOVICE/HAREC
3. **Lizenzvergleich** – Tabellarischer Vergleich von BASE, NOVICE, HAREC (Privilegien, Leistung, Bänder)
4. **Muster-QSO** – Beispiel-Funkverbindung auf Deutsch und Französisch; mit Audio-Varianten (SSB, FM) – optional
5. **Q-Codes** – Häufig verwendete Q-Codes mit Bedeutung
6. **Abkürzungen** – Häufige Amateurfunkabkürzungen
7. **Organisationen** – ILR, RL, LARU, CEPT, ITU, IARU mit Links

### EN

In addition to question training, the application includes fact sheets with useful information.

**Planned fact sheets:**

1. **NATO alphabet** – table with letters, code words, pronunciation guide; with audio pronunciation (optional)
2. **Luxembourg band plan** – frequency bands, modes, power limits for BASE/NOVICE/HAREC
3. **Licence comparison** – tabular comparison of BASE, NOVICE, HAREC (privileges, power, bands)
4. **Example QSO** – sample radio contact in German and French; with audio variants (SSB, FM) – optional
5. **Q codes** – commonly used Q codes with meanings
6. **Abbreviations** – common amateur radio abbreviations
7. **Organisations** – ILR, RL, LARU, CEPT, ITU, IARU with links

## 9. Prüfungsinformationen / Exam Information

### DE

Eine eigene Seite in der App informiert über die Prüfungsmodalitäten.

**Inhalt:**

- Ablauf und Struktur der ILR-Prüfungen (BASE, NOVICE, HAREC)
- Prüfungsprogramme: HAREC per T/R 61-02, NOVICE per ERC 32, BASE per ECC 089
- Prüfungsstruktur und Fragenanzahl (Quelle: ILR-Leitfaden):
- | Lizenz | Technik | Betrieb | Vorschriften | Gesamt |
  | --- | --- | --- | --- | --- |
  | BASE | 30 | 10 | 10 | 50 |
  | NOVICE | 60 | 12–15 | 20–25 | ca. 92–100 |
  | HAREC | 60 | 12–15 | 20–25 | ca. 92–100 |
  - **Bestehensgrenze:** Jeder Teilbereich wird separat bewertet (0–60 Punkte); Mindestpunktzahl je Teilbereich: **30 Punkte**
  - **Nachprüfung:** Wer in einem Teilbereich < 30 Punkte erreicht, aber im Schnitt ≥ 36 auf den anderen beiden, darf 1–3 Monate später nur diesen Teilbereich wiederholen
  - Zeitlimits: im ILR-Leitfaden nicht explizit angegeben
- Mindestpunktzahl zum Bestehen
- Kontaktinformationen ILR für Prüfungsanmeldung
- Links: ILR (www.ilr.lu), RL (www.rl.lu), LARU (www.laru.lu), CEPT (www.cept.org), ITU (www.itu.int), IARU (www.iaru.org)

### EN

A dedicated page in the app informs about examination procedures.

**Content:**

- Procedure and structure of ILR examinations (BASE, NOVICE, HAREC)
- Exam programmes: HAREC per T/R 61-02, NOVICE per ERC 32, BASE per ECC 089
- Exam structure and number of questions (Source: ILR guide):
- | Licence | Technique | Operating | Regulations | Total |
  | --- | --- | --- | --- | --- |
  | BASE | 30 | 10 | 10 | 50 |
  | NOVICE | 60 | 12–15 | 20–25 | approx. 92–100 |
  | HAREC | 60 | 12–15 | 20–25 | approx. 92–100 |
  - **Passing score:** Each sub-test is scored separately (0–60 points); minimum score per sub-test: **30 points**
  - **Supplementary exam:** A candidate scoring < 30 on one sub-test but ≥ 36 average on the other two may resit that sub-test alone 1–3 months later
  - Time limits: not explicitly stated in the ILR guide
- Minimum score to pass
- ILR contact information for exam registration
- Links: ILR (www.ilr.lu), RL (www.rl.lu), LARU (www.laru.lu), CEPT (www.cept.org), ITU (www.itu.int), IARU (www.iaru.org)

## 10. Über / About

### DE

Eine "Über"-Seite enthält Informationen über die Anwendung.

**Inhalt:**

- Name und Version der Anwendung
- Entwickler / Kursleiter
- Lizenzhinweise: EUPL v1.2 für den Quellcode
- Urheberrechtshinweis ILR-Fragenkatalog: © ILR – Institut Luxembourgeois de Régulation
- Urheberrechtshinweis Bilder: Bilder aus dem ILR-Katalog müssen neu gezeichnet werden (Copyright unklar; Originale nicht verwendbar)
- Link zum Quellcode-Repository
- Dank an Mitwirkende

### EN

An "About" page contains information about the application.

**Content:**

- Application name and version
- Developer / course instructor
- Licence notices: EUPL v1.2 for the source code
- Copyright notice for ILR question catalogue: © ILR – Institut Luxembourgeois de Régulation
- Copyright notice for images: images from the ILR catalogue must be redrawn (copyright unclear; originals not usable)
- Link to source code repository
- Acknowledgements to contributors

## 11. Datenstruktur / Data Structure

### DE

Der ILR-Fragenkatalog wird als JSON-Datei bereitgestellt.

**Dateiname:** ilr-questions.data.json (Ablage: `/data/amateurfunk-ilr/`)

**Katalogstruktur:**

- Teil 1 Technik: Kategorien 1.1 – 1.11
- Teil 2 Betriebstechnik: Kategorien 2.1 – 2.8
- Teil 3 Vorschriften: Kategorien 3.1 – 3.4
- Teil 4 Formeln (HAREC/NOVICE)

**Felder je Frage:** qn (Fragenummer), type (mcsa/mcma/match-text/open-text), L (Lizenzstufen-Flags), fr (französischer Text), de (deutscher Text), answers (Array mit fr, de, correct), part, cat

### EN

The ILR question catalogue is provided as a JSON file.

**Filename:** ilr-questions.data.json (location: `/data/amateurfunk-ilr/`)

**Catalogue structure:**

- Part 1 Techniques: categories 1.1 – 1.11
- Part 2 Operating rules: categories 2.1 – 2.8
- Part 3 Regulations: categories 3.1 – 3.4
- Part 4 Formulas (HAREC/NOVICE)

**Fields per question:** qn (question number), type (mcsa/mcma/match-text/open-text), L (licence level flags), fr (French text), de (German text), answers (array with fr, de, correct), part, cat

## 12. Bilder / Images

### DE

- Der ILR-Fragenkatalog enthält Bilder zu einigen Fragen
- Die Originaldateien sind urheberrechtlich geschützt (© ILR)
- Alle Bilder müssen für die Anwendung neu gezeichnet werden (Vektorgrafiken, SVG bevorzugt)
- Bilder werden in einem separaten Verzeichnis gelagert und per ID referenziert (je Thema, z. B. `/data/amateurfunk-ilr/images/`)
- Dateiformat: SVG (skalierbar, barrierefrei, einfach zu warten)

### EN

- The ILR question catalogue contains images for some questions
- The original files are copyright protected (© ILR)
- All images must be redrawn for the application (vector graphics, SVG preferred)
- Images stored in a separate directory and referenced by ID (per subject, e.g. `/data/amateurfunk-ilr/images/`)
- File format: SVG (scalable, accessible, easy to maintain)

## 13. Erklärungen / Explanations

### DE

- Jede Frage kann eine Erklärung (Theoriebeschreibung) enthalten. Aktuell existieren noch keine Erklärungen — sie müssen erst erstellt werden
- Diese wird nach der Beantwortung angezeigt
- Erklärungen können schrittweise ergänzt werden, entweder manuell durch einen Menschen oder automatisch durch eine KI
- Erklärungen sind mehrsprachig (FR, DE)
- Ablage je Thema, z. B. `/data/amateurfunk-ilr/explanations/` (ein Verzeichnis pro Frage)
- **Zukunft:** KI-generierte Erklärungen auf Anfrage

### EN

- Each question can contain an explanation (theory description). Currently no explanations exist — they still need to be created
- This is shown after answering
- Explanations can be added gradually, either manually by a human or automatically by an AI
- Explanations are multilingual (FR, DE)
- Stored per subject, e.g. `/data/amateurfunk-ilr/explanations/` (one directory per question)
- **Future:** AI-generated explanations on demand

## 14. Technische Anforderungen / Technical Requirements

### DE

- **Plattform:** Noch nicht entschieden (Web-App, lokale App, oder beides)
- **Modularität:** Neue Prüfungstypen und Fragetypen ohne Umbau der Grundarchitektur hinzufügbar
- **Responsives Design:** Funktioniert auf Desktop, Tablet und Mobilgerät
- **Offline-Fähigkeit:** Die App soll ohne Internetverbindung funktionieren (alle Daten lokal)
- **Barrierefreiheit:** WCAG 2.1 AA angestrebt
- **Testbarkeit:** Unit-Tests für Bewertungslogik und Fortschrittsberechnung
- **Versionierung:** Datenformat versioniert (für spätere Migrationen)

### EN

- **Platform:** Not yet decided (web app, local app, or both)
- **Modularity:** New exam types and question types must be addable without redesigning the core architecture
- **Responsive design:** Works on desktop, tablet and mobile
- **Offline capability:** The app should work without an internet connection (all data local)
- **Accessibility:** WCAG 2.1 AA targeted
- **Testability:** Unit tests for evaluation logic and progress calculation
- **Versioning:** Data format versioned (for future migrations)

## 15. Zukünftige Erweiterungen / Future Extensions

### DE

Folgende Funktionen sind für spätere Versionen geplant, aber nicht Teil der ersten Implementierung:

1. KI-Bewertung offener Textantworten mit Teilpunkten
2. Server-seitige Benutzerkonten mit 2FA (TOTP / Google Authenticator)
3. Geräteübergreifende Synchronisation des Lernfortschritts
4. Audio für NATO-Alphabet und Muster-QSO
5. Weitere Sprachen: Englisch, Luxemburgisch
6. Weitere Prüfungssysteme (andere CEPT-Länder, SWL)
7. Zuordnungsfragen (matching) als neuer Fragetyp
8. KI-generierte Erklärungen zu einzelnen Fragen auf Anfrage
9. Lernkarten-Modus (Spaced Repetition / Karteikarten)
10. Push-Benachrichtigungen für tägliche Lernziele
11. Seitennavigation mit Fragestatus in allen Lernmodi (Sidebar, siehe Abschnitt 6)
12. Plattform-Erweiterung auf weitere Prüfungsthemen (Binnenschifffahrt-Funk, Führerscheintheorie, etc.)
13. Erklärungen je Frage – manuell oder KI-generiert (siehe Abschnitt 13)
14. KI-generierte Neuzeichnung der ILR-Bilder als SVG (siehe Abschnitt 12)
15. Lehrer-Modus: Einzelne Frage per QR-Code oder Link im Unterricht projizieren

### EN

The following features are planned for later versions but are not part of the initial implementation:

1. AI evaluation of open-text answers with partial scores
2. Server-side user accounts with 2FA (TOTP / Google Authenticator)
3. Cross-device synchronisation of learning progress
4. Audio for NATO alphabet and example QSO
5. Additional languages: English, Luxembourgish
6. Additional exam systems (other CEPT countries, SWL)
7. Matching questions as a new question type
8. AI-generated explanations for individual questions on demand
9. Flashcard mode (spaced repetition)
10. Push notifications for daily learning goals
11. Question sidebar with status indicator in all study modes (see section 6)
12. Platform extension to further exam subjects (inland waterway radio, driving theory, etc.)
13. Per-question explanations – manually authored or AI-generated (see section 13)
14. AI-generated redrawing of ILR images as SVG (see section 12)
15. Teacher mode: project individual questions via QR code or link in class

## 16. Prototyp-Referenz / Prototype Reference

### DE

Der bestehende Prototyp dient als funktionale Referenz, aber nicht als Basis für die Neuimplementierung.

**Bewährtes aus dem Prototyp:** Bilinguales Fragenformat (FR/DE); Kategorie-Chips zur Themenauswahl; Lizenzstufen-Filter (BASE / NOVICE / HAREC); sofortige Rückmeldung bei Multiple-Choice; Erklärungsfeld nach der Antwort.

**Bekannte Probleme / Verbesserungsbedarf:** Keine Persistenz des Fortschritts; keine echte Prüfungssimulation; keine Statistiken; keine Merkblätter; Fragetypen nicht sauber getrennt.

### EN

The existing prototype serves as a functional reference but not as the base for the reimplementation.

**What works well in the prototype:** Bilingual question format (FR/DE); category chips for topic selection; licence level filter (BASE / NOVICE / HAREC); immediate feedback for multiple choice; explanation field after the answer.

**Known issues / areas for improvement:** No progress persistence; no real exam simulation; no statistics; no fact sheets; question types not cleanly separated.

## 17. Benutzeroberfläche / User Interface

### DE

**Allgemeines Layout:**

- Dunkles und helles Farbschema (Dark Mode / Light Mode), umschaltbar
- Klares, ablenkungsfreies Design; Lerninhalt im Vordergrund
- Farbgebung orientiert sich an RL-Branding (Farben des Réseau Luxembourgeois)

**Eingangsmenü (Home Screen):**

- Auswahl des Prüfungsthemas (z. B. Amateurfunk, Binnenschifffahrt)
- Innerhalb des Themas: Auswahl der Lizenzstufe (z. B. BASE / NOVICE / HAREC)
- Letzter Stand wird gespeichert (Benutzer landet beim nächsten Start direkt beim zuletzt gewählten Thema)
- Schnellzugriff auf zuletzt unterbrochene Lernsitzung

**Fragenansicht:**

- Fragentext groß und gut lesbar (ausreichende Schriftgröße)
- Antwortmöglichkeiten klar voneinander getrennt
- Sofortige visuelle Rückmeldung nach Antwort (Farbe, Icon)
- Erklärungsfeld erscheint unterhalb der Frage nach Bestätigung
- Fortschrittsanzeige oben (z. B. "Frage 12 von 50")
- Schaltflächen: Weiter, Zurück, Frage überspringen (im Training)

**Seitennavigation (Sidebar):**

- Nummerierte Schaltflächen für alle Fragen der Sitzung
- Statusfarben: neutral (nicht beantwortet), grün (korrekt), rot (falsch), blau/hervorgehoben (aktuell)
- Auf Desktop standardmäßig sichtbar, auf Mobilgeräten einklappbar

**Navigation zwischen Bereichen:**

- Hauptmenü (Hamburger oder Tab-Leiste) für: Training, Prüfungssimulation, Merkblätter, Statistiken, Prüfungsinfo, Über
- Breadcrumb oder Zurück-Button in jeder Ansicht

### EN

**General layout:**

- Dark mode / light mode, switchable
- Clean, distraction-free design; learning content in the foreground
- Colour scheme based on RL branding (Réseau Luxembourgeois colours)

**Home screen (entry menu):**

- Selection of exam subject (e.g. amateur radio, inland waterways)
- Within the subject: selection of licence level (e.g. BASE / NOVICE / HAREC)
- Last state saved (user lands directly on last chosen subject on next launch)
- Quick access to last interrupted learning session

**Question view:**

- Question text large and easily readable (adequate font size)
- Answer options clearly separated
- Immediate visual feedback after answering (colour, icon)
- Explanation field appears below the question after confirmation
- Progress indicator at the top (e.g. "Question 12 of 50")
- Buttons: Next, Back, Skip question (in training mode)

**Question sidebar:**

- Numbered buttons for all questions of the session
- Status colours: neutral (not answered), green (correct), red (wrong), blue/highlighted (current)
- Visible by default on desktop, collapsible on mobile

**Navigation between areas:**

- Main menu (hamburger or tab bar) for: Training, Exam simulation, Fact sheets, Statistics, Exam info, About
- Breadcrumb or back button in every view

## 18. Datenschutz und Sicherheit / Privacy and Security

### DE

- Keine personenbezogenen Daten werden ohne Einwilligung gespeichert
- Lokale Nutzung (ohne Server-Konto): alle Daten verbleiben auf dem Gerät des Benutzers
- Server-Konten (Zukunft): Passwörter werden gehasht (bcrypt oder Argon2); keine Klartextpasswörter
- 2FA mit TOTP (RFC 6238), kompatibel mit Google Authenticator, Authy u. ä.
- HTTPS für alle Serververbindungen (falls Backend vorhanden)
- Datenschutzerklärung (Privacy Policy) in der App, wenn personenbezogene Daten verarbeitet werden
- DSGVO-Konformität (da Luxemburg EU-Mitglied)
- Export und Löschung aller eigenen Daten auf Anfrage des Benutzers

### EN

- No personal data stored without consent
- Local use (without server account): all data stays on the user's device
- Server accounts (future): passwords hashed (bcrypt or Argon2); no plaintext passwords
- 2FA with TOTP (RFC 6238), compatible with Google Authenticator, Authy etc.
- HTTPS for all server connections (if backend present)
- Privacy policy in the app when personal data is processed
- GDPR compliance (Luxembourg is an EU member state)
- Export and deletion of all own data on user request

## 19. Deployment und Distribution / Deployment and Distribution

### DE

- **Plattform (noch offen):** Web-App (Browser), Electron-Desktop-App, Free-Pascal-Desktop-App, oder eine Kombination
- **Web-App:** Statisches Hosting möglich (eigener Webserver oder einfacher Hosting-Dienst); keine Serverinfrastruktur notwendig für die Basisversion
- **Progressive Web App (PWA):** Eine Web-App, die sich wie eine native App verhält — sie kann auf dem Homescreen installiert werden und im Offline-Modus funktionieren (via Service Worker). Vorteil gegenüber einer reinen Web-App: kein App-Store nötig, trotzdem installierbar. *Hinweis: PWA ist eine Web-Technologie; für eine Desktop-App in Free Pascal entfällt dies.*
- **Free Pascal (Lazarus):** Lokale Desktop-App für Windows, macOS, Linux; Vorteil: Quellcode lesbar und prüfbar; Fortschritt in lokaler JSON- oder INI-Datei
- **Build-System:** Quellcode unter EUPL v1.2 veröffentlicht; Build-Tooling je nach gewählter Plattform
- **Versionierung:** Semantische Versionierung (SemVer); Changelog im Repository
- **Installationsgröße:** Möglichst klein; Fragendaten als separate JSON-Datei (nicht im Hauptpaket eingebettet)

### EN

- **Platform (still open):** Web app (browser), Electron desktop app, Free Pascal desktop app, or a combination
- **Web app:** Static hosting possible (own web server or simple hosting service); no server infrastructure needed for the base version
- **Progressive Web App (PWA):** A web app that behaves like a native app — it can be installed on the home screen and work offline (via Service Worker). Advantage over a plain web app: no app store required, yet installable. *Note: PWA is a web technology; not applicable if the app is built as a Free Pascal desktop app.*
- **Free Pascal (Lazarus):** Local desktop app for Windows, macOS, Linux; advantage: source code is readable and auditable; progress stored in a local JSON or INI file
- **Build system:** Source code published under EUPL v1.2; build tooling chosen according to the selected platform
- **Versioning:** Semantic versioning (SemVer); changelog in the repository
- **Install size:** As small as possible; question data as separate JSON file (not embedded in main bundle)

## 20. Coding-Richtlinien / Coding Guidelines

### DE

**Dateistruktur:**

- Projektstruktur gemäß Abschnitt 1.2 (`/src`, `/tests`, `/docs`, `/data`)
- Eine Quelldatei pro Modul bzw. pro klar abgegrenzter Funktion/Komponente
- Keine monolithischen Dateien; jedes Modul hat eine einzige, klar definierte Verantwortlichkeit (Single Responsibility Principle)
- Dateiname beschreibt den Inhalt eindeutig (z. B. `QuizEngine.pas`, `ProgressStore.pas`, `ExamSimulator.pas`)

**Datei-Header (Pflicht für jede Quelldatei):**

- Verweis auf die Lizenz: EUPL v1.2 (mit Link zur Lizenzseite)
- Kurze Beschreibung des Moduls: Zweck, Zuständigkeiten, Abhängigkeiten
- Autor und Erstellungsdatum
- Beispiel:

```
{ SPDX-License-Identifier: EUPL-1.2 }
{ (c) 2024 Gilles Risch (LX3GR) - Reseau Luxembourgeois (RL) }
{ https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12 }
{
  Modul: QuizEngine.pas
  Zweck: Steuerung des Frage-Antwort-Ablaufs (Auswahl, Bewertung, Navigation)
  Abhaengigkeiten: QuestionStore.pas, ProgressStore.pas
}
```

**Funktionsdokumentation (Pflicht für jede Funktion):**

- Jede Funktion wird mit einem Kommentarblock erklärt
- Inhalt: Kurzbeschreibung, Parameter (Name, Typ, Bedeutung), Rückgabewert, ggf. Ausnahmen / Fehlerzustände
- Format: Standard-Dokumentationsformat der gewählten Sprache (z. B. JSDoc für JavaScript, docstring für Python, Doxygen für C/C++)
- Beispiel (hier in JavaScript — gilt analog für alle anderen Sprachen):

```pascal
{**
  Waehlt zufaellig N Fragen aus dem Katalog fuer die gewaehlte Lizenzstufe.
  @param Catalogue  Der vollstaendige Fragenkatalog
  @param Licence    Lizenzstufe ('BASE', 'NOVICE', 'HAREC')
  @param Count      Anzahl der zu waehlenden Fragen
  @returns          Zufaellig ausgewaehlte Teilmenge
  @raises ERangeError  Wenn Count groesser als die verfuegbare Fragenzahl
*}
function SelectRandomQuestions(const Catalogue: TQuestionArray;
  const Licence: string; Count: Integer): TQuestionArray;
```

**Testgetriebene Entwicklung (TDD):**

- Entwicklung nach dem Red–Green–Refactor-Zyklus: zuerst der Test, dann die Implementierung
- Für jede Funktion mit Logik (Bewertung, Fortschrittsberechnung, Fragenauswahl, Sprachfallback …) müssen Tests vorhanden sein
- Testfälle decken ab: Normalfall, Grenzwerte, Fehlerzustände (ungültige Eingaben)
- Testdateien liegen im Verzeichnis `tests/` und spiegeln die Struktur von `src/` (z. B. `tests/QuizEngine_test.pas` für `src/QuizEngine.pas`)
- Testnamen beschreiben das erwartete Verhalten in Klartext (z. B. `"gibt leere Liste zurück wenn count = 0"`)
- Ziel: Testabdeckung ≥ 80 % für die Kern-Module (Bewertungslogik, Fortschrittsberechnung, Datenlade-/Speicherroutinen)
- CI/CD: Tests laufen automatisch bei jedem Commit über ein Build-System (z. B. ein einfaches Makefile oder ein CI-Dienst)

**Allgemeine Konventionen:**

- Keine globalen Zustände außerhalb der dafür vorgesehenen Store-Module
- Fehlerbehandlung explizit; keine stillen Fehläschlag (`catch` immer mit Logging oder Fehler-Weitergabe)
- Code-Stil durch ein Linter-Tool erzwungen, das zur gewählten Sprache passt
- Commits auf Englisch, aussagekräftig (Conventional Commits empfohlen: `feat:`, `fix:`, `test:`, `docs:`)

### EN

**File structure:**

- Project structure per section 1.2 (`/src`, `/tests`, `/docs`, `/data`)
- One source file per module or per clearly delimited function/component
- No monolithic files; each module has a single, clearly defined responsibility (Single Responsibility Principle)
- Filename describes the content unambiguously (e.g. `QuizEngine.pas`, `ProgressStore.pas`, `ExamSimulator.pas`)

**File header (mandatory for every source file):**

- Reference to the licence: EUPL v1.2 (with link to the licence page)
- Short description of the module: purpose, responsibilities, dependencies
- Author and creation date
- Example:

```
{ SPDX-License-Identifier: EUPL-1.2 }
{ (c) 2024 Gilles Risch (LX3GR) - Reseau Luxembourgeois (RL) }
{ https://joinup.ec.europa.eu/collection/eupl/eupl-text-eupl-12 }
{
  Module: QuizEngine.pas
  Purpose: Controls the question-answer flow (selection, evaluation, navigation)
  Dependencies: QuestionStore.pas, ProgressStore.pas
}
```

**Function documentation (mandatory for every function):**

- Every function is explained with a comment block
- Content: short description, parameters (name, type, meaning), return value, exceptions / error states
- Format: standard documentation format of the chosen language (e.g. JSDoc for JavaScript, docstring for Python, Doxygen for C/C++)
- Example (shown in JavaScript — applies equally to all other languages):

```pascal
{**
  Randomly selects N questions from the catalogue for the chosen licence level.
  @param Catalogue  The full question catalogue
  @param Licence    Licence level ('BASE', 'NOVICE', 'HAREC')
  @param Count      Number of questions to select
  @returns          Randomly selected subset
  @raises ERangeError  If Count exceeds the number of available questions
*}
function SelectRandomQuestions(const Catalogue: TQuestionArray;
  const Licence: string; Count: Integer): TQuestionArray;
```

**Test-driven development (TDD):**

- Development follows the Red–Green–Refactor cycle: test first, then implementation
- Every function with logic (evaluation, progress calculation, question selection, language fallback …) must have tests
- Test cases cover: normal case, edge cases, error states (invalid inputs)
- Test files live in the `tests/` directory and mirror the structure of `src/` (e.g. `tests/QuizEngine_test.pas` for `src/QuizEngine.pas`)
- Test names describe the expected behaviour in plain language (e.g. `"returns empty list when count = 0"`)
- Target: test coverage ≥ 80 % for core modules (evaluation logic, progress calculation, data load/save routines)
- CI/CD: tests run automatically on every commit via a build system (e.g. a simple Makefile or a CI service)

**General conventions:**

- No global state outside the designated store modules
- Error handling explicit; no silent failures (`catch` always with logging or error propagation)
- Code style enforced by a linter tool appropriate for the chosen language
- Commit messages in English, meaningful (Conventional Commits recommended: `feat:`, `fix:`, `test:`, `docs:`)

## 21. Startseite, Branding & Fortschrittswiederherstellung / Home Screen, Branding & Progress Restoration

### DE

#### 21.1 Startseite — neutrale Themenliste

- Die Startseite zeigt eine Liste aller verfügbaren Prüfungsbereiche / Themen (z. B. Amateurfunk, Binnenschifffahrt, Führerschein …)
- Themen, die noch nicht implementiert oder freigeschaltet sind, werden **ausgegraut** dargestellt (visuell gedimmt, nicht klickbar)
- Nur freigeschaltete Themen sind interaktiv; ein Klick auf ein ausgegrautes Thema hat keinen Effekt
- Ziel: Die Startseite wirkt als generische Lernplattform, nicht als reine Amateurfunk-App

#### 21.2 Branding pro Prüfungsbereich

- Jeder Prüfungsbereich kann ein eigenes **Farbschema** und ein eigenes **Logo** haben
- Amateurfunk (RL): Akzentfarbe helles Blau (aus dem RL-Logo; exakter Hex-Wert aus der Markendefinition übernehmen); Logo des Réseau Luxembourgeois (RL) wird in der Kopfzeile angezeigt
- Das Logo wird als lokale Datei mitgeliefert (kein externer Abruf zur Laufzeit); Dateiname und Pfad in der Konfiguration hinterlegt
- Branding gilt für alle Unterseiten des gewählten Bereichs (Lernmodi, Statistik, Faktenseiten) und wird beim Zurückkehren zur Startseite zurückgesetzt
- Technische Umsetzung abhängig von der gewählten Plattform: Farbschema und Logo-Referenz werden beim Bereichswechsel gesetzt (z. B. über Variablen, Theme-Mechanismus o. ä.)
- Andere Bereiche können eigene Logos und Farben erhalten, sobald sie implementiert werden

#### 21.3 Fortschrittswiederherstellung beim Neustart

- Beim Start der Applikation wird geprüft, ob für das gewählte Prüfungsthema gespeicherter Fortschritt vorliegt
- Ist Fortschritt vorhanden, wird er automatisch geladen; der Student setzt dort fort, wo er aufgehört hat
- Gespeichert wird: bearbeitete Fragen, richtige / falsche Antworten, Zeitstempel der letzten Sitzung, Prüfungssimulationsergebnisse
- Speicherort (Phase 1): lokaler Speicher auf dem Gerät (Datei oder plattformübliche Methode, je nach gewählter Technologie)
- Speicherort (Phase 2): Server-Konto (nach Implementierung der Authentifizierung, siehe Abschnitt über Datenschutz & Sicherheit)
- Der Fortschritt ist **prüfungsbereichsspezifisch**: Amateurfunk-Fortschritt und Binnenschifffahrt-Fortschritt werden getrennt gespeichert und geladen
- Beim ersten Start eines neuen Bereichs (kein gespeicherter Fortschritt) wird mit einem leeren Zustand begonnen
- Optional: kurze Meldung beim Start (z. B. "Willkommen zurück! Du hast zuletzt Frage 42 bearbeitet.")

### EN

#### 21.1 Home screen — neutral subject list

- The home screen shows a list of all available exam subjects / topics (e.g. Amateur Radio, Inland Waterway, Driving Theory …)
- Subjects that are not yet implemented or not yet enabled are shown **greyed out** (visually dimmed, not clickable)
- Only enabled subjects are interactive; clicking a greyed-out subject has no effect
- Goal: the home screen reads as a generic learning platform, not a pure amateur radio app

#### 21.2 Branding per exam subject

- Each exam subject can have its own **colour scheme** and **logo**
- Amateur Radio (RL): accent colour light blue (from the RL logo; exact hex value taken from the brand definition); logo of the Réseau Luxembourgeois (RL) is displayed in the header
- The logo is bundled as a local file (no external fetch at runtime); filename and path stored in the configuration
- Branding applies to all sub-pages of the selected subject (study modes, statistics, fact sheets) and is reset when returning to the home screen
- Technical implementation depends on the chosen platform: colour scheme and logo reference are set on subject change (e.g. via variables, a theme mechanism or similar)
- Other subjects can receive their own logos and colours once they are implemented

#### 21.3 Progress restoration on restart

- On application start, the app checks whether saved progress exists for the selected exam subject
- If progress is found, it is loaded automatically; the student continues where they left off
- Saved data includes: answered questions, correct/incorrect responses, timestamp of last session, exam simulation results
- Speicherort (Phase 1): lokaler Speicher auf dem Gerät (Datei oder plattformübliche Methode, je nach gewählter Technologie)
- Storage (Phase 2): server account (after authentication is implemented, see Privacy & Security section)
- Progress is **subject-specific**: amateur radio progress and inland waterway progress are stored and loaded separately
- On the first start of a new subject (no saved progress), a clean state is used
- Optional: brief message on start (e.g. "Welcome back! You last answered question 42.")

## 22. Offene Fragen / Open Questions

| Nr. | Frage / Question | Status |
| --- | --- | --- |
| 1 | Welche Programmiersprache / welches Framework? (z. B. Free Pascal/Lazarus, C/C++, Rust, Python …) | Offen / Open |
| 2 | Web-App oder Desktop-App? | Offen / Open |
| 3 | Hosting: statisch (GitHub Pages) oder mit Backend? | Offen / Open |
| 4 | Wer zeichnet die ILR-Bilder neu? → KI-generiert (wird von einer KI übernommen) | Erledigt / Done – KI |
| 5 | Wer übersetzt die Fragen ins Englische und Luxemburgische? → werden vom ILR übernommen (aktuell nicht prioritär) | Zurückgestellt / Deferred |
| 6 | Wer erstellt die Erklärungen je Frage? KI-Generierung (welches Modell/Tool) oder manuelle Erstellung durch Kursleiter? | Offen / Open |
| 8 | Welche Farben / welches Branding soll die App verwenden? (RL-Logofarben? Eigenes Design?) | Offen / Open |

---

### Änderungshistorie / Changelog

- **0.3 (2026-12-10):** Projektname „Exam Navigator" festgelegt (Abschnitt 1.1); Verzeichnisstruktur `/src`, `/tests`, `/docs`, `/data/<thema>/` ergänzt (Abschnitt 1.2); Pfadverweise in Abschnitten 11, 12, 13, 20 angepasst
- **0.2 (2026-12-04):** Entwurf / Draft

*Dieses Dokument wird schrittweise erweitert. Letzte Aktualisierung: 2026-12-10*

*This document is extended step by step. Last updated: 2026-12-10*
