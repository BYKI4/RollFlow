import { armorCatalog, calculateArmorClass, calculateSpellcasting } from '@rollflow/engine';
import { abilities, abilitySchema, abilityScoreSchema, armorIdSchema, levelSchema } from '@rollflow/shared';
import type { CharacterDefinition } from '@rollflow/shared';
import { ChangeLabel, changeDescription } from './change-indicator';
import { hasSpellSlotsChanged, hasValueChanged } from './character-session';
import { signed } from './fields';
import { SpellSlotsEditor } from './spell-slots-editor';

type EquipmentAndSpells = Pick<CharacterDefinition, 'armorEquipment' | 'spellcastingAbility' | 'spellSlots'>;

interface CharacterStatisticsProps {
  character: Pick<CharacterDefinition, 'level' | 'abilityScores' | 'customEquipment'> & EquipmentAndSpells;
  saved: EquipmentAndSpells;
  onChange: (changes: Partial<EquipmentAndSpells>) => void;
}

const armorGroups = (['Light', 'Medium', 'Heavy'] as const).map((category) => ({
  category,
  options: Object.entries(armorCatalog).filter(([, armor]) => armor.category === category),
}));

export function CharacterStatistics({ character, saved, onChange }: CharacterStatisticsProps) {
  const equipment = character.armorEquipment ?? { armor: null, shieldEquipped: false };
  const dexterity = abilityScoreSchema.safeParse(character.abilityScores.dexterity);
  const armorClass = calculateArmorClass(dexterity.success ? dexterity.data : null, equipment, character.customEquipment);
  const { spellcastingAbility } = character;
  const armorChanged = hasValueChanged(saved.armorEquipment?.armor ?? null, equipment.armor);
  const shieldChanged = hasValueChanged(saved.armorEquipment?.shieldEquipped ?? false, equipment.shieldEquipped);
  const spellAbilityChanged = hasValueChanged(saved.spellcastingAbility, spellcastingAbility);
  const armorSectionChanged = armorChanged || shieldChanged;
  const spellcastingChanged = spellAbilityChanged || hasSpellSlotsChanged(saved.spellSlots, character.spellSlots);
  const spellScore = abilityScoreSchema.safeParse(
    spellcastingAbility === undefined ? undefined : character.abilityScores[spellcastingAbility],
  );
  const level = levelSchema.safeParse(character.level);
  const spells = level.success && spellScore.success
    ? calculateSpellcasting(level.data, spellScore.data, character.customEquipment)
    : null;

  return (
    <>
      <section className="panel" aria-labelledby="armor-heading" aria-describedby={changeDescription(armorSectionChanged)}>
        <h2 id="armor-heading"><ChangeLabel changed={armorSectionChanged}>Armor</ChangeLabel></h2>
        <div className="result">
          <div>
            <div className="result-label" id="armor-class-label">Armor Class</div>
            <output aria-labelledby="armor-class-label">{armorClass ?? '—'}</output>
          </div>
        </div>
        <div className="character-fields">
          <label className="field full" data-changed={armorChanged || undefined}>
            <ChangeLabel changed={armorChanged}>Armor</ChangeLabel>
            <select value={equipment.armor ?? ''} aria-describedby={changeDescription(armorChanged)} onChange={(event) => {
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
          <label className="check full" data-changed={shieldChanged || undefined}>
            <input type="checkbox" checked={equipment.shieldEquipped} aria-describedby={changeDescription(shieldChanged)} onChange={(event) => {
              onChange({ armorEquipment: { ...equipment, shieldEquipped: event.currentTarget.checked } });
            }} />
            <ChangeLabel changed={shieldChanged}>Equip shield</ChangeLabel>
          </label>
        </div>
      </section>

      <section className="panel" aria-labelledby="spellcasting-heading" aria-describedby={changeDescription(spellcastingChanged)}>
        <h2 id="spellcasting-heading"><ChangeLabel changed={spellcastingChanged}>Spellcasting</ChangeLabel></h2>
        {spellcastingAbility !== undefined && (
          <div className="result">
            <div>
              <div className="result-label" id="spell-attack-label">Spell attack</div>
              <output aria-labelledby="spell-attack-label">{spells ? signed(spells.attackModifier) : '—'}</output>
            </div>
            <div>
              <div className="result-label" id="spell-save-label">Spell save DC</div>
              <output aria-labelledby="spell-save-label">{spells?.saveDC ?? '—'}</output>
            </div>
          </div>
        )}
        <div className="character-fields">
          <label className="field full" data-changed={spellAbilityChanged || undefined}>
            <ChangeLabel changed={spellAbilityChanged}>Spellcasting ability</ChangeLabel>
            <select className="capitalize" value={spellcastingAbility ?? ''}
              aria-describedby={changeDescription(spellAbilityChanged)} onChange={(event) => {
                const value = event.currentTarget.value;
                onChange({ spellcastingAbility: value === '' ? undefined : abilitySchema.parse(value) });
              }}>
              <option value="">None selected</option>
              {abilities.map((ability) => <option key={ability} value={ability}>{ability}</option>)}
            </select>
          </label>
        </div>
        <SpellSlotsEditor slots={character.spellSlots ?? []} saved={saved.spellSlots} onChange={(spellSlots) => onChange({ spellSlots })} />
      </section>
    </>
  );
}
