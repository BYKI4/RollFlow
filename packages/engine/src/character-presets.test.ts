import { expect, it } from 'vitest';
import { saveableCharacterSchema } from '@rollflow/shared';
import { calculateArmorClass, calculateSpellcasting, calculateWeapon, characterPresets, loadCharacterPreset } from './index.js';

const [fighter, druid] = characterPresets;

it.each(characterPresets)('validates and loads the $id preset as a character definition', ({ character }) => {
  const loaded = loadCharacterPreset(character);

  expect(saveableCharacterSchema.parse(loaded)).toEqual(character);
  expect(loaded).not.toBe(character);
});

it('preserves the configured weapons, armor, spellcasting and artifacts in derived results', () => {
  const loaded = loadCharacterPreset(druid.character);

  expect(loaded.armorEquipment).toEqual({ armor: 'hide', shieldEquipped: true });
  expect(loaded.spellcastingAbility).toBe('wisdom');
  expect(loaded.customEquipment).toEqual(druid.character.customEquipment);
  expect(loaded.spellSlots).toEqual(druid.character.spellSlots);
  expect(calculateArmorClass(loaded.abilityScores.dexterity, loaded.armorEquipment, loaded.customEquipment)).toBe(17);
  expect(calculateSpellcasting(loaded.level, loaded.abilityScores.wisdom, loaded.customEquipment))
    .toEqual({ attackModifier: 5, saveDC: 14 });

  const [weapon] = loaded.weapons;
  expect(weapon).toEqual(druid.character.weapons[0]);
  if (!weapon) throw new Error('Expected a preset weapon');
  expect(calculateWeapon(loaded, weapon)).toMatchObject({
    attackBonus: 2, damage: [{ formula: '1d6 bludgeoning' }],
  });
});

it('returns independent editable copies including nested weapon and artifact data', () => {
  const loaded = loadCharacterPreset(druid.character);
  const [weapon] = loaded.weapons;
  const damage = weapon?.damage[0];
  const artifact = loaded.customEquipment?.[0];
  const armor = loaded.armorEquipment;
  const slot = loaded.spellSlots?.[0];
  if (!weapon || !damage || !artifact || !armor || !slot) throw new Error('Expected all preset fields');

  loaded.name = 'My druid';
  loaded.abilityScores.wisdom = 20;
  weapon.name = 'My staff';
  damage.flatBonus = 3;
  armor.shieldEquipped = false;
  loaded.spellcastingAbility = 'charisma';
  artifact.modifiers.armorClass = -1;
  slot.maximum = 0;

  expect(loadCharacterPreset(druid.character)).toEqual({
    name: 'Example Druid', race: '', className: 'Druid', subclass: '', level: 3, maximumHP: 24,
    abilityScores: { strength: 10, dexterity: 14, constitution: 14, intelligence: 10, wisdom: 16, charisma: 10 },
    weapons: [{
      name: 'Oak staff', attackAbility: 'strength', proficient: true, magicBonus: 0, equipmentAttackBonus: 0,
      damage: [{ type: 'bludgeoning', diceCount: 1, dieSides: 6, flatBonus: 0, addAbilityModifier: true }],
    }],
    armorEquipment: { armor: 'hide', shieldEquipped: true }, spellcastingAbility: 'wisdom',
    spellSlots: [{ level: 1, maximum: 4 }, { level: 2, maximum: 2 }],
    customEquipment: [{
      id: 'carved-ward', name: 'Carved ward', equipped: true, modifiers: { armorClass: 1, spellSaveDC: 1 },
    }],
  });
});

it.each([
  null,
  { ...fighter.character, level: 0 },
  { ...fighter.character, weapons: [{ ...fighter.character.weapons[0], damage: [] }] },
  { ...druid.character, armorEquipment: { armor: 'unknown', shieldEquipped: true } },
  { ...druid.character, spellcastingAbility: 'luck' },
  { ...druid.character, spellSlots: [{ level: 10, maximum: 1 }] },
  { ...druid.character, customEquipment: [...druid.character.customEquipment, ...druid.character.customEquipment] },
])('rejects invalid preset data %#', (definition) => {
  expect(() => loadCharacterPreset(definition)).toThrow();
});
