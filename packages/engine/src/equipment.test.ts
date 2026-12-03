import { describe, expect, it } from 'vitest';
import { characterDefinitionSchema, customEquipmentSchema } from '@rollflow/shared';
import type { CharacterDefinition, CustomEquipment, Weapon } from '@rollflow/shared';
import { calculateArmorClass, calculateSpellcasting, calculateWeapon } from './index.js';

const character: CharacterDefinition = {
  name: 'Example Fighter', race: '', className: 'Fighter', subclass: '', level: 8,
  abilityScores: {
    strength: 20, dexterity: 18, constitution: 10, intelligence: 10, wisdom: 18, charisma: 10,
  },
  weapons: [],
};

const weapon: Weapon = {
  name: 'Greatsword +1', attackAbility: 'strength', proficient: true, magicBonus: 1, equipmentAttackBonus: 1,
  damage: [
    { type: 'slashing', diceCount: 2, dieSides: 6, flatBonus: 1, addAbilityModifier: true },
    { type: 'fire', diceCount: 1, dieSides: 4, flatBonus: 0, addAbilityModifier: false },
  ],
};

const charm: CustomEquipment = {
  id: 'charm', name: 'Battle charm', equipped: true,
  modifiers: { armorClass: 2, weaponAttack: 1, weaponDamage: 3, spellAttack: 0, spellSaveDC: 2 },
};

const boots: CustomEquipment = {
  id: 'boots', name: 'Heavy boots', equipped: true,
  modifiers: { armorClass: -1, weaponAttack: -2, weaponDamage: -4, spellAttack: -2 },
};

describe('custom equipment calculations', () => {
  it('adds equipped Armor Class adjustments once after armor and shields', () => {
    const equipment = [charm, boots];
    expect(calculateArmorClass(18, undefined, equipment)).toBe(15);
    expect(calculateArmorClass(18, { armor: 'breastplate', shieldEquipped: true }, equipment)).toBe(19);
    expect(calculateArmorClass(null, { armor: 'plate', shieldEquipped: true }, equipment)).toBe(21);
    expect(calculateArmorClass(null, { armor: 'leather', shieldEquipped: false }, equipment)).toBeNull();
  });

  it('applies weapon adjustments once alongside the existing bonuses and leaves extra damage alone', () => {
    const result = calculateWeapon({ ...character, customEquipment: [charm, boots] }, weapon);
    expect(result.attackBonus).toBe(9);
    expect(result.damage.map(({ formula }) => formula)).toEqual(['2d6 + 6 slashing', '1d4 fire']);
  });

  it('supports negative flat weapon damage with no bonus leakage to spell attacks', () => {
    const equipment = [{ ...boots, modifiers: { weaponDamage: -4 } }];
    const result = calculateWeapon({ ...character, customEquipment: equipment }, {
      ...weapon, magicBonus: 0,
      damage: [{ type: 'bludgeoning', diceCount: 0, dieSides: 6, flatBonus: 0, addAbilityModifier: false }],
    });
    expect(result.damage[0]?.formula).toBe('-4 bludgeoning');
    expect(calculateSpellcasting(8, 18, equipment)).toEqual({ attackModifier: 7, saveDC: 15 });
  });

  it('treats spell attack and spell save DC as independent targets', () => {
    expect(calculateSpellcasting(8, 18, [charm, boots])).toEqual({ attackModifier: 5, saveDC: 17 });
    expect(calculateSpellcasting(8, 18, [boots])).toEqual({ attackModifier: 5, saveDC: 15 });
    expect(calculateSpellcasting(8, 18, [charm])).toEqual({ attackModifier: 7, saveDC: 17 });
  });

  it('ignores unequipped items and supports empty and zero-only equipment without changing any result', () => {
    const inactive = [{ ...charm, equipped: false }, { ...boots, modifiers: { weaponAttack: 0 } }];
    expect(calculateArmorClass(18, undefined, inactive)).toBe(calculateArmorClass(18));
    expect(calculateSpellcasting(8, 18, inactive)).toEqual(calculateSpellcasting(8, 18));
    expect(calculateWeapon({ ...character, customEquipment: inactive }, weapon)).toEqual(calculateWeapon(character, weapon));
    expect(calculateWeapon({ ...character, customEquipment: [] }, weapon)).toEqual(calculateWeapon(character, weapon));
  });

  it('rejects a repeated item ID before any calculation can double count it', () => {
    const equipment = [charm, { ...boots, id: ' charm ' }];
    expect(() => calculateArmorClass(18, undefined, equipment)).toThrow('Equipment IDs must be unique');
    expect(() => calculateSpellcasting(8, 18, equipment)).toThrow('Equipment IDs must be unique');
    expect(() => calculateWeapon({ ...character, customEquipment: equipment }, weapon)).toThrow('Equipment IDs must be unique');
  });
});

describe('custom equipment contracts', () => {
  it('accepts old definitions and round trips signed adjustments and named items', () => {
    expect(characterDefinitionSchema.parse(character)).toEqual(character);
    const updated = { ...character, customEquipment: [charm, boots] };
    expect(characterDefinitionSchema.parse(JSON.parse(JSON.stringify(updated)))).toEqual(updated);
  });

  it.each([NaN, Infinity, 1.5, -2_147_483_649, 2_147_483_648])('rejects invalid adjustment %s', (armorClass) => {
    expect(customEquipmentSchema.safeParse([{ ...charm, modifiers: { armorClass } }]).success).toBe(false);
  });

  it('rejects unsupported targets, blank names, and missing IDs', () => {
    expect(customEquipmentSchema.safeParse([{ ...charm, modifiers: { speed: 5 } }]).success).toBe(false);
    expect(customEquipmentSchema.safeParse([{ ...charm, name: ' ' }]).success).toBe(false);
    expect(customEquipmentSchema.safeParse([{ ...charm, id: '' }]).success).toBe(false);
  });
});
