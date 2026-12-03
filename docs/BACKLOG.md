# Product backlog

Status: Todo unless explicitly marked Done. Stable IDs from product backlog v0.2; sprint tasks use separate S0 identifiers. Estimates omitted until stories are refined. Split large stories using suffixes, not reused IDs.

## Sprint 0 — Foundation
- [x] S0-01 Product vision and gameplay requirements agreed
- [x] S0-02 GitHub repository and local connection (user confirmed)
- [x] S0-03 Review and install project documentation
- [x] S0-04 Scaffold npm workspaces, strict TypeScript, web/server/engine/shared packages and root scripts
- [x] S0-05 Verify Node version, install, test, typecheck, build and local dev smoke test
- [x] S0-06 Review and initial commit (owner authorized the local commit)
- [ ] S0-07 Configure linting ([#4](https://github.com/BYKI4/RollFlow/issues/4))

Acceptance: minimal RollFlow web page, server health endpoint, engine smoke test, working root scripts, README verified. No gameplay features in scaffold.

## Sprint 1 — Character foundation (open)
- [ ] RF-001 Character creation/editing and domain model
  - [x] RF-001a In-memory character editor and character contracts
- [x] RF-002 Derived attributes
  - [x] RF-002a Ability modifiers and proficiency bonus
  - [x] RF-002b Standard Armor Class calculations (owner-approved)
  - [x] RF-002c Spell attack modifier and spell save DC from a manually selected ability (owner-approved)
- [x] RF-003 Standard weapons and armor
  - [x] RF-003a Weapon editing, attack bonuses and typed damage formulas
  - [x] RF-003b Standard armor selection and shield configuration (owner-approved)
- [x] RF-004 Custom equipment, artifacts and modifiers ([#2](https://github.com/BYKI4/RollFlow/issues/2)). Verified in the editor, awaiting owner acceptance.
- [ ] RF-005 Character presets and loading mechanism

Verified editor baseline (RF-001a, RF-002a, RF-003a). A level 8 Fighter with Strength 20 and a proficient Greatsword +1 gives +5 Strength modifier, +3 proficiency, +9 attack, and 2d6 + 6 slashing. Tests cover non-proficiency, negative modifiers, level boundaries, and typed damage. The project owner approved the editor UX and designated it as the reference for future screens. See [Milestones](MILESTONES.md) for acceptance status.

### Character follow-ups

- [ ] RF-003c Advanced armor and AC rules ([#3](https://github.com/BYKI4/RollFlow/issues/3))

## Sprint 2 — Combat engine
- [ ] RF-006 Physical attack resolution (manual critical damage)
- [ ] RF-007 Typed damage calculation
- [ ] RF-008 Resistance, immunity, vulnerability
- [ ] RF-009 HP, temporary HP and healing
- [ ] RF-010 Manual damage adjustments
- [ ] RF-032 Assisted spell resolution (Option B)

## Sprint 3 — Resources and effects
- [ ] RF-011 Generic resource tracking
- [ ] RF-012 Spell slots
- [ ] RF-013 Reaction flag and own-turn recovery
- [ ] RF-014 Concentration and shared reminders
- [ ] RF-015 Short/long rests
- [ ] RF-016 Temporary effects and durations (manual first)

## Sprint 4 — GM and encounters
- [ ] RF-017 Enemy creation
- [ ] RF-018 Server-side enemy visibility
- [ ] RF-019 Custom physical condition descriptions
- [ ] RF-020 Initiative and turns
- [ ] RF-021 GM overrides and undo

## Sprint 5 — Multiplayer
- [ ] RF-022 Private rooms
- [ ] RF-023 Roles and ownership
- [ ] RF-024 Real-time synchronization
- [ ] RF-025 Character and session persistence and reconnection

## Sprint 6 — Party presets
- [ ] RF-026 Paladin
- [ ] RF-027 Fighter base
- [ ] RF-028 Echo Knight
- [ ] RF-029 Rune Knight
- [ ] RF-030 Sorcerer
- [ ] RF-031 Druid

## Sprint 7 — Playtest
- [ ] RF-033 Private deployment and responsive usability
  - [ ] RF-033a Validate mobile and tablet responsiveness on physical devices ([#5](https://github.com/BYKI4/RollFlow/issues/5))
- [ ] RF-034 Real encounter playtest, feedback and bug fixes
  - [ ] RF-034a Test character editor usability with actual players ([#6](https://github.com/BYKI4/RollFlow/issues/6))

### Optional UX improvements

- [ ] RF-034b Visual polish informed by playtesting after the core workflows are functional

Sprint order is provisional. Security constraints apply from the first networked feature, not only Sprint 5. Class presets can be introduced earlier when useful. Definition of done: acceptance criteria, tests, verified checks, reviewed diff and consistent docs.
