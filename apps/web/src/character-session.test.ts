import { abilityModifier, calculateArmorClass, characterPresets, proficiencyBonus } from '@rollflow/engine';
import { characterDefinitionSchema } from '@rollflow/shared';
import type { CharacterDefinition } from '@rollflow/shared';
import { describe, expect, it } from 'vitest';
import {
  beginNewCharacter, createCharacterSession, deleteSavedCharacter, discardCharacterChanges, hasUnsavedChanges, hasValueChanged,
  saveCharacter, switchCharacter, updateCharacterDraft,
} from './character-session';

function savedSession(session: ReturnType<typeof switchCharacter>) {
  if (session.mode !== 'saved') throw new Error('Expected a saved character');
  return session;
}

function newSession(session = createCharacterSession()) {
  const draft = beginNewCharacter(session);
  if (draft.mode !== 'new') throw new Error('Expected a new character draft');
  return draft;
}

const druidSession = () => savedSession(switchCharacter(createCharacterSession(), 'druid'));

describe('character session', () => {
  it('seeds independent saved characters and switches to a fresh draft while clean', () => {
    const session = createCharacterSession();
    expect(session.saved.map(({ id }) => id)).toEqual(['fighter', 'druid']);
    expect(session.draft).toEqual(session.active.character);
    expect(session.draft.abilityScores).not.toBe(session.active.character.abilityScores);
    expect(session.active.character).not.toBe(characterPresets[0].character);
    const druid = savedSession(switchCharacter(session, 'druid'));
    expect(druid.active.id).toBe('druid');
    expect(druid.draft).toEqual(characterPresets[1].character);
    expect(druid.draft.spellSlots).not.toBe(druid.active.character.spellSlots);
    expect(hasUnsavedChanges(druid)).toBe(false);
  });

  const edits: [string, (draft: CharacterDefinition) => void][] = [
    ['ability scores', (draft) => { draft.abilityScores.wisdom = 18; }],
    ['weapon damage', (draft) => { draft.weapons[0]!.damage[0]!.flatBonus = 2; }],
    ['armor', (draft) => { draft.armorEquipment!.shieldEquipped = false; }],
    ['maximum HP', (draft) => { draft.maximumHP = 29; }],
    ['spellcasting ability', (draft) => { draft.spellcastingAbility = 'charisma'; }],
    ['artifact modifiers', (draft) => { draft.customEquipment![0]!.modifiers.armorClass = 3; }],
    ['spell slot quantity', (draft) => { draft.spellSlots![0]!.maximum = 3; }],
    ['spell slot level', (draft) => { draft.spellSlots![1]!.level = 4; }],
  ];

  it.each(edits)('blocks switching after changes to %s and unlocks when restored', (_field, edit) => {
    const session = druidSession();
    const original = structuredClone(session.draft);
    edit(session.draft);
    expect(hasUnsavedChanges(session)).toBe(true);
    expect(switchCharacter(session, 'fighter')).toBe(session);
    expect(session.active.character).toEqual(original);
    const restored = { ...session, draft: original };
    expect(hasUnsavedChanges(restored)).toBe(false);
    expect(switchCharacter(restored, 'fighter').active?.id).toBe('fighter');
  });

  it('ignores ordering of object keys and spell slot rows and equivalent optional defaults', () => {
    const fighter = createCharacterSession();
    fighter.draft.armorEquipment = { armor: null, shieldEquipped: false };
    fighter.draft.customEquipment = [];
    fighter.draft.spellSlots = [];
    expect(hasUnsavedChanges(fighter)).toBe(false);

    const druid = druidSession();
    druid.draft.spellSlots?.reverse();
    druid.draft.customEquipment![0]!.modifiers = { spellSaveDC: 1, weaponAttack: 0, armorClass: 1 };
    expect(hasUnsavedChanges(druid)).toBe(false);
  });

  it('saves the full draft and keeps presets and the other character isolated', () => {
    const session = druidSession();
    const originalPreset = structuredClone(characterPresets[1].character);
    for (const [, edit] of edits) edit(session.draft);
    session.draft.name = 'My Druid';
    const saved = saveCharacter(session);
    if (!saved) throw new Error('Expected valid draft to save');
    expect(hasUnsavedChanges(saved)).toBe(false);
    expect(saved.active.character).toEqual(session.draft);
    expect(saved.active.character).not.toBe(saved.draft);
    const fighter = savedSession(switchCharacter(saved, 'fighter'));
    expect(fighter.draft).toEqual(characterPresets[0].character);
    const restored = savedSession(switchCharacter(fighter, 'druid'));
    expect(restored.draft).toEqual(session.draft);
    restored.draft.spellSlots![0]!.maximum = 0;
    expect(restored.active.character.spellSlots?.[0]?.maximum).toBe(3);
    expect(characterPresets[1].character).toEqual(originalPreset);
  });

  it.each([
    ['ability score', { abilityScores: { ...characterPresets[1].character.abilityScores, wisdom: 31 } }],
    ['weapon', { weapons: [{ ...characterPresets[1].character.weapons[0], name: '' }] }],
    ['artifact', { customEquipment: [{ ...characterPresets[1].character.customEquipment[0], modifiers: { armorClass: NaN } }] }],
    ['slot quantity', { spellSlots: [{ level: 1, maximum: -1 }] }],
    ['duplicate levels', { spellSlots: [{ level: 1, maximum: 2 }, { level: 1, maximum: 3 }] }],
  ] satisfies [string, Partial<CharacterDefinition>][])('rejects an invalid %s draft and still allows discard', (_field, changes) => {
    const session = druidSession();
    const edited = { ...session, draft: { ...session.draft, ...changes } };
    expect(hasUnsavedChanges(edited)).toBe(true);
    expect(saveCharacter(edited)).toBeNull();
    expect(switchCharacter(edited, 'fighter')).toBe(edited);
    const discarded = savedSession(discardCharacterChanges(edited));
    expect(discarded.draft).toEqual(session.active.character);
    expect(discarded.draft).not.toBe(discarded.active.character);
    expect(hasUnsavedChanges(discarded)).toBe(false);
  });
});

describe('spell slot contract', () => {
  it('supports older characters, explicit empty slots, zero and boundary levels', () => {
    const fighter = characterPresets[0].character;
    for (const data of [fighter, { ...fighter, spellSlots: [] },
      { ...fighter, spellSlots: [{ level: 1, maximum: 0 }, { level: 9, maximum: 2 }] }]) {
      expect(characterDefinitionSchema.parse(data)).toEqual(data);
    }
  });

  it.each([
    { level: 0, maximum: 1 }, { level: 10, maximum: 1 }, { level: 1.5, maximum: 1 },
    { level: '1', maximum: 1 }, { level: 1, maximum: -1 }, { level: 1, maximum: 1.5 },
    { level: 1, maximum: NaN }, { level: 1, maximum: Infinity }, { level: 1, maximum: '3' },
    { level: 1, maximum: Number.MAX_SAFE_INTEGER + 1 }, { level: 1, maximum: 1, remaining: 0 },
  ])('rejects invalid spell slot records %#', (slot) => {
    expect(characterDefinitionSchema.safeParse({ ...characterPresets[0].character, spellSlots: [slot] }).success)
      .toBe(false);
  });
});

describe('character creation and deletion', () => {
  it('opens an unsaved blank draft with neutral scores and no class or equipment', () => {
    const session = createCharacterSession();
    const created = newSession(session);
    expect(created.active).toBe(session.active);
    expect(created.saved).toBe(session.saved);
    expect(created.draft).toEqual({
      name: '', race: '', className: '', subclass: '', level: 1,
      abilityScores: {
        strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
      },
      weapons: [], armorEquipment: { armor: null, shieldEquipped: false }, customEquipment: [], spellSlots: [],
    });
    expect(created.draft).not.toBe(created.defaults);
    expect(Object.values(created.draft.abilityScores).map(abilityModifier)).toEqual([0, 0, 0, 0, 0, 0]);
    expect(proficiencyBonus(created.draft.level)).toBe(2);
    expect(calculateArmorClass(created.draft.abilityScores.dexterity, created.draft.armorEquipment)).toBe(10);
    expect(hasUnsavedChanges(created)).toBe(true);
    expect(saveCharacter(created)).toBeNull();
  });

  it('compares fields in a new draft against their initial defaults', () => {
    const created = newSession();
    const edited = updateCharacterDraft(created, { ...created.draft, maximumHP: 15 });
    expect(hasValueChanged(created.defaults.maximumHP, edited.draft?.maximumHP)).toBe(true);
    const reverted = updateCharacterDraft(edited, { ...created.draft, maximumHP: undefined });
    expect(hasValueChanged(created.defaults.maximumHP, reverted.draft?.maximumHP)).toBe(false);
    expect(hasUnsavedChanges(reverted)).toBe(true);
  });

  it('saves a new draft with a stable ID and allows duplicate names', () => {
    const created = newSession();
    const first = saveCharacter(updateCharacterDraft(created, { ...created.draft, name: 'Example Fighter', maximumHP: 11 }));
    if (!first) throw new Error('Expected a saved character');
    expect(first.saved).toHaveLength(3);
    expect(first.active.character.maximumHP).toBe(11);
    expect(first.active.id).not.toBe(first.saved[0]?.id);
    expect(hasUnsavedChanges(first)).toBe(false);

    const next = newSession(first);
    const second = saveCharacter(updateCharacterDraft(next, { ...next.draft, name: 'Example Fighter', maximumHP: 13 }));
    if (!second) throw new Error('Expected a second saved character');
    expect(new Set(second.saved.map(({ id }) => id)).size).toBe(4);
    const selected = savedSession(switchCharacter(second, first.active.id));
    const renamed = saveCharacter(updateCharacterDraft(selected, { ...selected.draft, name: 'Renamed' }));
    expect(renamed?.active.id).toBe(first.active.id);
  });

  it('restores the previous selection when a new draft is discarded', () => {
    const prior = druidSession();
    const restored = savedSession(discardCharacterChanges(newSession(prior)));
    expect(restored.active).toBe(prior.active);
    expect(restored.draft).toEqual(prior.draft);
    expect(restored.saved).toBe(prior.saved);
  });

  it('protects both edited and untouched new drafts from switching, creation and deletion', () => {
    const saved = createCharacterSession();
    const edited = updateCharacterDraft(saved, { ...saved.draft, maximumHP: 31 });
    for (const session of [edited, newSession(saved)]) {
      expect(beginNewCharacter(session)).toBe(session);
      expect(switchCharacter(session, 'druid')).toBe(session);
      expect(deleteSavedCharacter(session, 'fighter')).toBe(session);
    }
  });

  it('deletes only the confirmed selection and leaves an empty collection after final deletion', () => {
    const session = createCharacterSession();
    expect(deleteSavedCharacter(session, 'druid')).toBe(session);
    const remaining = savedSession(deleteSavedCharacter(session, 'fighter'));
    expect(remaining.saved.map(({ id }) => id)).toEqual(['druid']);
    expect(remaining.active.id).toBe('druid');
    const empty = deleteSavedCharacter(remaining, 'druid');
    expect(empty).toMatchObject({ mode: 'empty', saved: [], active: null, draft: null });
    expect(discardCharacterChanges(beginNewCharacter(empty))).toMatchObject({ mode: 'empty', saved: [] });
    const created = beginNewCharacter(empty);
    if (created.mode !== 'new') throw new Error('Expected a new draft');
    const saved = saveCharacter(updateCharacterDraft(created, { ...created.draft, name: 'Only character', maximumHP: 8 }));
    expect(saved?.saved).toHaveLength(1);
    expect(saved?.active.character.name).toBe('Only character');
    expect(saved?.active.character.maximumHP).toBe(8);
  });

  it('does not reuse an allocated ID after deleting a new character', () => {
    const created = newSession();
    const saved = saveCharacter(updateCharacterDraft(created, { ...created.draft, name: 'First', maximumHP: 8 }));
    if (!saved) throw new Error('Expected a saved character');
    const remaining = deleteSavedCharacter(saved, saved.active.id);
    const next = beginNewCharacter(remaining);
    if (next.mode !== 'new') throw new Error('Expected a new draft');
    const replacement = saveCharacter(updateCharacterDraft(next, { ...next.draft, name: 'Second', maximumHP: 8 }));
    expect(replacement?.active.id).not.toBe(saved.active.id);
  });
});

describe('maximum HP', () => {
  it.each([undefined, NaN, Infinity, 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid maximum HP %s before saving', (maximumHP) => {
      const created = newSession();
      expect(saveCharacter(updateCharacterDraft(created, { ...created.draft, name: 'Test', maximumHP }))).toBeNull();
    },
  );

  it('loads older definitions without inventing maximum HP values', () => {
    const { maximumHP, ...legacy } = characterPresets[0].character;
    expect(maximumHP).toBe(52);
    expect(characterDefinitionSchema.parse(legacy)).toEqual(legacy);
  });
});
