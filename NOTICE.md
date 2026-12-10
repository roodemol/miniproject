# Notices and attributions — Exam Navigator

This file records the copyright holders and licences that apply to the different parts of the
project. It is referenced by `data/amateurfunk-ilr/ilr-questions.data.json` ("see NOTICE.md").

## 1. Software — Exam Navigator

- **Copyright:** © 2026 Gilles Risch - LX3GR (Réseau Luxembourgeois)
- **Licence:** European Union Public Licence v. 1.2 (EUPL-1.2) — full text in [`LICENSE`](LICENSE)

Only the project's own source code and the files it produces are covered by the EUPL-1.2.

## 2. Question catalogue, figures and source documents

- **Copyright:** © ILR – Institut Luxembourgeois de Régulation
- **Source:** *Catalogue de questions d'examen radioamateur*, edition February 2024.
- **Location:** `data/amateurfunk-ilr/` (`ilr-questions.data.json`, `questions/qNNN/`, `ilr/*.pdf`)
- **Licence:** **not covered by the EUPL-1.2 of the software.** All rights reserved by ILR.
  Used in the Exam Navigator with permission; redistribution is governed by ILR's terms.

The RL logo under `data/amateurfunk-ilr/rl/img/` is the property of the Réseau Luxembourgeois (RL)
and is used as the sponsor branding of the amateur-radio area.

## 3. Third-party software components

The application depends on the following libraries, each keeping its own licence (typically
compatible with the EUPL-1.2 as a distributed dependency):

| Component | Licence | Copyright holder |
|-----------|---------|------------------|
| FastAPI   | MIT License | © Sebastián Ramírez |
| Uvicorn   | BSD 3-Clause License | © Encode OSS Ltd |
| Jinja2    | BSD 3-Clause License | © Pallets |

Their full licence texts are distributed with the respective packages.

## 4. Development tooling (not part of the runtime artefact)

- **GSE-One** methodology plugin — used for development; see its own distribution for its licence.
- **pytest** (testing) — MIT License.
