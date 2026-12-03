# Requirements v0.3

## Purpose and scope
Private tool for our in-person D&D party, using 2014 rules and relevant supplements. GM on laptop, players primarily on phones. English initially. No commercial features, maps or digital dice. Optimize for minimal taps and time looking at screens.

## Characters
- Enter name, race, class, subclass, level, six final ability scores, equipment, weapons, artifacts and bonuses. Configure HP, armor, proficiencies and overrides as needed.
- Derive ability modifiers, proficiency bonus, attack and damage formulas, AC, spell attack bonus and save DC where supported. Do not guess missing choices such as rolled HP or proficiencies.
- Hybrid model: reusable presets plus custom actions, modifiers, resources and equipment. Unsupported rules remain manual. Initial classes: Paladin, Fighter (Echo Knight and Rune Knight), Sorcerer and Druid. Other subclass choices are TBD. Echo Knight uses Wildemount; Rune Knight uses Tasha's.
- Reusable presets seed independent saved characters. Selecting a saved character opens its last saved definition directly. Save a complete, valid draft explicitly, or discard it to restore the saved definition. Disable switching while the draft differs from its saved definition and keep editing available if saving fails. This increment stores characters in memory for the current page session. Persistence across reloads is tracked under RF-025.
- Create characters in the editor as level 1 drafts with six scores of 10, an empty name, an unassigned class, and no equipment, artifacts, spellcasting ability or spell slots. The draft stays unsaved until explicitly saved. Saving selects the new character, and discarding restores the previous selection or the empty collection. Disable switching, creation and deletion during unsaved work.
- Identify saved characters by stable IDs. Confirm deletion by name, then select the next available character or show an empty state with a creation action.
- Enter Maximum HP manually as a positive whole number before saving. A new draft has an unspecified maximum. Current HP, temporary HP, damage and healing belong to Sprint 2 under RF-009.
- Configure maximum spell slots manually for any unique levels 1 through 9. Maximums are non-negative whole numbers. A character may have zero configured levels. Support adding, editing and removing configurations and carry them through preset loading and character save, discard, and switching.
- Artifacts are persistent equipment that can modify character statistics while equipped. They retain their settings when unequipped.

## Combat
- Select action/weapon and target; enter physical d20 result(s) and relevant physical damage rolls. Calculate modifiers and hit/miss against server-side AC. Support advantage/disadvantage with physical rolls.
- Players recognize and calculate critical hits themselves. Accept manual critical/extra damage inputs by damage type; do not automatically double dice or announce criticals. Natural 1/20 hit/miss treatment follows 2014 rules, independent of critical damage handling.
- Calculate typed damage, apply relevant resistance, immunity and vulnerability, then update HP. Support healing, temporary HP and GM corrections. Avoid applying ability bonuses to every damage component.
- Track initiative, turns, rounds, history and GM undo. Preserve HP and resources across encounters.
- Provide a labeled **Heal** action in Sprint 2. Accept a non-negative whole-number healing total from physical dice or another source, including spells, abilities, potions and GM adjustments. Reject invalid amounts, cap current HP at maximum HP, and leave consumable quantities alone for ordinary healing.

## Resources and concentration
- In Sprint 3, track remaining spell slots separately from configured maximums and support consumption and recovery. Track class resources and custom charges, short/long rests. Use the existing owner and GM visibility rules for resources.
- Reaction used/not used flag, visible to owner and GM; reset at start of that combatant's own turn; manual override.
- Track active concentration spell/effect. On damage taken, notify owner and GM with DC = max(10, floor(actual damage / 2)). Separate damage sources may require separate checks. Both can mark pass/fail; resolving once clears the shared reminder. Failure or manual end clears concentration and linked effects where modeled. New concentration replaces old; incapacitation/death ends it. Temporary HP absorption does not eliminate a check for damage taken.
- In Sprint 3, track named consumables with manually adjustable, non-negative integer quantities. The model covers healing potions, other potions, scrolls and homebrew consumables. Rests leave quantities unchanged.
- Using a healing potion consumes one potion and applies the entered healing total as a single operation. Reject the operation when quantities are exhausted or the healing input is invalid. Keep the change suitable for future combat history and undo.

## Assisted spells (Option B)
Calculate spell attack/save DC; accept physical damage rolls. GM selects targets and enters physical save results or pass/fail; apply configured damage on success/failure (half, none, full or custom) and typed defenses. Spell slots tracked manually initially. Complex spell effects, targeting geometry and durations remain manual unless explicitly supported.

## GM and multiplayer
- Private rooms, GM/player roles, character ownership, synchronized state and reconnection. GM can edit/override all encounter state.
- Enemy resistances and other secret stats remain server-side. GM chooses whether to reveal AC, HP, individual conditions and physical condition descriptions. Health can be hidden, exact or descriptive; configurable presets/thresholds and manual text overrides. Suggested labels: Fine, OK, Bad, Really bad; defeated status also GM-controlled.
- Never expose hidden data through payloads, logs or errors. Public damage feedback must respect GM visibility. Owner and GM see private character resources; other-player visibility defaults to private pending confirmation.
- In Sprint 4, give the DM (GM elsewhere in RollFlow) an overview of current and maximum HP, temporary HP, consumable quantities, spell slots, class resources, reaction availability and active effects. Integrate authoritative real-time synchronization in Sprint 5.

## Deferred / open decisions
Full spellbook, complete race/class feature automation, multiclassing, complex reactions, map geometry, commercial accounts and hosting choice are out of initial scope. Exact Paladin oath, Sorcerer origin, Druid circle and race presets TBD. Health thresholds and detailed public combat feedback are configurable design proposals, not fixed rules.
