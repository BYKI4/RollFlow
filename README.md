# RollFlow
homebrew online statblock for DND

**Roll the dice. We'll handle the rest.**

A private, mobile-friendly D&D 5e (2014) combat assistant for our tabletop group. Physical dice stay at the table; RollFlow handles arithmetic, resources and shared combat state. Not a commercial product or virtual tabletop.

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

Open [the character editor](http://localhost:5173/). The Express server also exposes a [health endpoint](http://127.0.0.1:3000/health) that returns `{"status":"ok"}`. The editor calculates locally and keeps changes in memory for the current page. Reloading restores the example character. Restart `npm run dev` after changing shared contracts or engine code to rebuild those workspaces.

### Verify the character editor

1. Open the example level 8 Fighter. Strength 20 gives a **+5** modifier, proficiency is **+3**, and the proficient Greatsword +1 shows **+9** attack and **2d6 + 6 slashing**.
2. Choose **Edit weapon** and clear the proficiency checkbox. Attack drops to **+6** and damage stays the same. Change Strength to 7 to see **−1** attack and **2d6 − 1 slashing** with the magic bonus still set to 1.
3. Set Dexterity to 16, choose Dexterity as the attack ability, and select **Add extra damage**. The default extra component displays **1d4 fire** separately. Change its damage die, or set **Dice count** to 0 and enter a **Flat damage bonus**. Choose **Hide settings**, then reopen to check that your edits are preserved.
4. Select a class or Fighter subclass and try **Add weapon**. The new weapon opens ready to edit with **Add ability modifier to damage** selected for primary damage. Class and subclass are profile labels. Set weapon proficiency and any extra attack bonus by hand.
5. In **Armor & spellcasting**, set Dexterity to 18 and select **Breastplate** for **16 AC**. Equip a shield for **18 AC**. At level 8, select Wisdom for spellcasting and set Wisdom to 18 for **+7 spell attack** and **15 spell save DC**.
6. Use **Add equipment** and name the item. Set **Armor Class** to 1, **Weapon damage** to 2, and **Spell save DC** to −1. The totals update as you edit. Clear **Equipped** to pause the adjustments and retain the item for later.

### Run project checks

```sh
npm test
npm run typecheck
npm run build
```

The build writes the static web app to `apps/web/dist/` and compiles the server to `apps/server/dist/`. After building, start the compiled health server with `npm run start -w @rollflow/server`.

Work in small increments, review diffs, run checks and commit only reviewed changes. Keep the repository private if desired; never commit secrets or real session credentials.
