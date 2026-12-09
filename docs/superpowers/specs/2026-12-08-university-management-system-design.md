# University Management System — EA Presentation Package

**Date:** 2026-12-08
**Status:** Draft — awaiting approval
**Owner:** user (student), built by OpenCode agent

## Intent and why

This is a university Enterprise Architecture assignment, not a production system. The deliverable that gets graded is the **architecture story**: how a university's business, application, data and technology layers fit together, illustrated with an ER diagram, a data flow diagram and a flowchart, and presented as a PDF deck. A small running API exists so the Postman tests and their screenshots are genuine evidence rather than made-up output.

The user chose:
- **Scope:** EA-focused package with a small demo API (not a full ERP).
- **Stack:** the lighter option — Node.js + built-in `node:sqlite`, not the Java/PHP + MySQL stack in the brief.
- **Build approach:** single-source spec (approach 3).
- **Framework/notation from the user's brief:** TOGAF concepts, with diagrams draw.io-editable. No ArchiMate or BPMN requirement was stated, so Mermaid diagrams with TOGAF-style four-layer vocabulary are the call.

## Goals

1. One machine-readable model is the source of truth for entities, relationships, process flows and API endpoints.
2. The three diagrams (ER, DFD, flowchart) are generated from that model, with editable source retained.
3. A small HTTP API implements every endpoint in the model and is covered by runnable tests.
4. A Postman collection is generated from the same endpoints, executed against the running API, with real screenshots saved as evidence.
5. A Jira project carries the work breakdown (epics/stories) using the same names as the model.
6. All code, diagrams, evidence, docs and the deck live in one GitHub repository.
7. A PDF presentation (~12–15 slides) explains all four EA layers and embeds the diagrams and test evidence.

## Requirements source

The user did not supply a separate marking rubric. The requirements are therefore the ones in the project description they pasted: manage student registration, course enrollment, attendance tracking, exam results, tuition fee payments and professor/employee information; cover the four EA layers; support the four named users (Admin, Student, Professor, Finance); use the four named applications (Student Portal, Professor Portal, Admin System, Payment System) and four named data stores (Student, Courses, Grades, Payments); explain TOGAF concepts with draw.io-compatible diagrams. These become the requirement IDs (R1..R8) in `docs/architecture.md` and the traceability slide. This is the agent's call and can be overridden if a rubric appears.

## Non-goals

- Full university ERP: no real authentication/authorization, no portal UIs, no payroll, no timetabling engine.
- No production deployment, no cloud infrastructure actually provisioned. Technology architecture is documented and diagrammed, not built.
- No MySQL instance; SQLite stands in for the data tier and the doc notes the migration path.

## Anti-goals (what would make this a failure)

- Fabricated Postman screenshots or diagrams that disagree with the code.
- Different names for the same concept across Jira, API, Postman, diagrams and slides.
- Asking the user to paste passwords into chat, or storing credentials in the repo.

## Constraints and environment findings

- Node 24.22.1 is installed. `npm.cmd` works; `npm.ps1` is blocked by PowerShell execution policy.
- `node:sqlite` is available in Node 24, so the API can have **zero runtime dependencies** using the built-in `http` module — no npm install needed for the server.
- No Graphviz, no Python, no global npm packages. Mermaid is not installed locally.
- Microsoft PowerPoint is installed at `C:\Program Files\Microsoft Office\root\Office16\POWERPNT.EXE`, so PPTX → PDF export via COM automation is available.
- The browser tools can drive web UIs (navigate, click, fill, upload, screenshot) and preview Mermaid files. Jira, Postman and GitHub sign-in tabs are already open; the user must sign in. No credentials are available to the agent.
- Whether the in-app browser can reach a `localhost` server must be verified early. If it cannot, Postman evidence will be captured from a public tunnel or from the Postman desktop client instead; this is the main execution risk.
- Work directory: `C:\Users\user\OneDrive\Documents\Default Project\university-management-system` (new folder; the parent is not a git repo).
- Language of all deliverables: **English** (agent's call; the user is working in English).
- The user has explicitly offered to sign in to Jira, Postman and GitHub in the open browser tabs. Local work (model, API, diagrams, slides) is sequenced first so an external sign-in problem cannot block it; external evidence is marked pending rather than claimed if sign-in fails.

## Approaches considered

1. **Code-first** — build the API, derive diagrams from it, write slides last. Real evidence, but the architecture narrative drifts toward whatever was easy to code and the presentation gets rushed. Rejected.
2. **Artifact-first** — write the EA story and diagrams, then code only what they call for. Presentation-first, but keeping code and diagrams in sync becomes a manual job. Rejected.
3. **Single-source spec** — one model file drives diagrams, API, Postman collection, Jira issues and slide content. Chosen: consistency across deliverables is automatic, which is what an EA presentation is graded on. Cost is a small generator step up front.

## How it will be built

### Repository layout

```
university-management-system/
  spec/model.json               # single source of truth
  tools/generate.mjs            # model -> Mermaid diagrams + Postman collection + Jira CSV
  tools/check-consistency.mjs   # verifies IDs/names agree across generated artifacts
  api/server.js                 # built-in http server, routes, validation
  api/db.js                     # node:sqlite connection, schema, seed
  api/schema.sql
  tests/api.test.mjs            # node:test integration tests
  diagrams/er.mmd, dfd.mmd, flowchart.mmd
  diagrams/*.png                # rendered images for the slides and README
  postman/collection.json, environment.json
  postman/screenshots/*.png     # real Postman runs
  jira/issues.csv               # epics/stories imported into Jira
  slides/presentation.pptx, presentation.pdf
  docs/README.md
  docs/architecture.md          # four-layer narrative + requirements mapping
  docs/superpowers/specs/...    # this design doc
```

### The model (`spec/model.json`)

One JSON file with five sections:

- `entities`: id, name, attributes (name, type, key, nullable), and `relations` (from entity, to entity, cardinality, label). Entities: Student, Professor, Staff, Department, Course, Enrollment, Attendance, ExamResult, Invoice, Payment.
- `processes`: id, name, inputs, outputs, dataStores, actor — used for the DFD.
- `flowSteps`: id, label, next — used for the flowchart.
- `endpoints`: id, method, path, description, requestBody, expectedStatus, responseExample.
- `ea`: the four-layer narrative outline: business functions/roles, applications, data stores, technology components — used by the slide generator and `docs/architecture.md`.

Every downstream artifact references these ids. A consistency check script fails if an endpoint in the API has no matching model id, if a diagram omits a model entity/process/step, or if a slide references an unknown id.

### API

Node's built-in `http` server on `127.0.0.1:3000` with `node:sqlite` persistence. Routes (generated from `endpoints`):

- `GET /api/health`
- Students: `POST /api/students`, `GET /api/students`, `GET /api/students/:id`
- Courses: `POST /api/courses`, `GET /api/courses`
- Enrollments: `POST /api/enrollments`, `GET /api/enrollments?studentId=`
- Attendance: `POST /api/attendance`, `GET /api/attendance?studentId=`
- Results: `POST /api/results`, `GET /api/results?studentId=`
- Payments: `POST /api/payments`, `GET /api/payments?studentId=`
- Staff: `GET /api/staff`

JSON body parsing, basic validation (required fields, numeric types), consistent `{ data, meta }` responses and 4xx errors. Seed data so every GET has visible rows on first run. `node --test tests/api.test.mjs` starts the server, exercises all endpoints and asserts status codes and payload shapes.

### Diagrams

`tools/generate.mjs` emits Mermaid source for:
- **ER diagram** — entities with attributes and labelled cardinal relationships.
- **DFD** — external actors (Student, Professor, Admin, Finance) → processes P1..P5 → data stores D1..D4, with labelled data flows.
- **Flowchart** — registration → enrollment → attendance → exam result → fee payment → clearance, with decision branches (eligibility, payment status).

Rendering: a local HTML page loads Mermaid and renders each diagram; the browser tool screenshots each diagram container to PNG. Source `.mmd` files are kept so the user can edit/import them in draw.io. The in-app preview can also display the Mermaid files directly.

### Postman

`tools/generate.mjs` emits a Postman Collection v2.1 containing one folder per domain and one request per endpoint, plus an environment with `baseUrl=http://127.0.0.1:3000`. The user logs in to Postman in the already-open tab; the collection is imported through the UI, the API is started locally, the collection is run, and screenshots of (a) a successful request/response pair, (b) a validation-error response and (c) the collection-run summary are saved under `postman/screenshots/`.

### Jira

`jira/issues.csv` contains epics and stories mirroring the four EA layers plus one epic per evidence type (API, Postman, diagrams, presentation). After the user signs in to their Jira site, the project is created and the issues imported through the browser UI; a board screenshot is saved if the UI allows it.

### GitHub

A new repository is created locally with `git init`, committed, and pushed using Git Credential Manager after the user signs in to GitHub in the browser tab. If CLI authentication fails, the files are uploaded through the GitHub web UI instead. No secrets, tokens or credentials are written into the repository. Repository name: `university-management-system` (adjustable).

**The user explicitly requires that GitHub contain only the finished results** — none of the tools, scripts, model/config, tests, dependencies, scratch files or working notes used to produce them. Only the final deliverables (diagrams as PNGs, Postman test screenshots, EA documentation and the PDF presentation) are staged. All working files stay in the local workspace and are excluded via `.gitignore`. **User's decision:** the API source is not a finished artifact and must not be uploaded. The staged result set is exactly: `diagrams/*.png`, `postman/screenshots/*.png`, `docs/architecture.md`, `docs/README.md`, and `slides/presentation.pdf`. Anything else is local-only.

### Presentation

A PPTX deck (~13 slides) built with the pptx skill: title, problem/scope, EA overview, business architecture, application architecture, data architecture + ER diagram, technology architecture, DFD, flowchart, API/Postman evidence, requirements-to-architecture traceability, deliverables/repo, conclusion. Exported to PDF via PowerPoint COM automation. Both PPTX and PDF are committed.

## What is left to the builder

- Confirm the Jira site URL and GitHub username/repository name with the user once they have signed in.
- Verify local API reachability from the browser early; choose tunnel/desktop fallback if needed.
- Choose exact slide styling and the Mermaid render route after a quick smoke test.
- All other choices above are the agent's calls and can be corrected by the user before implementation.

## Verification (before claiming completion)

- `node --test tests/api.test.mjs` passes for every endpoint.
- `node tools/check-consistency.mjs` reports zero mismatches.
- All three `.mmd` and `.png` diagram files exist and display correctly in preview.
- At least three Postman screenshots exist and show real 2xx/4xx responses.
- Jira project contains the imported epics/stories; GitHub repo contains the full tree.
- `slides/presentation.pdf` opens and has the expected slide count.
