# Agent Guide

## Project

- Project: `prototype-notice-gen`
- Focus feature: `공지사항 조회`
- Product platform: App only
- Product user: 일반 사용자(견주)
- Stack: Vanilla HTML, CSS, and JavaScript
- Purpose: a static LoFi prototype whose product behavior is observable to people and analysis tools.

## Always

- Keep the prototype static. Do not add frameworks, external libraries, CDNs, or build tools without an explicit request.
- Do not create sample notices or reports. Render a real empty state when shared product data is missing.
- Do not leave required actions or failure handling as stubs.
- In Windows PowerShell, read UTF-8 text with `Get-Content -Raw -Encoding UTF8 -LiteralPath <path>`.
- Use `apply_patch` for ordinary text edits. Do not push to a remote repository unless explicitly requested.
- Keep `/outputs/` out of Git tracking.

## Read Before Changing

Before changing product behavior or user-facing copy, consult the existing feature specs and linked policies for the affected user type and platform in [dialodog-policy-and-feature-docs](https://github.com/1965kickcrab/dialodog-policy-and-feature-docs). Establish how the current feature works before implementing the change. Use the revision already recorded for the task in [docs/current-spec-baseline.md](docs/current-spec-baseline.md), if present, or pin the repository's `main` to a commit.

| Change | Required references |
|---|---|
| HTML entrypoint, route, renderer, App screen, overlay, DOM hook | [docs/ui-rules.md](docs/ui-rules.md) |
| State, service, storage, membership, read receipt, latest-data handling | [docs/business-rules.md](docs/business-rules.md) |
| CSS, layout, reusable visual component | [docs/style-rules.md](docs/style-rules.md) |
| Any implementation change before handoff | [docs/validation.md](docs/validation.md) |
| Current-service evidence, task requirements, behavior coverage | [docs/current-spec-baseline.md](docs/current-spec-baseline.md) |

Read every applicable reference when a change crosses categories.
