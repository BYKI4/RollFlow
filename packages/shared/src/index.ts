import { z } from 'zod';

export const abilities = [
  'strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma',
] as const;

export const damageTypes = [
  'acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic',
  'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder',
] as const;

export const abilityScoreBounds = { min: 1, max: 30 } as const;
export const levelBounds = { min: 1, max: 20 } as const;

export const abilitySchema = z.enum(abilities);
export const damageTypeSchema = z.enum(damageTypes);
export const abilityScoreSchema = z.int().min(abilityScoreBounds.min).max(abilityScoreBounds.max);
export const levelSchema = z.int().min(levelBounds.min).max(levelBounds.max);
export const abilityScoresSchema = z.record(abilitySchema, abilityScoreSchema);

export const armorIdSchema = z.enum([
  'padded', 'leather', 'studded-leather', 'hide', 'chain-shirt', 'scale-mail', 'breastplate',
  'half-plate', 'ring-mail', 'chain-mail', 'splint', 'plate',
]);

export const armorEquipmentSchema = z.strictObject({
  armor: armorIdSchema.nullable(),
  shieldEquipped: z.boolean(),
});

export const equipmentModifierTargets = [
  'armorClass', 'weaponAttack', 'weaponDamage', 'spellAttack', 'spellSaveDC',
] as const;
const equipmentModifierTargetSchema = z.enum(equipmentModifierTargets);
export const equipmentModifierBounds = { min: -2_147_483_648, max: 2_147_483_647 } as const;
const customEquipmentItemSchema = z.strictObject({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  equipped: z.boolean(),
  modifiers: z.partialRecord(equipmentModifierTargetSchema,
    z.int().min(equipmentModifierBounds.min).max(equipmentModifierBounds.max)),
});

export const customEquipmentSchema = z.array(customEquipmentItemSchema).refine(
  (items) => new Set(items.map(({ id }) => id)).size === items.length,
  'Equipment IDs must be unique.',
);

export const damageComponentSchema = z.strictObject({
  type: damageTypeSchema,
  diceCount: z.int().min(0),
  dieSides: z.int().min(2),
  flatBonus: z.int32(),
  addAbilityModifier: z.boolean(),
});

export const weaponSchema = z.strictObject({
  name: z.string().trim().min(1),
  attackAbility: abilitySchema,
  proficient: z.boolean(),
  magicBonus: z.int32().min(0),
  equipmentAttackBonus: z.int32(),
  damage: z.array(damageComponentSchema).min(1),
});

export const characterDefinitionSchema = z.strictObject({
  name: z.string().trim().min(1),
  race: z.string().trim(),
  className: z.string().trim().min(1),
  subclass: z.string().trim(),
  level: levelSchema,
  abilityScores: abilityScoresSchema,
  weapons: z.array(weaponSchema),
  armorEquipment: armorEquipmentSchema.optional(),
  spellcastingAbility: abilitySchema.optional(),
  customEquipment: customEquipmentSchema.optional(),
});

export type Ability = z.infer<typeof abilitySchema>;
export type AbilityScores = z.infer<typeof abilityScoresSchema>;
export type DamageType = z.infer<typeof damageTypeSchema>;
export type DamageComponent = z.infer<typeof damageComponentSchema>;
export type Weapon = z.infer<typeof weaponSchema>;
export type ArmorId = z.infer<typeof armorIdSchema>;
export type ArmorEquipment = z.infer<typeof armorEquipmentSchema>;
export type EquipmentModifierTarget = z.infer<typeof equipmentModifierTargetSchema>;
export type CustomEquipment = z.infer<typeof customEquipmentItemSchema>;
export type CharacterDefinition = z.infer<typeof characterDefinitionSchema>;
