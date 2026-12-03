# Architecture

## Proposed baseline
Modular monolith; TypeScript, React/Vite, Tailwind CSS, Node.js/Express, Socket.IO, SQLite (later), Vitest, Zod and npm workspaces. Node 24 LTS. No database or network multiplayer needed for initial character increment.

```
apps/web/          React UI
apps/server/       authoritative server, application services
packages/engine/   deterministic domain rules and presets
packages/shared/   public contracts and validation schemas
docs/              requirements, architecture, backlog
```

Web uses public shared contracts and calls the pure engine directly for local previews. The server currently serves only health checks. Future authoritative gameplay routes should use shared contracts and the engine. Engine never imports UI, network or database code. Shared must not export secret encounter state to clients. Use package exports and strict TypeScript. Keep domain state serializable; prefer composition over class inheritance.

## Domain model (evolve incrementally)
CharacterDefinition: identity, race/class/subclass, level, maximum HP, final ability scores, equipment, proficiencies and overrides. CharacterState: current and temporary HP, resources and active effects. Combatant: encounter identity referencing character state or enemy state, initiative, reaction flag. Encounter: combatants, turn order, round and history. GameSession: membership, ownership and roles. Weapon: attack ability, proficiency, attack bonus, typed damage components. Each component explicitly defines its dice, flat bonus and whether it receives an ability modifier. Ability, Modifier, Resource, Effect and ClassPreset are composable data; complex behavior may use explicit rule handlers. Resource recovery policies distinguish own-turn, short rest, long rest and manual; short-rest resources also recover on long rest. VisibilityPolicy defines server-side projections.

## Rules and state
Pure calculations: floor((score-10)/2), proficiency 2+floor((level-1)/4) for levels 1–20. Validate domain bounds. Attack bonus = ability modifier + proficiency if applicable + attack bonuses. Damage uses supplied physical rolls and component-specific modifiers. Critical damage is manually supplied. Preserve damage types and avoid double counting bonuses. Define rounding and stacking in tests before implementing advanced rules.

Server is authoritative: authenticate membership and ownership, validate command, apply deterministic rules, persist when enabled, broadcast role-filtered snapshots/events. Do not trust client totals. Use unique command/check IDs and serialized room updates or equivalent concurrency controls to avoid duplicate damage or double resolution. A damage event can create a concentration reminder; ending concentration removes linked modeled effects. Undo must preserve consistency across affected state; implementation deferred until relevant sprint.

Persistence: SQLite later, with explicit schema migrations and transaction boundaries. Persist character state across encounters. Start with in-memory or local prototype state only; document data loss on restart. No event sourcing requirement.

## Testing
Vitest unit tests for rules, boundary and invalid inputs; later integration tests for authorization, visibility, duplicate commands, synchronization and persistence. UI smoke tests for mobile workflows. Keep engine independent and testable without server/browser.

## First increment
Character and weapon models, ability/proficiency calculations, attack and damage formula generation, tests, basic character editor. Example: level 8 Fighter, STR 20, proficient Greatsword +1 -> +9 attack and 2d6+6 slashing. Nonproficient and negative ability modifier cases must work. No attack resolution, class automation or persistence yet.

The editor accepts final ability scores from 1 to 30. Each weapon has one primary damage component plus optional extra components. The magic bonus applies once to attack and once to primary damage. A separate equipment adjustment applies to attack, and each damage component has its own flat adjustment and ability-modifier toggle. Zero dice represents flat damage. Formulas preserve signed modifiers and damage types for physical rolls.

## Armor and spellcasting increment

Character definitions can include one standard armor selection, a shield toggle, and one manually selected spellcasting ability. The new fields are optional so older definitions still validate. Absent armor equipment uses ordinary unarmored AC and no shield. Absent spellcasting ability leaves spell statistics unset.

The editor groups Armor Class, armor selection, and shields in Armor. The separate Spellcasting section groups the optional casting ability, calculated spell statistics, and slot configuration. Both panels use the same character draft and Save / Discard workflow.

The engine owns the standard armor catalog and calculations. Unarmored AC is 10 plus the Dexterity modifier. Light armor uses the full modifier, medium armor caps positive Dexterity at +2 and preserves penalties, and heavy armor ignores Dexterity. An equipped shield adds +2. Spell attack uses proficiency plus the selected ability modifier, and spell save DC is 8 plus spell attack. The editor renders live results from the engine. Players choose equipment and spellcasting ability manually. Armor proficiency effects, Strength requirements, magical equipment bonuses, and special AC formulas are outside this increment. [2014 Equipment rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/equipment) · [2014 Character Creation rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/step-by-step-characters) · [2014 Spellcasting rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/spellcasting)

## Artifacts and modifiers

Each optional custom equipment entry has an ID, a display name, equipped state, and at most one signed integer adjustment per supported target. Older character data may omit the custom equipment list. The shared schema rejects repeated IDs, and the engine validates the list before applying each equipped source once. Distinct equipped sources stack additively.

Armor Class adjustments apply after standard armor and the shield bonus. Weapon attack and damage adjustments apply to every weapon on the character, with damage adjustments applied once to each weapon's primary damage component. Spell attack and spell save DC are independent targets. Existing weapon-specific settings can still carry adjustments scoped to an individual weapon. Enter a given bonus through a single source. Conditional effects, item-specific stacking rules, and equipment slots remain outside this model.

## Character presets and saved characters

The engine owns built-in presets. Parsing through the shared `characterDefinitionSchema` seeds independent saved definitions in the editor's in-memory session. The active draft is another copy. A save validates the whole draft and replaces only the active saved definition. Discarding and switching cleanly each restore a fresh copy and remount the editor fields. RF-025 owns persistence across reloads.

The web session distinguishes editing an existing character, creating an unsaved draft, and an empty saved collection. Creation keeps the previous selection and a defaults snapshot for field markers. The session assigns monotonic IDs to new saved characters. Confirmed deletion checks the current saved ID and dirty state, then selects the next entry or the previous one if the deleted entry was last. Removing the final entry leaves an empty collection until creation or page reload.

The character definition schema accepts older definitions with omitted Maximum HP. The save schema requires a positive whole number. Demonstration presets use explicit sample values of 52 for the Fighter and 24 for the Druid. These values are examples entered by hand and have no linkage to class, level, or Constitution.

The web session compares the full draft with its saved definition, independent of object key order and spell slot row order. Absent optional equipment or slots are equivalent to their empty defaults, and absent artifact modifiers are equivalent to zero. Invalid artifact entries remain in the draft for validation while derived previews use the last valid artifact values. The switch operation also checks for unsaved changes so the disabled selector is backed by an application-level guard.

Unsaved-edit indicators use the same comparison as the session, with row identity for matching saved weapons, damage components, spell slots, and artifacts. Indicators apply to editable inputs and section summaries. Derived values continue to render from the draft and carry no edit indicators.

`CharacterDefinition.spellSlots` is an optional list of unique level and maximum pairs. The editor displays the pairs in ascending order. Class and level changes leave these manual values alone. Future remaining quantities, consumption and recovery belong to runtime character state under RF-012b.

## Sprint 1 closure

The Product Owner approved the in-memory character lifecycle, whole-definition validation and editing workflow, and the editor's logical sections, including separate Armor and Spellcasting panels. The editor is the functional UX reference for future screens. Exact placement, styling, spacing, typography, and colors remain provisional. Sprint 2 can build on validated definitions and the pure rules engine while introducing runtime combat state separately.

## Planned healing, consumables and resource visibility

Manual healing (RF-009a) validates a supplied total and updates current HP within its maximum. Consumable quantities belong to character state and can be adjusted independently of healing and rest recovery. A healing-potion command validates quantity and healing before changing either field, then applies both changes as one transition. Future history and undo should record the pair as one operation.

The Sprint 4 DM resource overview uses a role-filtered projection of character state. In Sprint 5, synchronize that projection through authoritative session updates under RF-024. Apply the existing membership and visibility rules to these snapshots and events.
