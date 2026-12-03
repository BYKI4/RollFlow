

# Milestones

## Latest handoff

- **Completed work and components:** Sprint 1 is closed. RF-001, RF-002, RF-003, RF-004, RF-005, and RF-012a are verified and owner-approved. The editor covers the in-memory character lifecycle, Maximum HP, derived stats, weapons, armor, artifacts, presets, and manual spell slot maximums.
- **Verification:** All 149 tests in 9 files passed. Typecheck, production build, and staged whitespace checks passed. Chromium smoke checks passed at 1280 × 900, 768 × 1024, and 360 × 800 for lifecycle, derived values, the independent Armor and Spellcasting panels, indicators, and Save / Discard. Linting remains tracked under S0-07 because the repository has no lint script.
- **Owner approval and limitations:** The character editor is the approved functional UX reference. Workflows and logical section grouping are approved. Exact section positioning, styling, spacing, typography, and colors remain provisional. Character data lasts for the current page session. Browser verification used emulated viewports.
- **Publication and next steps:** Sprint 1 closure is recorded in the local commit. GitHub publication awaits owner authorization. Sprint 2 is ready for planning around physical-roll attack resolution and runtime HP. See the [backlog](BACKLOG.md) for deferred scope.

## Sprint 1 — Character foundation (completed and owner-approved)

### Character editor baseline — verified and owner-approved

RF-001a, RF-002a and RF-003a are complete. The project owner manually reviewed and approved the improved editor UX. Use it as the reference for future screens, alongside the [UX Guidelines](UX_GUIDELINES.md).

Acceptance was rechecked in the Sprint 1 derived-statistics increment. The level 8 Fighter with Strength 20 and a proficient Greatsword +1 showed +5 Strength modifier, +3 proficiency, +9 attack, and 2d6 + 6 slashing. The regression suite also covers non-proficiency, negative modifiers, level boundaries, and multiple damage types.

### Armor and spellcasting increment — verified and owner-approved

RF-002b, RF-002c and RF-003b are complete. The project owner approved this increment, including its UX. The editor calculates ordinary unarmored, light, medium and heavy Armor Class, applies a single shield bonus, and shows spell attack and spell save DC from a manually selected ability. Tests, typecheck, build, and browser smoke checks passed.

### Artifacts and modifiers — verified and owner-approved

RF-004 is implemented and owner-approved. The owner requested the Artifacts terminology, which was verified in the editor. Named, equipped artifacts contribute signed adjustments to Armor Class, weapon attack, weapon damage, spell attack, or spell save DC. Duplicate item IDs are rejected, and weapon damage is applied once per weapon to primary damage. The original increment passed 87 tests, typecheck, build, and browser checks at desktop, tablet, and phone widths.

### Character management and spell slot configuration

The owner approved the existing RF-005 editor and its unsaved change indicators. The original increment introduced validated Fighter and Druid examples and a selector that opens independent saved characters when clean. Save validates the whole draft, discard restores the saved snapshot, and Continue editing preserves the draft. RF-012a includes maximum spell slots in those same operations. The parent RF-012 remains open for runtime behavior.

### Character lifecycle and Maximum HP — verified and owner-approved

RF-001b, RF-001c and RF-001d add new drafts, named deletion confirmation, and manual Maximum HP. New characters start at level 1 with scores of 10 and no equipment. Creation and deletion remain in memory. Deleting the final saved character leaves an empty collection.

### Deferred work and retrospective

Advanced armor (RF-003c), runtime combat and HP (Sprint 2), spell slot consumption and resource management (Sprint 3), persistence and multiplayer (Sprint 5), and physical-device testing, real-player usability testing, and visual polish (Sprint 7) remain open.

Using independent saved definitions, drafts, and reusable presets made save and discard predictable. Keeping derived calculations in the engine let the editor reorganize its sections without changing rule behavior. Unit tests and browser smoke checks cover separate failure modes, especially draft validation, keyboard focus, and mobile layout. Sprint 2 can reuse the validated weapon and Maximum HP definitions as inputs to its encounter state.
