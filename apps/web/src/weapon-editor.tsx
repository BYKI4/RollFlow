import { useId, useRef, useState } from 'react';
import { calculateWeapon } from '@rollflow/engine';
import { abilities, abilitySchema, damageTypeSchema, damageTypes, weaponSchema } from '@rollflow/shared';
import type { CharacterDefinition, DamageComponent, Weapon } from '@rollflow/shared';
import { ChangeLabel, changeDescription } from './change-indicator';
import { hasValueChanged } from './character-session';
import { NumberField, signed } from './fields';
import { useSavedRows } from './saved-rows';

const signedMin = -2_147_483_648;
const signedMax = 2_147_483_647;
const standardDice = [4, 6, 8, 10, 12, 20, 100];

export const primaryDamage: DamageComponent = {
  type: 'slashing', diceCount: 1, dieSides: 6, flatBonus: 0, addAbilityModifier: true,
};

interface WeaponEditorProps {
  weapon: Weapon;
  saved?: Weapon | undefined;
  character: Pick<CharacterDefinition, 'level' | 'abilityScores' | 'customEquipment'>;
  validStats: boolean;
  startExpanded: boolean;
  onChange: (weapon: Weapon) => void;
  onRemove: () => void;
}

function DamageDieField({ dieSides, changed, onChange }: {
  dieSides: number;
  changed: boolean;
  onChange: (sides: number) => void;
}) {
  const [custom, setCustom] = useState(() => !standardDice.includes(dieSides));

  return (
    <div className="die-field">
      <label className="field" data-changed={(changed && !custom) || undefined}>
        <ChangeLabel changed={changed && !custom}>Damage die</ChangeLabel>
        <select value={custom ? 'custom' : dieSides} aria-describedby={changeDescription(changed && !custom)} onChange={(event) => {
          const choice = event.currentTarget.value;
          setCustom(choice === 'custom');
          if (choice !== 'custom') onChange(Number(choice));
        }}>
          {standardDice.map((sides) => <option key={sides} value={sides}>d{sides}</option>)}
          <option value="custom">Custom</option>
        </select>
      </label>
      {custom && <NumberField label="Custom die sides" value={dieSides} min={2} changed={changed} onChange={onChange} />}
    </div>
  );
}

export function WeaponEditor({ weapon, saved, character, validStats, startExpanded, onChange, onRemove }: WeaponEditorProps) {
  const [expanded, setExpanded] = useState(startExpanded);
  const titleId = useId();
  const configurationId = useId();
  const nextDamageKey = useRef(weapon.damage.length);
  const [damageKeys, setDamageKeys] = useState(() => weapon.damage.map((_, index) => index));
  const savedDamage = useSavedRows(weapon.damage, damageKeys, saved?.damage);
  const changed = hasValueChanged(saved, weapon);
  const damageDiffers = hasValueChanged(saved?.damage, weapon.damage);
  const damageCollectionChanged = saved !== undefined && damageDiffers
    && (saved.damage.length !== weapon.damage.length || savedDamage.some((component) => component === undefined));
  const fieldChanged = (key: keyof Weapon) => saved !== undefined && hasValueChanged(saved[key], weapon[key]);
  const validWeapon = weaponSchema.safeParse(weapon).success;
  const summary = validStats && validWeapon ? calculateWeapon(character, weapon) : undefined;
  const update = (changes: Partial<Weapon>) => onChange({ ...weapon, ...changes });

  function updateDamage(index: number, changes: Partial<DamageComponent>) {
    update({ damage: weapon.damage.map((item, position) => position === index ? { ...item, ...changes } : item) });
  }

  function addDamage() {
    const key = nextDamageKey.current++;
    setDamageKeys((current) => [...current, key]);
    update({
      damage: [...weapon.damage, {
        type: 'fire', diceCount: 1, dieSides: 4, flatBonus: 0, addAbilityModifier: false,
      }],
    });
  }

  function removeDamage(index: number) {
    setDamageKeys((current) => current.filter((_, position) => position !== index));
    update({ damage: weapon.damage.filter((_, position) => position !== index) });
  }

  return (
    <section className="weapon" aria-labelledby={titleId} aria-describedby={changeDescription(changed)}>
      <div className="weapon-heading">
        <h3 id={titleId}><ChangeLabel changed={changed}>{weapon.name.trim() || 'Unnamed weapon'}</ChangeLabel></h3>
        <button type="button" className="secondary" aria-expanded={expanded} aria-controls={configurationId}
          aria-describedby={changeDescription(changed, titleId)} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide settings' : 'Edit weapon'}
        </button>
      </div>

      <div className="result" aria-live="polite" aria-atomic="true">
        {summary ? (
          <>
            <div><div className="result-label">Attack bonus</div><strong>{signed(summary.attackBonus)}</strong></div>
            <div>
              <div className="result-label">Damage</div>
              <ul className="damage-formula">
                {summary.damage.map((component, index) => (
                  <li key={damageKeys[index]}>{component.formula}</li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <p>{validWeapon ? 'Enter valid ability scores and level to calculate this weapon.'
            : 'Enter a weapon name and valid whole numbers in the highlighted fields.'}</p>
        )}
      </div>

      <div id={configurationId} className="weapon-configuration" hidden={!expanded}>
        <label className="field weapon-name" data-changed={fieldChanged('name') || undefined}>
          <ChangeLabel changed={fieldChanged('name')}>Weapon name</ChangeLabel>
          <input autoFocus={startExpanded} required aria-invalid={!weapon.name.trim()} value={weapon.name}
            aria-describedby={changeDescription(fieldChanged('name'))}
            onChange={(event) => update({ name: event.currentTarget.value })} />
        </label>
        <div className="weapon-options">
          <label className="field" data-changed={fieldChanged('attackAbility') || undefined}>
            <ChangeLabel changed={fieldChanged('attackAbility')}>Attack ability</ChangeLabel>
            <select className="capitalize" value={weapon.attackAbility} aria-describedby={changeDescription(fieldChanged('attackAbility'))}
              onChange={(event) => update({ attackAbility: abilitySchema.parse(event.currentTarget.value) })}>
              {abilities.map((ability) => <option key={ability} value={ability}>{ability}</option>)}
            </select>
          </label>
          <NumberField label="Magic bonus" value={weapon.magicBonus} min={0} max={signedMax}
            changed={fieldChanged('magicBonus')}
            onChange={(magicBonus) => update({ magicBonus })} />
          <NumberField label="Extra attack bonus" value={weapon.equipmentAttackBonus}
            min={signedMin} max={signedMax} changed={fieldChanged('equipmentAttackBonus')}
            onChange={(equipmentAttackBonus) => update({ equipmentAttackBonus })} />
        </div>
        <label className="check proficiency" data-changed={fieldChanged('proficient') || undefined}>
          <input type="checkbox" checked={weapon.proficient}
            aria-describedby={changeDescription(fieldChanged('proficient'))}
            onChange={(event) => update({ proficient: event.currentTarget.checked })} />
          <ChangeLabel changed={fieldChanged('proficient')}>Proficient with this weapon</ChangeLabel>
        </label>

        <h4 className="damage-heading" aria-describedby={changeDescription(damageCollectionChanged)}>
          <ChangeLabel changed={damageCollectionChanged}>Damage components</ChangeLabel>
        </h4>
        <p className="hint damage-hint">The magic bonus also applies to primary damage. Use 0 dice for flat damage.</p>
        <div className="damage-components">
          {weapon.damage.map((component, index) => {
            const previous = damageDiffers ? savedDamage[index] : saved?.damage[index];
            const componentChanged = saved !== undefined && hasValueChanged(previous, component);
            const damageChanged = (key: keyof DamageComponent) => previous !== undefined && hasValueChanged(previous[key], component[key]);
            return (
              <fieldset className="component" key={damageKeys[index]} aria-describedby={changeDescription(componentChanged)}>
                <legend><ChangeLabel changed={componentChanged}>{index === 0 ? 'Primary damage' : `Extra damage ${index}`}</ChangeLabel></legend>
                <div className="damage-options">
                  <label className="field" data-changed={damageChanged('type') || undefined}>
                    <ChangeLabel changed={damageChanged('type')}>Damage type</ChangeLabel>
                    <select className="capitalize" value={component.type}
                      aria-describedby={changeDescription(damageChanged('type'))}
                      onChange={(event) => updateDamage(index, { type: damageTypeSchema.parse(event.currentTarget.value) })}>
                      {damageTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </label>
                  <NumberField label="Dice count" value={component.diceCount} min={0}
                    changed={damageChanged('diceCount')}
                    onChange={(diceCount) => updateDamage(index, { diceCount })} />
                  <DamageDieField dieSides={component.dieSides} changed={damageChanged('dieSides')}
                    onChange={(dieSides) => updateDamage(index, { dieSides })} />
                  <NumberField label="Flat damage bonus" value={component.flatBonus} min={signedMin} max={signedMax}
                    changed={damageChanged('flatBonus')}
                    onChange={(flatBonus) => updateDamage(index, { flatBonus })} />
                </div>
                <div className="component-footer">
                  <label className="check" data-changed={damageChanged('addAbilityModifier') || undefined}>
                    <input type="checkbox" checked={component.addAbilityModifier}
                      aria-describedby={changeDescription(damageChanged('addAbilityModifier'))}
                      onChange={(event) => updateDamage(index, { addAbilityModifier: event.currentTarget.checked })} />
                    <ChangeLabel changed={damageChanged('addAbilityModifier')}>Add ability modifier to damage</ChangeLabel>
                  </label>
                  {index > 0 && (
                    <button type="button" className="quiet danger" onClick={() => removeDamage(index)}>Remove damage</button>
                  )}
                </div>
              </fieldset>
            );
          })}
        </div>
        <div className="weapon-actions">
          <button type="button" className="secondary" onClick={addDamage}>Add extra damage</button>
          <button type="button" className="quiet danger" onClick={onRemove}>Remove weapon</button>
        </div>
      </div>
    </section>
  );
}
