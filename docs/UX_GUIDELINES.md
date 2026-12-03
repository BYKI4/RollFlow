# RollFlow UX Guidelines

## Product philosophy

RollFlow accompanies physical D&D sessions. Minimize the time and mental effort players spend looking at their devices and interacting with the application.

**Minimum screen time. Maximum clarity.**

Make RollFlow attractive, intuitive, unobtrusive, and understandable without instructions. Prioritize clarity, simplicity, and efficient interactions over decoration so players can stay focused on the table.

## Mandatory UX principles

### Discoverability

- Clearly label important actions with familiar D&D terminology and pair important icons with text.
- Make the next logical action visually obvious and keep frequently used actions out of menus.
- Distinguish interactive controls from static information and establish a clear hierarchy for primary, secondary, and destructive actions.
- Keep navigation and control placement predictable.

### Interaction efficiency

- Minimize taps and screen transitions for common actions. Reserve confirmations for actions that need protection.
- Calculate supported values through the rules engine and reuse information the application already knows.
- Use sensible defaults, allow manual overrides, and preserve input when going back. Avoid repeated configuration of the same information.
- Keep frequent actions directly accessible.

### Cognitive load and progressive disclosure

- Show information relevant to the current task. Separate character configuration from active combat.
- Group related functionality into logically coherent sections. Give unrelated gameplay mechanics separate sections even when combining them would simplify the layout.
- Lead with compact summaries and make calculated results more prominent than their configuration. Collapse advanced settings by default where appropriate while keeping them easy to find.
- Use consistent terminology and placement. Limit simultaneous statistics, actions, options, animations, and decorative effects.
- Balance useful information density with readable type and spacing. Use progressive disclosure for complex mechanics.

### Mobile-first player experience

- Design player-facing screens for smartphones first and adapt layouts to larger screens.
- Support one-handed usage where practical and aim for touch targets of at least 44 × 44 CSS pixels.
- Use mobile keyboards suited to the expected numbers and keep important combat actions easily accessible.
- Avoid horizontal scrolling and hover-only interactions. Verify layouts with configuration expanded as well as collapsed.

### GM experience

- Optimize GM screens for desktop and laptop use and for managing multiple combatants efficiently.
- Make initiative, enemy conditions, and pending actions easy to inspect. Distinguish public information from GM-only information.
- Make manual overrides and corrections accessible. Favor useful information density and reuse player-side interaction patterns where appropriate.

### Accessibility and feedback

- Maintain sufficient contrast. Use text or other non-color cues for important states.
- Provide timely action feedback and explain validation errors in plain language. Preserve input after recoverable errors and prevent accidental duplicate submissions.
- Support keyboard navigation and visible focus. Clearly distinguish disabled controls.
- Visually distinguish destructive actions and protect against accidental activation where appropriate.

### Dialog action hierarchy

Use the following owner-approved action order in all RollFlow dialogs:

1. **Primary action first.** Place the intended or most likely action first and give it the strongest visual prominence.
2. **Destructive alternative second.** Clearly distinguish actions that discard, delete, or remove data from ordinary secondary actions.
3. **Cancellation last.** Keep the action that dismisses the dialog without applying changes easily accessible.

Keep this order across desktop, tablet, and mobile layouts, including when actions wrap or stack. Use button labels that explicitly describe their consequences. The order is a functional UX requirement. Colors, filled and outlined styles, typography, and other visual details remain provisional until the dedicated visual design phase.

### Unsaved changes in forms

Forms that require an explicit save must identify edits with subtle, consistent indicators. Mark changed fields against the saved values. Carry the same indicator to collapsed sections and item summaries, and mark collections when items are added or removed. Use one compact legend and expose the indicators to assistive technology without changing field names or shifting layouts. Keep keyboard focus, validation errors, and unsaved edits visually distinct. Clear the indicators when values match the saved version again, including after save or discard. Dot size, background tint, and border styling remain provisional until the dedicated visual design phase.

## Planned interface modes

These modes describe the intended product direction. Navigation and layouts remain provisional and should evolve through playtesting.

| Mode | Frequency | Purpose and priorities |
| --- | --- | --- |
| Character editor | Occasional | Create and configure a character's identity, profile, ability scores, derived stats, equipment, weapons, spells, class abilities, and custom modifiers and damage. Favor accuracy, understandable settings, sensible defaults, and live previews. Reveal advanced controls as needed. |
| Character dashboard | Regular during sessions | Provide a compact overview of current and maximum HP, Armor Class, relevant ability modifiers, weapons, spells and slots, class resources, and active conditions and effects. Prioritize quick access and readability. Keep detailed configuration out of the default view. |
| Combat mode | Intensive during combat | Make actions immediately available, simplify target selection and physical roll entry, give clear resolution feedback, and return quickly to available actions. Minimize interaction count and time spent looking at the screen. |

## Combat interaction

Use this conceptual flow for a standard weapon attack. Refine the sequence or layout when playtesting identifies a more efficient workflow.

1. Select a weapon or action.
2. Select a target.
3. Enter the physical attack roll.
4. Receive hit or miss feedback.
5. On a hit, enter physical damage rolls.
6. Receive confirmation and return to available actions.

Keep current HP, available actions, and relevant attack modifiers immediately accessible. Players roll physical dice and enter their results. Apply known modifiers and resolve supported mechanics through the rules engine. Players roll and enter critical damage manually. The app must never generate dice results or calculate additional critical-hit dice. Any proposal for an automated rolling workflow requires explicit approval and a change to the gameplay requirements.

## Character configuration

Use the Sprint 1 character editor as the owner-approved functional UX reference for future RollFlow screens. Its approved workflows and logical section grouping include the independent Armor and Spellcasting panels, compact summaries, clear edit actions, and live previews. Exact section positioning, visual styling, spacing, typography, and colors remain provisional until the dedicated visual design phase. Broader usability validation is tracked in the [backlog](BACKLOG.md).

Group related fields and use selectors for known choices. Use sensible defaults for standard D&D configurations and make custom options easy to reach. Show derived statistics and attack and damage formulas immediately. Visually distinguish calculated results from editable values. Prefer familiar D&D terms and use concise contextual help for unfamiliar settings.

Use the existing editor for new characters and keep creation, deletion, and saved selection together. Keep unsaved creation visible even before fields change. Show field markers only for edits relative to the initial defaults. Confirm deletions with the selected character's name, give the destructive action its own styling, and offer a clear creation action when the collection is empty.

### Weapon summaries and settings

Display each configured weapon as a compact, collapsed card by default. Show its name, attack bonus, and damage formulas with their types. List additional damage components separately and update the summary immediately when relevant settings or character stats change. Provide a clearly labeled way to edit directly from the card.

For example, **Greatsword +1** shows **+9** attack and **2d6 + 6 slashing** damage.

Open settings for newly added weapons. Make simple corrections possible without changing screens and preserve input when settings close. Expose weapon name, attack ability, proficiency, magic bonus, extra attack adjustments, primary and additional damage, ability modifier contribution, and flat damage bonuses.

### Damage dice and defaults

Use **Damage die** for the standard dice selector with d4, d6, d8, d10, d12, d20, and d100. Keep dice count separately editable, preserve flat damage and additional damage components, and keep custom dice configurations accessible when supported. The engine may support more die sizes than the standard choices.

Enable the attack ability modifier for primary damage on newly created standard weapons. Leave it off for additional damage by default and allow manual changes on each component. Preserve explicitly configured values and keep these UI defaults separate from engine semantics.

## Provisional visual direction

Use modern minimalism with subtle fantasy influence. Favor clean sans-serif type, muted colors, clear hierarchy, efficient spacing, subtle borders, reusable components, compact cards, and restrained accents. Emphasize important statistics and actions. Avoid heavy textures, ornate elements, oversized cards, excessive shadows or gradients, distracting animation, and decorations that compete with gameplay.

Centralize colors in theme variables or design tokens. The palette below is exploratory. Keep the current light theme until a theme change is in scope. Refine the visual identity after the core workflows are functional and playtested.

| Design token | Suggested value |
| --- | --- |
| Background | #151719 |
| Surface | #25282B |
| Accent | #6AA982 |
| Text | #E8E9EB |
| Danger | #C96B6B |

## Usability targets

| Interaction | Target |
| --- | --- |
| Current HP | Immediately visible during combat |
| Relevant attack modifier | Visible alongside the corresponding action |
| Weapon selection | One tap from the main combat screen |
| Target selection | One tap from the target selection screen |
| Standard attack resolution | Under 10 seconds of app interaction |
| Basic combat learning time | Under one minute |
| Common actions | Understandable without external instructions |
| Weapon configuration | Directly accessible from the weapon summary |
| Calculated statistics | Update immediately after relevant changes |

The attack resolution target excludes physical rolling and player decision-making. These targets require testing or playtesting before reporting them as achieved.

## Frontend engineering

- Preserve architecture and package boundaries. Keep game calculations deterministic, independent of UI components, and implemented in the rules engine.
- Preserve validation contracts and engine behavior when changing presentation. Verify existing calculations and workflows for regressions.
- Reuse UI components where appropriate, centralize design tokens, and keep layouts responsive. Avoid dependencies and abstractions that add complexity without improving the workflow.
- Apply these guidelines to every frontend change. Add or update tests when functional behavior changes.

## Development priorities

During early development, put approximately 80% of effort toward functional implementation and 20% toward usability and frontend consistency. Use this split to guide priorities. Let functional requirements and playtesting inform larger redesigns after the core character and combat workflows are in place. Major architecture changes, new dependencies, and out-of-scope features require explicit approval.
