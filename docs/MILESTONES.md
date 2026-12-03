# Milestones

## Latest handoff

- **Completed work and components:** Prepared the initial repository baseline with the npm workspace, application source, tests, project documentation, and shared GitHub workflow in [AGENTS.md](../AGENTS.md). The owner authorized the local commit under S0-06.
- **Verification:** Before the initial commit, all 87 tests, typecheck, and build passed. The browser checks for RF-004 are recorded below.
- **Known bugs and limitations:** GitHub publication is pending. Linting is tracked under S0-07.
- **Pending owner approvals:** RF-004 remains implemented and tested, awaiting acceptance.
- **Next steps:** The owner will push the local `main` branch. After RF-004 acceptance, the next recommended implementation is RF-005.

## Sprint 1 — Character foundation (open)

### Character editor baseline — verified and owner-approved

RF-001a, RF-002a and RF-003a are complete. The project owner manually reviewed and approved the improved editor UX. Use it as the reference for future screens, alongside the [UX Guidelines](UX_GUIDELINES.md).

Acceptance was rechecked in the Sprint 1 derived-statistics increment. The level 8 Fighter with Strength 20 and a proficient Greatsword +1 showed +5 Strength modifier, +3 proficiency, +9 attack, and 2d6 + 6 slashing. The regression suite also covers non-proficiency, negative modifiers, level boundaries, and multiple damage types.

### Armor and spellcasting increment — verified and owner-approved

RF-002b, RF-002c and RF-003b are complete. The project owner approved this increment, including its UX. The editor calculates ordinary unarmored, light, medium and heavy Armor Class, applies a single shield bonus, and shows spell attack and spell save DC from a manually selected ability. Tests, typecheck, build, and browser smoke checks passed.

### Custom equipment and modifiers — verified, awaiting owner acceptance

RF-004 is implemented. Named, equipped items contribute signed adjustments to Armor Class, weapon attack, weapon damage, spell attack, or spell save DC. The editor supports adding, editing, unequipping, and removing sources with live recalculation. Duplicate item IDs are rejected, and weapon damage is applied once per weapon to primary damage. All 87 tests, typecheck, and build passed. Browser checks passed at 1280 × 900, 768 × 1024, and 360 × 800, including the armor, spellcasting, and Greatsword regressions.

### Remaining Sprint 1 scope

RF-001 and RF-005 remain open. RF-004 awaits owner acceptance. Advanced armor is tracked under RF-003c, and character persistence is tracked under RF-025. Physical-device responsiveness and real-player usability testing remain open under RF-033a and RF-034a. See the [backlog](BACKLOG.md) for story details and [roadmap](ROADMAP.md) for their milestones.
