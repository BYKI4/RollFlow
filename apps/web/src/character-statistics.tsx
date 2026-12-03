import { armorCatalog, calculateArmorClass, calculateSpellcasting } from '@rollflow/engine';
import { abilities, abilitySchema, abilityScoreSchema, armorIdSchema, levelSchema } from '@rollflow/shared';
import type { CharacterDefinition } from '@rollflow/shared';
import { signed } from './fields';

type EquipmentAndSpells = Pick<CharacterDefinition, 'armorEquipment' | 'spellcastingAbility'>;

interface CharacterStatisticsProps {
  character: Pick<CharacterDefinition, 'level' | 'abilityScores' | 'customEquipment'> & EquipmentAndSpells;
  onChange: (changes: Partial<EquipmentAndSpells>) => void;
}

const armorGroups = (['Light', 'Medium', 'Heavy'] as const).map((category) => ({
  category,
  options: Object.entries(armorCatalog).filter(([, armor]) => armor.category === category),
}));

export function CharacterStatistics({ character, onChange }: CharacterStatisticsProps) {
  const equipment = character.armorEquipment ?? { armor: null, shieldEquipped: false };
  const dexterity = abilityScoreSchema.safeParse(character.abilityScores.dexterity);
  const armorClass = calculateArmorClass(dexterity.success ? dexterity.data : null, equipment, character.customEquipment);
  const { spellcastingAbility } = character;
  const spellScore = abilityScoreSchema.safeParse(
    spellcastingAbility === undefined ? undefined : character.abilityScores[spellcastingAbility],
  );
  const level = levelSchema.safeParse(character.level);
  const spells = level.success && spellScore.success
    ? calculateSpellcasting(level.data, spellScore.data, character.customEquipment)
    : null;

  return (
    <section className="panel" aria-labelledby="statistics-heading">
      <h2 id="statistics-heading">Armor &amp; spellcasting</h2>
      <div className="result">
        <div>
          <div className="result-label" id="armor-class-label">Armor Class</div>
          <output aria-labelledby="armor-class-label">{armorClass ?? '—'}</output>
        </div>
        {spellcastingAbility !== undefined && (
          <>
            <div>
              <div className="result-label" id="spell-attack-label">Spell attack</div>
              <output aria-labelledby="spell-attack-label">{spells ? signed(spells.attackModifier) : '—'}</output>
            </div>
            <div>
              <div className="result-label" id="spell-save-label">Spell save DC</div>
              <output aria-labelledby="spell-save-label">{spells?.saveDC ?? '—'}</output>
            </div>
          </>
        )}
      </div>
      <div className="character-fields">
        <div>
          <label className="field">
            <span>Armor</span>
            <select value={equipment.armor ?? ''} onChange={(event) => {
              const value = event.currentTarget.value;
              onChange({ armorEquipment: { ...equipment, armor: value === '' ? null : armorIdSchema.parse(value) } });
            }}>
              <option value="">Unarmored</option>
              {armorGroups.map(({ category, options }) => (
                <optgroup key={category} label={`${category} armor`}>
                  {options.map(([id, armor]) => <option key={id} value={id}>{armor.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={equipment.shieldEquipped} onChange={(event) => {
              onChange({ armorEquipment: { ...equipment, shieldEquipped: event.currentTarget.checked } });
            }} />
            Equip shield
          </label>
        </div>
        <label className="field">
          <span>Spellcasting ability</span>
          <select className="capitalize" value={spellcastingAbility ?? ''} onChange={(event) => {
            const value = event.currentTarget.value;
            onChange({ spellcastingAbility: value === '' ? undefined : abilitySchema.parse(value) });
          }}>
            <option value="">None selected</option>
            {abilities.map((ability) => <option key={ability} value={ability}>{ability}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}
