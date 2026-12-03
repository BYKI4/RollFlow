# RollFlow
homebrew online statblock for DND

**Roll the dice. We'll handle the rest.**

A private, mobile-friendly D&D 5e (2014) combat assistant for our tabletop group. Physical dice stay at the table; RollFlow handles arithmetic, resources and shared combat state. Not a commercial product or virtual tabletop.

**Sprint 1 is complete and owner-approved.** The character editor is the functional UX reference for future RollFlow screens. It covers character creation, editing, save and discard, deletion, presets, Maximum HP, weapons, armor, spellcasting, spell slot maximums, and artifacts. Exact layout and visual styling remain provisional. Sprint 2 covers combat and runtime HP. [Milestones](docs/MILESTONES.md)

## Documentation
- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [UX Guidelines](docs/UX_GUIDELINES.md) for all frontend changes
- [Backlog](docs/BACKLOG.md)
- [Roadmap](docs/ROADMAP.md)
- [Milestones](docs/MILESTONES.md)
- [Agent instructions](AGENTS.md)

## Development
Use Node.js 24 LTS and npm. From the repository root, run:

```sh
npm install
npm run dev
```

Open [the character editor](http://localhost:5173/). The Express server also exposes a [health endpoint](http://127.0.0.1:3000/health) that returns `{"status":"ok"}`. The editor calculates locally and stores saved characters in memory for the current page session. Reloading restores the original example characters. Restart `npm run dev` after changing shared contracts or engine code to rebuild those workspaces.

### Verify the character editor

1. Open the example level 8 Fighter. Strength 20 gives a **+5** modifier, proficiency is **+3**, and the proficient Greatsword +1 shows **+9** attack and **2d6 + 6 slashing**.
2. Choose **Edit weapon** and clear the proficiency checkbox. Attack drops to **+6** and damage stays the same. Change Strength to 7 to see **−1** attack and **2d6 − 1 slashing** with the magic bonus still set to 1.
3. Set Dexterity to 16, choose Dexterity as the attack ability, and select **Add extra damage**. The default extra component displays **1d4 fire** separately. Change its damage die, or set **Dice count** to 0 and enter a **Flat damage bonus**. Choose **Hide settings**, then reopen to check that your edits are preserved.
4. Select a class or Fighter subclass and try **Add weapon**. The new weapon opens ready to edit with **Add ability modifier to damage** selected for primary damage. Class and subclass are profile labels. Set weapon proficiency and any extra attack bonus by hand.
5. In **Armor**, select **Breastplate** with Dexterity 18 for **16 AC**. Equip a shield for **18 AC**. In **Spellcasting**, select Wisdom and set Wisdom to 18 at level 8 for **+7 spell attack** and **15 spell save DC**.
6. Use **Add artifact** and name it. Set **Armor Class** to 1, **Weapon damage** to 2, and **Spell save DC** to −1. The totals update as you edit. Clear **Equipped** to pause the adjustments and retain the artifact for later.
7. Use **Save / Discard** and choose **Save changes** or **Discard changes** to unlock **Saved character**. Choose **Example Druid** to load it immediately. Edit its name or gear, save, switch to the Fighter and back, and confirm the Druid retains its saved edits. **Continue editing** keeps the draft and the selector locked. Returning each field to its saved value also unlocks the selector.
8. In **Spellcasting**, choose **Add spell slots** and set a free level and its **Maximum slots**. Check that rows appear by level and configured levels are unavailable in the other rows. Save and switch away and back to verify the configuration. Edit a maximum again and discard to restore it. Try a fractional or negative maximum to verify save is rejected and discard still works.
9. Edit a weapon field, then hide its settings and check for the unsaved-change dot beside the weapon name. Reopen it and restore the saved value to clear the dot. Try adding or removing an item and check its collection heading. Saving or discarding clears the markers.
10. Select **+ New character**. The draft starts at level 1 with scores of 10, AC 10, proficiency +2, and no equipment. Enter a name and positive whole-number **Maximum HP**, then use **Save / Discard** to save it. The new character is selected automatically. Start another draft and discard it to return to the previous selection.
11. Select **Delete character**. Cancel once and check that the character remains, then confirm deletion. Delete the final character to check the empty state and create one from there. Maximum HP belongs to the saved definition. The example Fighter uses 52 and the example Druid uses 24 as hand-entered demonstration values.

### Run project checks

```sh
npm test
npm run typecheck
npm run build
```

The build writes the static web app to `apps/web/dist/` and compiles the server to `apps/server/dist/`. After building, start the compiled health server with `npm run start -w @rollflow/server`.

Work in small increments, review diffs, run checks and commit only reviewed changes. Keep the repository private if desired; never commit secrets or real session credentials.
