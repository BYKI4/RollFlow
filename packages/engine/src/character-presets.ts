import { characterDefinitionSchema } from '@rollflow/shared';
import type { CharacterDefinition } from '@rollflow/shared';

interface CharacterPreset {
  id: string;
  character: CharacterDefinition;
}

export const characterPresets = [
  {
    id: 'fighter',
    character: {
      name: 'Example Fighter', race: '', className: 'Fighter', subclass: '', level: 8,
      maximumHP: 52,
      abilityScores: {
        strength: 20, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
      },
      weapons: [{
        name: 'Greatsword +1', attackAbility: 'strength', proficient: true, magicBonus: 1, equipmentAttackBonus: 0,
        damage: [{ type: 'slashing', diceCount: 2, dieSides: 6, flatBonus: 0, addAbilityModifier: true }],
      }],
    },
  },
  {
    id: 'druid',
    character: {
      name: 'Example Druid', race: '', className: 'Druid', subclass: '', level: 3,
      maximumHP: 24,
      abilityScores: {
        strength: 10, dexterity: 14, constitution: 14, intelligence: 10, wisdom: 16, charisma: 10,
      },
      weapons: [{
        name: 'Oak staff', attackAbility: 'strength', proficient: true, magicBonus: 0, equipmentAttackBonus: 0,
        damage: [{ type: 'bludgeoning', diceCount: 1, dieSides: 6, flatBonus: 0, addAbilityModifier: true }],
      }],
      armorEquipment: { armor: 'hide', shieldEquipped: true },
      spellcastingAbility: 'wisdom',
      spellSlots: [{ level: 1, maximum: 4 }, { level: 2, maximum: 2 }],
      customEquipment: [{
        id: 'carved-ward', name: 'Carved ward', equipped: true, modifiers: { armorClass: 1, spellSaveDC: 1 },
      }],
    },
  },
] as const satisfies readonly [CharacterPreset, ...CharacterPreset[]];

export function loadCharacterPreset(definition: unknown): CharacterDefinition {
  return characterDefinitionSchema.parse(definition);
}
