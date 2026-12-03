
# Product backlog

Status: Todo unless explicitly marked Done. Stable IDs from product backlog v0.2; sprint tasks use separate S0 identifiers. Estimates omitted until stories are refined. Split large stories using suffixes, not reused IDs.

## Sprint 0 — Foundation
- [x] S0-01 Product vision and gameplay requirements agreed
- [x] S0-02 GitHub repository and local connection (user confirmed)
- [x] S0-03 Review and install project documentation
- [x] S0-04 Scaffold npm workspaces, strict TypeScript, web/server/engine/shared packages and root scripts
- [x] S0-05 Verify Node version, install, test, typecheck, build and local dev smoke test
- [x] S0-06 Review and initial commit (published to GitHub by the owner)
- [ ] S0-07 Configure linting ([#4](https://github.com/BYKI4/RollFlow/issues/4))

Acceptance: minimal RollFlow web page, server health endpoint, engine smoke test, working root scripts, README verified. No gameplay features in scaffold.

## Sprint 1 — Character foundation (completed and owner-approved)
- [x] RF-001 Character creation/editing and domain model
  - [x] RF-001a In-memory character editor and character contracts
  - [x] RF-001b Character creation workflow using an unsaved level 1 draft and the existing Save / Discard dialog.
  - [x] RF-001c Confirmed character deletion by stable ID, with a fallback selection or an empty state.
  - [x] RF-001d Manual Maximum HP configuration and positive whole-number validation at save.
- [x] RF-002 Derived attributes
  - [x] RF-002a Ability modifiers and proficiency bonus
  - [x] RF-002b Standard Armor Class calculations (owner-approved)
  - [x] RF-002c Spell attack modifier and spell save DC from a manually selected ability (owner-approved)
- [x] RF-003 Standard weapons and armor
  - [x] RF-003a Weapon editing, attack bonuses and typed damage formulas
  - [x] RF-003b Standard armor selection and shield configuration (owner-approved)
- [x] RF-004 Artifacts and modifiers ([#2](https://github.com/BYKI4/RollFlow/issues/2)). Owner-approved; updated artifact labels verified.
- [x] RF-005 Character presets and in-memory saved characters. The owner approved the existing editor and unsaved change indicators.
  - Choose a saved character to open its last saved version immediately. Saved definitions, drafts, and reusable presets are independent.
  - Detect nested changes, including spell slots, and disable switching until the draft is saved, discarded, or restored by hand. The dialog offers Save changes, Discard changes and Continue editing. Save validates the full draft, and discard can restore a saved character from an invalid draft.
  - Show unsaved modifications at edited fields and in collapsed items or collections. Clear their indicators when the draft matches the saved values.
- [x] RF-012a Manual maximum spell slot configuration. Unique levels 1–9, non-negative whole-number maximums, ascending display, and full character save and discard integration in the approved Spellcasting section.

Verified editor baseline (RF-001a, RF-002a, RF-003a). A level 8 Fighter with Strength 20 and a proficient Greatsword +1 gives +5 Strength modifier, +3 proficiency, +9 attack, and 2d6 + 6 slashing. Tests cover non-proficiency, negative modifiers, level boundaries, and typed damage. The owner approved the editor's workflows and section grouping as the functional UX reference. See [Milestones](MILESTONES.md) for closure and verification.

### Deferred character follow-ups

- [ ] RF-003c Advanced armor and AC rules ([#3](https://github.com/BYKI4/RollFlow/issues/3))

## Sprint 2 — Combat engine
- [ ] RF-006 Physical attack resolution (manual critical damage)
- [ ] RF-007 Typed damage calculation
- [ ] RF-008 Resistance, immunity, vulnerability
- [ ] RF-009 HP, temporary HP and healing
  - [ ] RF-009a Manual Heal action with validated player-entered totals and maximum HP cap
- [ ] RF-010 Manual damage adjustments
- [ ] RF-032 Assisted spell resolution (Option B)

## Sprint 3 — Resources and effects
- [ ] RF-011 Generic resource tracking
- [ ] RF-012 Spell slots
  - [ ] RF-012b Spell slot consumption, remaining quantities and recovery (Sprint 3). Configuration is tracked under RF-012a in Sprint 1.
- [ ] RF-013 Reaction flag and own-turn recovery
- [ ] RF-014 Concentration and shared reminders
- [ ] RF-015 Short/long rests
- [ ] RF-016 Temporary effects and durations (manual first)
- [ ] RF-035 Generic consumable inventory with manual quantity adjustment and no rest recovery
  - [ ] RF-035a Healing potion use as one consumption and healing operation

## Sprint 4 — GM and encounters
- [ ] RF-017 Enemy creation
- [ ] RF-018 Server-side enemy visibility
- [ ] RF-019 Custom physical condition descriptions
- [ ] RF-020 Initiative and turns
- [ ] RF-021 GM overrides and undo
- [ ] RF-036 DM overview of current and maximum HP, temporary HP, consumables, spell slots, class resources, reaction and effects

## Sprint 5 — Multiplayer
- [ ] RF-022 Private rooms
- [ ] RF-023 Roles and ownership
- [ ] RF-024 Authoritative real-time synchronization, including the RF-036 resource overview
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
