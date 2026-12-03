# RollFlow agent instructions

The GitHub repository is the shared source of truth for the Product Owner, ChatGPT, and Codex. The Product Owner sets priorities and approves decisions and increments. ChatGPT supports planning, architecture, and review. Codex implements and verifies changes. Record outcomes in the repository so each collaborator can resume from the same context.

## Before every development task

- Check the current branch and repository state with `git status --short --branch`. Review pending changes and preserve the owner's work and existing project history.
- Read the [README](README.md), [roadmap](docs/ROADMAP.md), [backlog](docs/BACKLOG.md), and [latest handoff](docs/MILESTONES.md#latest-handoff) for project status, sprint objectives, work in scope, and pending approvals.
- Review previous decisions and the relevant [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md), and [UX guidelines](docs/UX_GUIDELINES.md). Follow approved requirements and apply the UX guidelines when implementing, reviewing, or verifying frontend work.
- Identify inconsistencies between the request, approved decisions, documentation, and repository state. Resolve discrepancies using recorded decisions or ask the Product Owner when intent is unclear. Obtain explicit approval before changing an approved decision.

## After every development task

- Review the implementation against its acceptance criteria. Update project status in the [roadmap](docs/ROADMAP.md) and the relevant [backlog](docs/BACKLOG.md) entries where their status changed. Report implemented, tested, and owner-approved work separately. Record owner approval only when the Product Owner explicitly grants it.
- Record significant architectural decisions in the [architecture document](docs/ARCHITECTURE.md) and significant product decisions in the relevant requirements or UX document. Capture the decision and its rationale, and link to it from the handoff as needed. Keep documentation concise and consistent with the implementation.
- Update the [latest handoff](docs/MILESTONES.md#latest-handoff) with completed work, modified components, checks and results, known bugs or limitations, pending owner approvals, and recommended next steps. Preserve milestone history and link to existing detail.
- Reconcile related GitHub Issues and Projects with the repository documentation where access and authorization permit. Report any outstanding synchronization and which changes still require a commit or push. Obtain permission before committing or pushing, and keep credentials and secrets out of commits.

## Workflow
- Inspect existing files first. Preserve user changes and obtain permission before destructive operations.
- Implement only the requested story or increment. Keep changes small and explain any new dependency or architectural deviation.
- Use strict TypeScript, composition, pure deterministic rules functions and explicit types. Avoid unnecessary abstractions, `any`, and premature infrastructure.
- Validate untrusted input at server boundaries; enforce authorization on the server. Never send private enemy data to player clients, including logs and errors.
- No digital dice generation or automatic critical-hit handling. Players supply physical rolls and critical damage adjustments. Keep GM overrides possible.
- Test normal cases, boundaries and invalid inputs. Run relevant tests, typecheck and build; report exact outcomes and failures. Do not claim checks passed if not run.
- Update backlog only for verified work; keep stable RF IDs. Update documentation when behavior changes. Do not mark a story done merely because a stub exists.
- No paid services, external accounts, copyrighted rulebook dumps or unnecessary network calls. Do not expose secrets.

## Definition of done
Acceptance criteria met, tests added where applicable, checks run, synchronization protocol completed, documentation consistent, no unrelated changes. End with changed files, commands and results, limitations, publication status, and the recommended next step.
