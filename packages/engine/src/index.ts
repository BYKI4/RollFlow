import {
  abilityScoreSchema, abilityScoresSchema, armorEquipmentSchema, customEquipmentSchema,
  equipmentModifierTargets, levelSchema, weaponSchema,
} from '@rollflow/shared';
import type {
  ArmorEquipment, ArmorId, CharacterDefinition, CustomEquipment, DamageType, EquipmentModifierTarget, Weapon,
} from '@rollflow/shared';

export { characterPresets, loadCharacterPreset } from './character-presets.js';

export function abilityModifier(score: number): number {
  return Math.floor((abilityScoreSchema.parse(score) - 10) / 2);
}

export function proficiencyBonus(level: number): number {
  return 2 + Math.floor((levelSchema.parse(level) - 1) / 4);
}

function equipmentAdjustments(equipment: readonly CustomEquipment[] | undefined): Record<EquipmentModifierTarget, number> {
  const totals = { armorClass: 0, weaponAttack: 0, weaponDamage: 0, spellAttack: 0, spellSaveDC: 0 };
  if (equipment === undefined) return totals;

  for (const item of customEquipmentSchema.parse(equipment)) {
    if (!item.equipped) continue;
    for (const target of equipmentModifierTargets) {
      totals[target] += item.modifiers[target] ?? 0;
    }
  }
  return totals;
}

export const armorCatalog = {
  padded: { name: 'Padded', category: 'Light', baseAC: 11 },
  leather: { name: 'Leather', category: 'Light', baseAC: 11 },
  'studded-leather': { name: 'Studded leather', category: 'Light', baseAC: 12 },
  hide: { name: 'Hide', category: 'Medium', baseAC: 12 },
  'chain-shirt': { name: 'Chain shirt', category: 'Medium', baseAC: 13 },
  'scale-mail': { name: 'Scale mail', category: 'Medium', baseAC: 14 },
  breastplate: { name: 'Breastplate', category: 'Medium', baseAC: 14 },
  'half-plate': { name: 'Half plate', category: 'Medium', baseAC: 15 },
  'ring-mail': { name: 'Ring mail', category: 'Heavy', baseAC: 14 },
  'chain-mail': { name: 'Chain mail', category: 'Heavy', baseAC: 16 },
  splint: { name: 'Splint', category: 'Heavy', baseAC: 17 },
  plate: { name: 'Plate', category: 'Heavy', baseAC: 18 },
} as const satisfies Record<ArmorId, { name: string; category: 'Light' | 'Medium' | 'Heavy'; baseAC: number }>;

export function calculateArmorClass(
  dexterityScore: number | null,
  equipment?: ArmorEquipment,
  customEquipment?: readonly CustomEquipment[],
): number | null {
  const equipped = equipment === undefined ? undefined : armorEquipmentSchema.parse(equipment);
  const armor = equipped?.armor ? armorCatalog[equipped.armor] : undefined;
  const shieldBonus = equipped?.shieldEquipped ? 2 : 0;
  const equipmentBonus = equipmentAdjustments(customEquipment).armorClass;

  if (armor?.category === 'Heavy') return armor.baseAC + shieldBonus + equipmentBonus;
  if (dexterityScore === null) return null;

  const dexterity = abilityModifier(dexterityScore);
  const dexterityBonus = armor?.category === 'Medium' ? Math.min(dexterity, 2) : dexterity;
  return (armor?.baseAC ?? 10) + dexterityBonus + shieldBonus + equipmentBonus;
}

export function calculateSpellcasting(level: number, abilityScore: number, customEquipment?: readonly CustomEquipment[]) {
  const baseModifier = proficiencyBonus(level) + abilityModifier(abilityScore);
  const adjustments = equipmentAdjustments(customEquipment);
  return { attackModifier: baseModifier + adjustments.spellAttack, saveDC: 8 + baseModifier + adjustments.spellSaveDC };
}

export interface DamageFormula {
  type: DamageType;
  diceCount: number;
  dieSides: number;
  modifier: number;
  formula: string;
}

export interface WeaponSummary {
  attackBonus: number;
  damage: DamageFormula[];
}

export function calculateWeapon(
  character: Pick<CharacterDefinition, 'level' | 'abilityScores' | 'customEquipment'>,
  input: Weapon,
): WeaponSummary {
  const weapon = weaponSchema.parse(input);
  const scores = abilityScoresSchema.parse(character.abilityScores);
  const proficiency = proficiencyBonus(character.level);
  const ability = abilityModifier(scores[weapon.attackAbility]);
  const adjustments = equipmentAdjustments(character.customEquipment);
  const attackBonus = ability + (weapon.proficient ? proficiency : 0)
    + weapon.magicBonus + weapon.equipmentAttackBonus + adjustments.weaponAttack;

  const damage = weapon.damage.map((component, index): DamageFormula => {
    const { type, diceCount, dieSides, flatBonus, addAbilityModifier } = component;
    const modifier = flatBonus + (addAbilityModifier ? ability : 0)
      + (index === 0 ? weapon.magicBonus + adjustments.weaponDamage : 0);
    let formula = String(modifier);
    if (diceCount > 0) {
      formula = `${diceCount}d${dieSides}`;
      if (modifier !== 0) {
        formula += ` ${modifier < 0 ? '-' : '+'} ${Math.abs(modifier)}`;
      }
    }

    return { type, diceCount, dieSides, modifier, formula: `${formula} ${type}` };
  });

  return { attackBonus, damage };
}
