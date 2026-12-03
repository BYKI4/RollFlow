import { describe, expect, it } from 'vitest';
import { characterDefinitionSchema } from '@rollflow/shared';
import type { ArmorId } from '@rollflow/shared';
import { calculateArmorClass, calculateSpellcasting } from './index.js';

describe('Armor Class', () => {
  it('defaults to unarmored AC when equipment is absent', () => {
    expect(calculateArmorClass(14)).toBe(12);
    expect(calculateArmorClass(1)).toBe(5);
  });

  it.each<{ armor: ArmorId | null; dexterity: number; shield: boolean; expected: number }>([
    { armor: null, dexterity: 8, shield: true, expected: 11 },
    { armor: 'leather', dexterity: 18, shield: false, expected: 15 },
    { armor: 'studded-leather', dexterity: 30, shield: true, expected: 24 },
    { armor: 'breastplate', dexterity: 8, shield: false, expected: 13 },
    { armor: 'breastplate', dexterity: 12, shield: false, expected: 15 },
    { armor: 'breastplate', dexterity: 14, shield: false, expected: 16 },
    { armor: 'breastplate', dexterity: 18, shield: true, expected: 18 },
    { armor: 'half-plate', dexterity: 1, shield: true, expected: 12 },
    { armor: 'chain-mail', dexterity: 20, shield: true, expected: 18 },
    { armor: 'plate', dexterity: 1, shield: false, expected: 18 },
  ])('calculates $expected with $armor, Dexterity $dexterity, shield $shield',
    ({ armor, dexterity, shield, expected }) => {
      expect(calculateArmorClass(dexterity, { armor, shieldEquipped: shield })).toBe(expected);
    });

  it('keeps heavy armor AC available while a Dexterity score is missing', () => {
    expect(calculateArmorClass(null, { armor: 'splint', shieldEquipped: false })).toBe(17);
    expect(calculateArmorClass(null, { armor: 'hide', shieldEquipped: false })).toBeNull();
    expect(calculateArmorClass(null)).toBeNull();
  });

  it.each([0, 31, 12.5, NaN])('rejects invalid required Dexterity score %s', (score) => {
    expect(() => calculateArmorClass(score)).toThrow();
  });

  it('rejects unknown armor and invalid shield settings', () => {
    expect(() => calculateArmorClass(12, {
      armor: 'unknown' as ArmorId, shieldEquipped: false,
    })).toThrow();
    expect(() => calculateArmorClass(12, {
      armor: 'leather', shieldEquipped: 'yes' as unknown as boolean,
    })).toThrow();
  });
});

describe('spellcasting statistics', () => {
  it.each([
    [1, 10, 2, 10],
    [4, 16, 5, 13],
    [5, 16, 6, 14],
    [8, 18, 7, 15],
    [1, 1, -3, 5],
    [20, 30, 16, 24],
  ])('at level %s with ability score %s returns attack %s and DC %s',
    (level, score, attackModifier, saveDC) => {
      expect(calculateSpellcasting(level, score)).toEqual({ attackModifier, saveDC });
    });

  it.each([[0, 10], [21, 10], [1, 31], [1, 10.5]])('rejects level %s or score %s when invalid',
    (level, score) => {
      expect(() => calculateSpellcasting(level, score)).toThrow();
    });
});

it('accepts older character data and validates the optional armor and spell fields', () => {
  const character = {
    name: 'Ada', race: '', className: 'Druid', subclass: '', level: 1, weapons: [],
    abilityScores: { strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10 },
  };
  const configured = {
    ...character, armorEquipment: { armor: 'hide', shieldEquipped: true }, spellcastingAbility: 'wisdom',
  };

  expect(characterDefinitionSchema.parse(character)).toEqual(character);
  expect(characterDefinitionSchema.parse(configured)).toEqual(configured);
  expect(characterDefinitionSchema.safeParse({ ...configured, spellcastingAbility: 'luck' }).success).toBe(false);
});
