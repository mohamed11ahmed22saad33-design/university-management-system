# University Management System — EA Package Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a consistent EA presentation package — three diagrams, a real Postman-tested demo API, Jira board, GitHub repo containing only finished artifacts, and a PDF deck — all driven by one model file.

**Architecture:** A single JSON model defines requirements, entities, relationships, processes, flow steps, endpoints and EA narrative. Generators turn it into Mermaid diagrams, a Postman collection, Jira issues and slide content; a zero-dependency Node API implements the same endpoints; a consistency checker proves the artifacts agree. Local working files stay in a dev git repo that is never pushed; a curated `release/` tree holds only deliverables for GitHub.

**Tech Stack:** Node 24.22.1, built-in `http`, built-in `node:sqlite`, Mermaid + browser screenshot rendering, Postman web, Jira Cloud, Git Credential Manager, PowerPoint COM automation, pptx skill.

**Spec:** `docs/superpowers/specs/2026-12-08-university-management-system-design.md`

## Global Constraints

- Use `npm.cmd`, never `npm.ps1` (PowerShell execution policy blocks `npm.ps1`).
- No runtime npm dependencies for the API; use built-in `http` and `node:sqlite` only.
- API binds `127.0.0.1:3000`; environment variable `baseUrl` is `http://127.0.0.1:3000`.
- All deliverables are in English.
- Diagrams use TOGAF-style four-layer vocabulary and must be draw.io-editable (Mermaid source retained locally).
- No passwords, tokens or credentials in chat or in any committed file.
- GitHub receives **only**: `diagrams/*.png`, `postman/screenshots/*.png`, `docs/architecture.md`, `docs/README.md`, `slides/presentation.pdf`.
- The dev git repo at the project root is local-only and is never pushed.
- Browser sign-in tabs exist for Jira, Postman and GitHub; GitHub still shows "Sign in" and must be re-authenticated before publishing.
- Atlassian is signed in as Mohamed Ahmed but no Jira site was visited; obtain a site URL or create a free site during Task 6.

## Review Focus

1. **GitHub actually contains only the result** — a stray tools/ or api/ file would violate the user's explicit instruction. Test: `tests/release.test.mjs` asserts the staged file list is exactly the allowlist before push (Task 9).
2. **GitHub authentication** — the tab currently shows "Sign in"; a push attempt could fail silently or hang. Test: verify authenticated identity in the browser before the push step (Task 9).
3. **Browser-to-localhost reachability** — if the in-app browser cannot open `http://127.0.0.1:3000`, Postman evidence would be fabricated or impossible. Test: open the health endpoint in the browser and assert a 200 JSON body before capturing screenshots (Task 5).
4. **Name drift across artifacts** — "enrollment" must be the same id in model, diagrams, API routes, Postman requests and slides. Test: `tools/check-consistency.mjs` run in Tasks 1, 3, 7 and 8.
5. **Missing Jira site / project-create rights** — the account has no visited Jira site, so a board may not be creatable. Test: browser assertion that the created project contains the imported epics and stories; otherwise record "evidence pending" rather than claiming success (Task 6).

---

### Task 1: Single-source model and consistency checker

**Files:**
- Create: `spec/model.json`
- Create: `tools/check-consistency.mjs`
- Create: `tests/model.test.mjs`
- Modify: root dev repo via `git init` (local only)

**Interfaces:**
- Consumes: nothing.
- Produces: `spec/model.json` with top-level arrays/objects `requirements`, `entities`, `processes`, `flowSteps`, `endpoints`, `ea`. Requirement ids `R1..R8`. Entity shape `{ id, name, attributes: [{ name, type, key, nullable }], relations: [{ from, to, cardinality, label }] }`. Endpoint shape `{ id, method, path, description, requestBody?, expectedStatus, responseExample }`. `tools/check-consistency.mjs` exports `check(model, root)` → `{ ok, errors: string[] }` and exits 1 when `ok` is false.

- [ ] **Step 1: Write the failing test**

`tests/model.test.mjs` asserts: `requirements` has ids `R1..R8` and covers registration, enrollment, attendance, results, payments, staff, four EA layers, four user roles; `entities` includes Student, Course, Enrollment, Attendance, ExamResult, Payment, Professor, Staff; every `relations[].from/to` resolves to an entity id; every endpoint id is unique.

- [ ] **Step 2: Run it to see it fail**

Run `node --test tests/model.test.mjs`. Expected: FAIL, model file missing.

- [ ] **Step 3: Initialize the local dev repo and write the model**

Run `git init` at the project root. Write `spec/model.json` with the entities, relations, processes, flow steps, endpoints and `ea` outline listed in the spec. No generated files yet.

- [ ] **Step 4: Implement the checker**

Implement `check(model, root)` in `tools/check-consistency.mjs`: validate id uniqueness, relation targets, endpoint paths, requirement ids, and that each generated artifact referenced by later tasks declares the ids it uses. CLI prints errors and exits 1.

- [ ] **Step 5: Run tests and checker**

Run `node --test tests/model.test.mjs` then `node tools/check-consistency.mjs`. Expected: PASS for both.

- [ ] **Step 6: Commit locally**

`git add spec/model.json tools/check-consistency.mjs tests/model.test.mjs && git commit -m "feat: single-source EA model and consistency checker"`. Do not push.

---

### Task 2: Demo API with SQLite and integration tests

**Files:**
- Create: `api/db.js`
- Create: `api/server.js`
- Create: `tests/api.test.mjs`

**Interfaces:**
- Consumes: `spec/model.json` endpoint ids, methods, paths and payload fields.
- Produces: `openDatabase(file = ':memory:')` → `DatabaseSync`; `initialize(db)` creates tables and seed rows; `createServer(db)` → `http.Server`; `startServer(port = 3000, file = 'api/ums.db')` → `{ server, close }`.

- [ ] **Step 1: Write failing API tests**

`tests/api.test.mjs` starts `createServer(openDatabase())` after `initialize(db)` on an ephemeral port and asserts: `GET /api/health` → 200 with `{ data: { status: "ok" } }`; `POST /api/students` with a valid body → 201 and echoed id; `GET /api/students` → 200 with at least the seeded rows plus the created one; `POST /api/students` with missing `name` → 400; `GET /api/students/:id` for a missing id → 404; `POST /api/enrollments` referencing an unknown student → 400; `GET /api/attendance?studentId=` filters correctly; `GET /api/results`, `GET /api/payments`, `GET /api/staff`, `GET /api/courses` all return 200 arrays.

- [ ] **Step 2: Run tests to verify failure**

Run `node --test tests/api.test.mjs`. Expected: FAIL, `api/db.js` missing.

- [ ] **Step 3: Implement the database layer**

In `api/db.js`, implement `openDatabase(file = ':memory:')` and `initialize(db)`. Tables: students, professors, staff, departments, courses, enrollments, attendance, exam_results, invoices, payments. Seed two students, two courses and one row in each other table so all GETs have visible data.

- [ ] **Step 4: Implement the HTTP server**

In `api/server.js`, implement `createServer(db)` and `startServer(port = 3000, file = 'api/ums.db')`. Route table must be derived from `spec/model.json` `endpoints`; JSON body parsing with size limit; validation returning `{ error, details }` with 400/404; success responses shaped `{ data, meta }`.

- [ ] **Step 5: Run tests and consistency checker**

Run `node --test tests/api.test.mjs` and `node tools/check-consistency.mjs`. Expected: PASS, zero drift errors.

- [ ] **Step 6: Commit locally**

`git add api tests/api.test.mjs && git commit -m "feat: demo API with SQLite and integration tests"`.

---

### Task 3: Generate diagrams, Postman collection and Jira issues from the model

**Files:**
- Create: `tools/generate.mjs`
- Create: `diagrams/er.mmd`, `diagrams/dfd.mmd`, `diagrams/flowchart.mmd`
- Create: `postman/collection.json`, `postman/environment.json`
- Create: `jira/issues.csv`
- Create: `slides/content.json`
- Create: `tests/generate.test.mjs`

**Interfaces:**
- Consumes: `spec/model.json`.
- Produces: `generateAll(model, outDir = process.cwd())` writing the five generated outputs above; every generated artifact embeds the source ids (`E*` entities, `P*` processes, `F*` flow steps, `API-*` endpoints, `R*` requirements).

- [ ] **Step 1: Write failing generator tests**

`tests/generate.test.mjs` calls `generateAll(model, tmpDir)` and asserts: each `.mmd` file contains all entity/process/flow labels; `postman/collection.json` has one request per `endpoints` entry with `{{baseUrl}}` prefixes; `postman/environment.json` defines `baseUrl`; `jira/issues.csv` has an epic per EA layer plus API, Postman, diagrams, presentation epics and at least 8 stories; `slides/content.json` contains 12–15 slide objects referencing valid requirement ids.

- [ ] **Step 2: Run tests to verify failure**

Run `node --test tests/generate.test.mjs`. Expected: FAIL, generator missing.

- [ ] **Step 3: Implement the generator**

Implement `tools/generate.mjs` with Mermaid `erDiagram`, `flowchart` and DFD-style `flowchart` templates built from model arrays; Postman Collection v2.1 with folders per domain; CSV with Type/Summary/Description columns; slide outline from `ea` and requirement ids. All output paths relative to `outDir`.

- [ ] **Step 4: Run generator, tests and consistency checker**

Run `node tools/generate.mjs`, `node --test tests/generate.test.mjs`, `node tools/check-consistency.mjs`. Expected: PASS on all three.

- [ ] **Step 5: Commit locally**

`git add tools/generate.mjs diagrams/*.mmd postman/*.json jira/issues.csv slides/content.json tests/generate.test.mjs && git commit -m "feat: generate diagrams, Postman collection and Jira issues from model"`.

---

### Task 4: Render the three diagrams to PNG

**Files:**
- Create: `tools/render-diagrams.html` (local only)
- Create: `diagrams/er.png`, `diagrams/dfd.png`, `diagrams/flowchart.png` (deliverables)
- Modify: `tests/generate.test.mjs`

**Interfaces:**
- Consumes: `diagrams/*.mmd`.
- Produces: three PNGs at `diagrams/<name>.png` suitable for embedding in slides.

- [ ] **Step 1: Add a failing PNG assertion**

Add to `tests/generate.test.mjs`: each of the three PNG files exists and is larger than 10 KB. Run `node --test tests/generate.test.mjs`. Expected: FAIL, PNGs missing.

- [ ] **Step 2: Build the local render page**

Create `tools/render-diagrams.html` that loads Mermaid and renders the three `.mmd` sources into labelled containers with white backgrounds. Do not commit this file to the release tree.

- [ ] **Step 3: Render and screenshot**

Open the render page in the in-app browser, call Mermaid's render for each diagram, and capture each container with `browser.screenshot({ tabID, ref, format: "png" })`. Save returned server-local files to `diagrams/er.png`, `diagrams/dfd.png`, `diagrams/flowchart.png`. Preview each PNG to confirm legibility.

- [ ] **Step 4: Run the test again**

Run `node --test tests/generate.test.mjs`. Expected: PASS, all three PNGs present and non-trivial.

- [ ] **Step 5: Commit locally**

`git add diagrams/*.png tools/render-diagrams.html tests/generate.test.mjs && git commit -m "feat: render ER, DFD and flowchart diagrams to PNG"`.

---

### Task 5: Capture genuine Postman test evidence

**Files:**
- Create: `postman/screenshots/01-create-student.png`
- Create: `postman/screenshots/02-validation-error.png`
- Create: `postman/screenshots/03-collection-run.png`
- Create: `tests/evidence.test.mjs`

**Interfaces:**
- Consumes: `postman/collection.json`, `postman/environment.json`, `startServer` from `api/server.js`.
- Produces: three real Postman screenshots; a test that fails when any is missing or empty.

- [ ] **Step 1: Write the failing evidence test**

`tests/evidence.test.mjs` asserts the three screenshot paths exist and exceed 10 KB. Run it. Expected: FAIL.

- [ ] **Step 2: Verify localhost reachability from the browser**

Start the API with `startServer(3000)`. Open `http://127.0.0.1:3000/api/health` in the in-app browser and assert the response body contains `"status":"ok"`. If unreachable, stop and resolve reachability (public tunnel or Postman desktop) before continuing — do not fabricate evidence.

- [ ] **Step 3: Import and run the collection in Postman**

In the signed-in Postman tab, import `postman/collection.json` and `postman/environment.json`, select the environment, and run the collection against the local API. Confirm all 200-level requests succeed and the validation request returns 400.

- [ ] **Step 4: Capture the three screenshots**

Capture with `browser.screenshot`: (a) a successful POST/GET response pair, (b) the 400 validation response, (c) the collection-run summary. Save to the three paths above and preview each.

- [ ] **Step 5: Run the evidence test**

Run `node --test tests/evidence.test.mjs`. Expected: PASS.

- [ ] **Step 6: Commit locally**

`git add postman/screenshots tests/evidence.test.mjs && git commit -m "feat: capture real Postman API test evidence"`.

---

### Task 6: Create the Jira board and import issues

**Files:**
- Consumes: `jira/issues.csv`
- Produces: a Jira project with epics/stories; a local note `jira/BOARD.md` recording project key and issue counts (local only).

**Interfaces:**
- Consumes: `jira/issues.csv` rows.
- Produces: `jira/BOARD.md` with the project key, board URL and counts, used by the presentation's deliverables slide.

- [ ] **Step 1: Establish a Jira site**

In the signed-in Atlassian tab, find the Jira site URL. If the account has no site, create a free Jira Cloud site. Record the URL in `jira/BOARD.md`. Expected: a reachable Jira site.

- [ ] **Step 2: Create the project**

Create a company-managed Scrum project named `University Management System` with key `UMS`. Expected: project dashboard loads.

- [ ] **Step 3: Import the issues**

Import or create the epics and stories from `jira/issues.csv`. Expected: at least 5 epics and 8 stories visible in the backlog.

- [ ] **Step 4: Verify and record**

Use the Jira UI search with `project = UMS` to confirm the issue count, then write the counts and board URL to `jira/BOARD.md`. If project creation is not permitted, write `evidence pending` instead — never claim a board that does not exist.

- [ ] **Step 5: Commit locally**

`git add jira/BOARD.md && git commit -m "feat: create Jira board and import architecture issues"`.

---

### Task 7: Write the EA architecture documentation

**Files:**
- Create: `docs/architecture.md`
- Create: `docs/README.md`
- Modify: `tests/model.test.mjs`

**Interfaces:**
- Consumes: `spec/model.json` requirements, `ea` outline and diagram filenames.
- Produces: requirement ids `R1..R8` mapped to business/application/data/technology architecture decisions in `docs/architecture.md`; a README describing the deliverables and how to view them.

- [ ] **Step 1: Add failing documentation tests**

Extend `tests/model.test.mjs`: `docs/architecture.md` contains headings for all four EA layers, every requirement id R1..R8, and references to all three diagram PNGs; `docs/README.md` exists. Run tests. Expected: FAIL.

- [ ] **Step 2: Write the architecture document**

Write `docs/architecture.md` with: scope, stakeholders and roles, business architecture, application architecture, data architecture (ER summary), technology architecture, requirements-to-architecture table for R1..R8, and links to diagram PNGs.

- [ ] **Step 3: Write the README**

Write `docs/README.md` listing only the finished artifacts, how to open the PDF and diagrams, and the Jira/GitHub locations. No tooling instructions in the release copy.

- [ ] **Step 4: Run documentation and consistency tests**

Run `node --test tests/model.test.mjs` and `node tools/check-consistency.mjs`. Expected: PASS.

- [ ] **Step 5: Commit locally**

`git add docs/architecture.md docs/README.md tests/model.test.mjs && git commit -m "docs: four-layer architecture narrative and requirements mapping"`.

---

### Task 8: Build the PPTX and export the PDF presentation

**Files:**
- Create: `slides/presentation.pptx` (local only)
- Create: `slides/presentation.pdf` (deliverable)
- Create: `tests/slides.test.mjs`

**Interfaces:**
- Consumes: `slides/content.json`, `diagrams/*.png`, `postman/screenshots/*.png`, `docs/architecture.md`.
- Produces: a 12–15 slide deck and a PDF with the same slide count.

**Required sub-skill:** use `pptx` to build the deck.

- [ ] **Step 1: Write failing deck tests**

`tests/slides.test.mjs` asserts `slides/presentation.pdf` exists, starts with `%PDF`, and contains at least 12 pages (count `/Type /Page` occurrences or use PowerPoint COM page count). Run it. Expected: FAIL.

- [ ] **Step 2: Build the PPTX**

Using the pptx skill, build 13 slides in this order: title; problem and scope; EA overview; business architecture; application architecture; data architecture + ER image; technology architecture; DFD image; flowchart image; API and Postman evidence (screenshot); requirements traceability; deliverables and repo; conclusion. Use the diagram and screenshot PNGs directly.

- [ ] **Step 3: Export PDF via PowerPoint COM**

Run PowerShell automation opening `slides/presentation.pptx` in `C:\Program Files\Microsoft Office\root\Office16\POWERPNT.EXE` and saving as `slides/presentation.pdf`. Expected: file written, no COM error.

- [ ] **Step 4: Verify visually and by test**

Preview the PDF in the in-app browser; check first, diagram and evidence slides are legible. Run `node --test tests/slides.test.mjs`. Expected: PASS.

- [ ] **Step 5: Commit locally**

`git add slides/presentation.pptx slides/presentation.pdf tests/slides.test.mjs && git commit -m "feat: build EA presentation and export PDF"`.

---

### Task 9: Publish only the finished artifacts to GitHub

**Files:**
- Create: `release/` containing only the allowlisted deliverables
- Create: `tests/release.test.mjs`

**Interfaces:**
- Consumes: the deliverables from Tasks 4, 5, 7 and 8.
- Produces: a GitHub repository whose tree is exactly `diagrams/*.png`, `postman/screenshots/*.png`, `docs/architecture.md`, `docs/README.md`, `slides/presentation.pdf`.

- [ ] **Step 1: Write the failing release test**

`tests/release.test.mjs` enumerates `release/` recursively and asserts every file matches the allowlist and that at least one file from each of the four groups exists. Run it. Expected: FAIL.

- [ ] **Step 2: Assemble the release tree**

Copy only: `diagrams/er.png`, `diagrams/dfd.png`, `diagrams/flowchart.png`; `postman/screenshots/*.png`; `docs/architecture.md`, `docs/README.md`; `slides/presentation.pdf` into `release/` preserving those paths. Nothing else.

- [ ] **Step 3: Run the release test and the consistency checker**

Run `node --test tests/release.test.mjs` and `node tools/check-consistency.mjs`. Expected: PASS, release tree has no extra files.

- [ ] **Step 4: Confirm GitHub authentication**

In the GitHub browser tab, confirm the avatar/signed-in identity (it currently shows "Sign in"). If not signed in, ask the user to sign in again before proceeding. Expected: authenticated identity visible.

- [ ] **Step 5: Create, commit and push the results repo**

Run `git init`, `git add -A`, `git commit -m "University Management System — EA presentation deliverables"` inside `release/`, create the remote `university-management-system`, and push via Git Credential Manager; if CLI auth fails, upload the allowlisted files through the GitHub web UI instead. Expected: push succeeds.

- [ ] **Step 6: Verify the remote tree**

Open the repository in the browser and confirm only the allowlisted files are visible. Expected: no `tools/`, `api/`, `spec/`, `tests/`, `.mmd`, `.pptx` or scratch files in the remote tree.
