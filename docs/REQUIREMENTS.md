# Requirements v0.3

## Purpose and scope
Private tool for our in-person D&D party, using 2014 rules and relevant supplements. GM on laptop, players primarily on phones. English initially. No commercial features, maps or digital dice. Optimize for minimal taps and time looking at screens.

## Characters
- Enter name, race, class, subclass, level, six final ability scores, equipment, weapons, artifacts and bonuses. Configure HP, armor, proficiencies and overrides as needed.
- Derive ability modifiers, proficiency bonus, attack and damage formulas, AC, spell attack bonus and save DC where supported. Do not guess missing choices such as rolled HP or proficiencies.
- Hybrid model: reusable presets plus custom actions, modifiers, resources and equipment. Unsupported rules remain manual. Initial classes: Paladin, Fighter (Echo Knight and Rune Knight), Sorcerer and Druid. Other subclass choices are TBD. Echo Knight uses Wildemount; Rune Knight uses Tasha's.

## Combat
- Select action/weapon and target; enter physical d20 result(s) and relevant physical damage rolls. Calculate modifiers and hit/miss against server-side AC. Support advantage/disadvantage with physical rolls.
- Players recognize and calculate critical hits themselves. Accept manual critical/extra damage inputs by damage type; do not automatically double dice or announce criticals. Natural 1/20 hit/miss treatment follows 2014 rules, independent of critical damage handling.
- Calculate typed damage, apply relevant resistance, immunity and vulnerability, then update HP. Support healing, temporary HP and GM corrections. Avoid applying ability bonuses to every damage component.
- Track initiative, turns, rounds, history and GM undo. Preserve HP and resources across encounters.

## Resources and concentration
- Spell slots by level, visible to owner and GM; manually expend/restore initially. Track class resources and custom charges, short/long rests.
- Reaction used/not used flag, visible to owner and GM; reset at start of that combatant's own turn; manual override.
- Track active concentration spell/effect. On damage taken, notify owner and GM with DC = max(10, floor(actual damage / 2)). Separate damage sources may require separate checks. Both can mark pass/fail; resolving once clears the shared reminder. Failure or manual end clears concentration and linked effects where modeled. New concentration replaces old; incapacitation/death ends it. Temporary HP absorption does not eliminate a check for damage taken.

## Assisted spells (Option B)
Calculate spell attack/save DC; accept physical damage rolls. GM selects targets and enters physical save results or pass/fail; apply configured damage on success/failure (half, none, full or custom) and typed defenses. Spell slots tracked manually initially. Complex spell effects, targeting geometry and durations remain manual unless explicitly supported.

## GM and multiplayer
- Private rooms, GM/player roles, character ownership, synchronized state and reconnection. GM can edit/override all encounter state.
- Enemy resistances and other secret stats remain server-side. GM chooses whether to reveal AC, HP, individual conditions and physical condition descriptions. Health can be hidden, exact or descriptive; configurable presets/thresholds and manual text overrides. Suggested labels: Fine, OK, Bad, Really bad; defeated status also GM-controlled.
- Never expose hidden data through payloads, logs or errors. Public damage feedback must respect GM visibility. Owner and GM see private character resources; other-player visibility defaults to private pending confirmation.

## Deferred / open decisions
Full spellbook, complete race/class feature automation, multiclassing, complex reactions, map geometry, commercial accounts and hosting choice are out of initial scope. Exact Paladin oath, Sorcerer origin, Druid circle and race presets TBD. Health thresholds and detailed public combat feedback are configurable design proposals, not fixed rules.
