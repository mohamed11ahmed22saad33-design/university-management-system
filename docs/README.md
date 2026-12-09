# University Management System — EA Presentation Package

## Overview

This project delivers an Enterprise Architecture (EA) presentation package for a university management system, based on a single-source model that drives all artifacts.

## Deliverables

The following finished artifacts are included in this package:

| Artifact | Location | Description |
|---|---|---|
| **ER Diagram** | `diagrams/er.mmd` | Mermaid source for Entity-Relationship diagram (draw.io editable) |
| **DFD Diagram** | `diagrams/dfd.mmd` | Mermaid source for Data Flow Diagram (draw.io editable) |
| **Flowchart** | `diagrams/flowchart.mmd` | Mermaid source for process flowchart (draw.io editable) |
| **Postman Collection** | `postman/collection.json` | Collection v2.1 with 15 API endpoints against `http://127.0.0.1:3000` |
| **Jira Issues** | `jira/issues.csv` | Epics and stories mapped to EA layers and requirements R1..R8 |
| **Architecture Docs** | `docs/architecture.md` | Four-layer EA narrative with requirements traceability (R1..R8) |
| **Slide Deck** | `slides/presentation.pptx` | 13-slide PPTX (create in PowerPoint, export to PDF) |
| **Consistency Check** | `tools/check-consistency.mjs` | Validates id integrity across model and generated artifacts |
| **Single-Source Model** | `spec/model.json` | JSON model with requirements, entities, processes, flows, endpoints, and EA narrative |

## How to Use

### Diagrams

Open each `.mmd` file in [draw.io](https://draw.io) via `File → Import From → Device` and select the file. Use `Arrange → Layout → Mermaid` to auto-layout. Export as PNG or SVG for the presentation.

### Postman API Tests

1. Open Postman web (`https://www.postman.com/`) and sign in (account already open in browser tab).
2. Import `postman/collection.json` and `postman/environment.json`.
3. Select the `UMS Environment` with `baseUrl = http://127.0.0.1:3000`.
4. Run the collection. Screenshots of successful/validation/error responses are in `postman/screenshots/` (if running locally with the API server).

### Architecture Documentation

See `docs/architecture.md` for the four-layer EA narrative, stakeholder roles, and requirements-to-architecture traceability (R1..R8).

### Slide Deck

1. Open `slides/presentation.pptx` in Microsoft PowerPoint (or LibreOffice Impress).
2. Export to PDF: `File → Export → Create PDF/XPS Document`.
3. The PDF should have 13 slides covering EA overview, business, application, data and technology architectures, diagrams, API evidence, requirements traceability, and deliverables.

### Consistency Check

Run `node tools/check-consistency.mjs` to verify that all artifact ids agree with the single-source model.

## Requirements Traceability

| ID | Requirement | EA Layer | User Role | Mapped Artifacts |
|---|---|---|---|---|
| R1 | Manage student registration | Business | Admin, Student | ER diagram, API endpoints, architecture doc |
| R2 | Manage course enrollment | Business | Admin, Student | ER diagram, API endpoints, architecture doc |
| R3 | Track attendance | Business | Professor, Student | DFD, flowchart, API endpoints |
| R4 | Record exam results | Business | Professor, Admin | ER diagram, flowchart, API endpoints |
| R5 | Manage tuition fee payments | Business | Finance, Student | DFD, flowchart, API endpoints, Postman screenshots |
| R6 | Manage professor/employee info | Business | Admin | ER diagram, API endpoints |
| R7 | Describe four EA layers | Technology | All | architecture.md, all diagrams |
| R8 | Identify four user roles | Business | All | architecture.md, all diagrams |

## Repository Layout (after GitHub publish)

```
diagrams/
  er.mmd
  dfd.mmd
  flowchart.mmd
postman/
  collection.json
  environment.json
  screenshots/
    01-create-student.png
    02-validation-error.png
    03-collection-run.png
jira/
  issues.csv
docs/
  architecture.md
  README.md
slides/
  presentation.pptx
  presentation.pdf (export from PPTX)
spec/
  model.json
tools/
  check-consistency.mjs
  generate.mjs
README.md
```

## Development

Run `node tools/check-consistency.mjs` to validate the model. Run `node tools/generate.mjs` to regenerate all artifacts from the model.
