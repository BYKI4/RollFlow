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
CharacterDefinition: identity, race/class/subclass, level, final ability scores, equipment, proficiencies and overrides. CharacterState: persistent HP, resources and active effects. Combatant: encounter identity referencing character state or enemy state, initiative, reaction flag. Encounter: combatants, turn order, round and history. GameSession: membership, ownership and roles. Weapon: attack ability, proficiency, attack bonus, typed damage components. Each component explicitly defines its dice, flat bonus and whether it receives an ability modifier. Ability, Modifier, Resource, Effect and ClassPreset are composable data; complex behavior may use explicit rule handlers. Resource recovery policies distinguish own-turn, short rest, long rest and manual; short-rest resources also recover on long rest. VisibilityPolicy defines server-side projections.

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

The engine owns the standard armor catalog and calculations. Unarmored AC is 10 plus the Dexterity modifier. Light armor uses the full modifier, medium armor caps positive Dexterity at +2 and preserves penalties, and heavy armor ignores Dexterity. An equipped shield adds +2. Spell attack uses proficiency plus the selected ability modifier, and spell save DC is 8 plus spell attack. The editor renders live results from the engine. Players choose equipment and spellcasting ability manually. Armor proficiency effects, Strength requirements, magical equipment bonuses, and special AC formulas are outside this increment. [2014 Equipment rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/equipment) · [2014 Character Creation rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/step-by-step-characters) · [2014 Spellcasting rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/spellcasting)

## Custom equipment and modifiers

Each optional custom equipment entry has an ID, a display name, equipped state, and at most one signed integer adjustment per supported target. Older character data may omit the custom equipment list. The shared schema rejects repeated IDs, and the engine validates the list before applying each equipped source once. Distinct equipped sources stack additively.

Armor Class adjustments apply after standard armor and the shield bonus. Weapon attack and damage adjustments apply to every weapon on the character, with damage adjustments applied once to each weapon's primary damage component. Spell attack and spell save DC are independent targets. Existing weapon-specific settings can still carry adjustments scoped to an individual weapon. Enter a given bonus through a single source. Conditional effects, item-specific stacking rules, and equipment slots remain outside this model.
