import { describe, expect, it } from 'vitest';
import { characterDefinitionSchema } from '@rollflow/shared';
import type { CharacterDefinition, DamageComponent, Weapon } from '@rollflow/shared';
import { abilityModifier, calculateWeapon, proficiencyBonus } from './index.js';

const slashing: DamageComponent = {
  type: 'slashing', diceCount: 2, dieSides: 6, flatBonus: 0, addAbilityModifier: true,
};
const fire: DamageComponent = {
  type: 'fire', diceCount: 1, dieSides: 4, flatBonus: 0, addAbilityModifier: false,
};
const greatsword: Weapon = {
  name: 'Greatsword +1', attackAbility: 'strength', proficient: true, magicBonus: 1,
  equipmentAttackBonus: 0, damage: [slashing],
};
const fighter: CharacterDefinition = {
  name: 'Example Fighter', race: '', className: 'Fighter', subclass: '', level: 8,
  abilityScores: {
    strength: 20, dexterity: 16, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
  },
  weapons: [greatsword],
};

describe('ability modifiers', () => {
  it.each([[1, -5], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [20, 5], [30, 10]])(
    'maps score %s to %s', (score, expected) => expect(abilityModifier(score)).toBe(expected),
  );

  it.each([0, 31, 10.5, NaN, Infinity])('rejects score %s', (score) => {
    expect(() => abilityModifier(score)).toThrow();
  });
});

describe('proficiency bonus', () => {
  it.each([[1, 2], [4, 2], [5, 3], [8, 3], [9, 4], [12, 4], [13, 5], [16, 5], [17, 6], [20, 6]])(
    'maps level %s to %s', (level, expected) => expect(proficiencyBonus(level)).toBe(expected),
  );

  it.each([0, 21, 1.5, NaN, Infinity])('rejects level %s', (level) => {
    expect(() => proficiencyBonus(level)).toThrow();
  });
});

describe('weapon summaries', () => {
  it('calculates the level 8 Fighter acceptance example', () => {
    expect(abilityModifier(fighter.abilityScores.strength)).toBe(5);
    expect(proficiencyBonus(fighter.level)).toBe(3);
    expect(calculateWeapon(fighter, greatsword)).toEqual({
      attackBonus: 9,
      damage: [{ type: 'slashing', diceCount: 2, dieSides: 6, modifier: 6, formula: '2d6 + 6 slashing' }],
    });
  });

  it('excludes proficiency from attack while keeping the same damage', () => {
    const result = calculateWeapon(fighter, { ...greatsword, proficient: false });
    expect(result.attackBonus).toBe(6);
    expect(result.damage).toEqual(calculateWeapon(fighter, greatsword).damage);
  });

  it('renders a negative modifier without clamping or adding a second sign', () => {
    const weak = { ...fighter, abilityScores: { ...fighter.abilityScores, strength: 7 } };
    const result = calculateWeapon(weak, { ...greatsword, proficient: false, magicBonus: 0 });
    expect(result.attackBonus).toBe(-2);
    expect(result.damage[0]?.formula).toBe('2d6 - 2 slashing');
  });

  it('uses Dexterity and keeps magic and ability bonuses off an elemental rider', () => {
    const result = calculateWeapon(fighter, {
      ...greatsword, name: 'Rapier +1', attackAbility: 'dexterity',
      damage: [{ ...slashing, type: 'piercing', diceCount: 1, dieSides: 8 }, fire],
    });
    expect(result.attackBonus).toBe(7);
    expect(result.damage.map(({ formula }) => formula)).toEqual(['1d8 + 4 piercing', '1d4 fire']);
  });

  it('applies manual attack and damage adjustments independently', () => {
    const result = calculateWeapon(fighter, {
      ...greatsword, equipmentAttackBonus: -2,
      damage: [{ ...slashing, flatBonus: 2 }, { ...fire, flatBonus: -1, addAbilityModifier: true }],
    });
    expect(result.attackBonus).toBe(7);
    expect(result.damage.map(({ formula }) => formula)).toEqual(['2d6 + 8 slashing', '1d4 + 4 fire']);
  });

  it('handles flat-only components and omits a zero dice modifier', () => {
    const result = calculateWeapon(fighter, {
      ...greatsword, magicBonus: 0, damage: [fire, { ...fire, diceCount: 0, flatBonus: 2 }],
    });
    expect(result.damage.map(({ formula }) => formula)).toEqual(['1d4 fire', '2 fire']);
  });

  it.each([
    { name: '  ' }, { magicBonus: -1 }, { equipmentAttackBonus: 0.5 }, { damage: [] },
    { damage: [{ ...slashing, diceCount: -1 }] }, { damage: [{ ...slashing, dieSides: 1 }] },
    { damage: [{ ...slashing, flatBonus: Infinity }] },
  ])('rejects invalid weapon fields %j', (changes) => {
    expect(() => calculateWeapon(fighter, { ...greatsword, ...changes })).toThrow();
  });

  it('rejects invalid character inputs even for a nonproficient weapon', () => {
    expect(() => calculateWeapon({ ...fighter, level: 0 }, { ...greatsword, proficient: false })).toThrow();
    expect(() => calculateWeapon({
      ...fighter, abilityScores: { ...fighter.abilityScores, wisdom: 0 },
    }, greatsword)).toThrow();
  });
});

it('validates serializable character data and rejects missing abilities and unknown damage types', () => {
  expect(characterDefinitionSchema.parse(fighter)).toEqual(fighter);
  expect(characterDefinitionSchema.safeParse({ ...fighter, abilityScores: { strength: 20 } }).success)
    .toBe(false);
  expect(characterDefinitionSchema.safeParse({
    ...fighter, weapons: [{ ...greatsword, damage: [{ ...slashing, type: 'plasma' }] }],
  }).success).toBe(false);
});
