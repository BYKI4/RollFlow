import { useRef, useState } from 'react';
import { abilityModifier, proficiencyBonus } from '@rollflow/engine';
import { abilities, abilityScoreBounds, abilityScoreSchema, levelBounds, levelSchema } from '@rollflow/shared';
import type { CharacterDefinition, Weapon } from '@rollflow/shared';
import { CharacterStatistics } from './character-statistics';
import { EquipmentEditor } from './equipment-editor';
import { NumberField, signed } from './fields';
import { primaryDamage, WeaponEditor } from './weapon-editor';

type Profile = Omit<CharacterDefinition, 'weapons'>;

const classes = ['Paladin', 'Fighter', 'Sorcerer', 'Druid'];
const fighterSubclasses = ['Echo Knight', 'Rune Knight'];
const exampleProfile: Profile = {
  name: 'Example Fighter', race: '', className: 'Fighter', subclass: '', level: 8,
  abilityScores: {
    strength: 20, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
  },
};
const exampleWeapon: Weapon = {
  name: 'Greatsword +1', attackAbility: 'strength', proficient: true, magicBonus: 1,
  equipmentAttackBonus: 0, damage: [{ ...primaryDamage, diceCount: 2 }],
};

export function CharacterEditor() {
  const [profile, setProfile] = useState(exampleProfile);
  const [customSubclass, setCustomSubclass] = useState(false);
  const [weapons, setWeapons] = useState([{ id: 0, weapon: exampleWeapon }]);
  const nextWeaponId = useRef(1);
  const level = levelSchema.safeParse(profile.level);
  const scores = abilities.map((ability) => abilityScoreSchema.safeParse(profile.abilityScores[ability]));
  const validStats = level.success && scores.every((score) => score.success);
  const updateProfile = (changes: Partial<Profile>) => setProfile((current) => ({ ...current, ...changes }));

  function addWeapon() {
    const id = nextWeaponId.current++;
    const weapon: Weapon = {
      name: 'New weapon', attackAbility: 'strength', proficient: false, magicBonus: 0,
      equipmentAttackBonus: 0, damage: [primaryDamage],
    };
    setWeapons((current) => [...current, { id, weapon }]);
  }

  return (
    <>
      <header className="site-header"><div className="page-width">RollFlow</div></header>
      <main className="page-width editor">
        <h1>Character editor</h1>
        <div className="editor-grid">
          <div className="profile-column">
            <section className="panel" aria-labelledby="character-heading">
              <h2 id="character-heading">Character</h2>
              <div className="character-fields">
                <label className="field full">
                  <span>Character name</span>
                  <input required aria-invalid={!profile.name.trim()} value={profile.name}
                    onChange={(event) => updateProfile({ name: event.currentTarget.value })} />
                </label>
                <label className="field">
                  <span>Race</span>
                  <input value={profile.race} onChange={(event) => updateProfile({ race: event.currentTarget.value })} />
                </label>
                <NumberField label="Level" value={profile.level} {...levelBounds}
                  onChange={(newLevel) => updateProfile({ level: newLevel })} />
                <label className="field">
                  <span>Class</span>
                  <select value={profile.className} onChange={(event) => {
                    updateProfile({ className: event.currentTarget.value, subclass: '' });
                    setCustomSubclass(false);
                  }}>
                    {classes.map((className) => <option key={className}>{className}</option>)}
                  </select>
                </label>
                {profile.className === 'Fighter' && (
                  <label className="field">
                    <span>Subclass</span>
                    <select value={customSubclass ? 'custom' : profile.subclass} onChange={(event) => {
                      const choice = event.currentTarget.value;
                      setCustomSubclass(choice === 'custom');
                      updateProfile({ subclass: choice === 'custom' ? '' : choice });
                    }}>
                      <option value="">None selected</option>
                      {fighterSubclasses.map((subclass) => <option key={subclass}>{subclass}</option>)}
                      <option value="custom">Custom subclass</option>
                    </select>
                  </label>
                )}
                {(profile.className !== 'Fighter' || customSubclass) && (
                  <label className={customSubclass ? 'field full' : 'field'}>
                    <span>{customSubclass ? 'Custom subclass name' : 'Subclass'}</span>
                    <input value={profile.subclass}
                      onChange={(event) => updateProfile({ subclass: event.currentTarget.value })} />
                  </label>
                )}
              </div>
              <p className="hint">Class and subclass are labels only.</p>
            </section>

            <section className="panel" aria-labelledby="abilities-heading">
              <div className="section-heading abilities-heading">
                <h2 id="abilities-heading">Ability scores</h2>
                <div className="proficiency-result">
                  Proficiency <output aria-label="Proficiency bonus">{level.success
                    ? signed(proficiencyBonus(level.data)) : '—'}</output>
                </div>
              </div>
              <p className="hint">Enter your final scores from 1 to 30.</p>
              <div className="ability-grid">
                {abilities.map((ability, index) => {
                  const label = ability.charAt(0).toUpperCase() + ability.slice(1);
                  const score = scores[index];
                  return (
                    <div className="ability" key={ability}>
                      <NumberField label={label} value={profile.abilityScores[ability]} {...abilityScoreBounds}
                        onChange={(value) => setProfile((current) => ({
                          ...current, abilityScores: { ...current.abilityScores, [ability]: value },
                        }))} />
                      <output aria-label={`${label} modifier`}>{score?.success
                        ? signed(abilityModifier(score.data)) : '—'}</output>
                    </div>
                  );
                })}
              </div>
              {!level.success && <p className="error" role="status">Level must be a whole number from 1 to 20.</p>}
              {scores.some((score) => !score.success) && (
                <p className="error" role="status">Ability scores must be whole numbers from 1 to 30.</p>
              )}
            </section>

            <CharacterStatistics character={profile} onChange={updateProfile} />
            <EquipmentEditor items={profile.customEquipment ?? []} onChange={(customEquipment) => updateProfile({ customEquipment })} />
          </div>

          <section aria-labelledby="weapons-heading" className="panel weapons-panel">
            <div className="section-heading">
              <h2 id="weapons-heading">Weapons</h2>
              <button className="primary" type="button" onClick={addWeapon}>Add weapon</button>
            </div>
            {weapons.length === 0 && <p className="empty">Add a weapon to see its attack and damage.</p>}
            <div className="weapon-list">
              {weapons.map(({ id, weapon }) => (
                <WeaponEditor key={id} character={profile} validStats={validStats} weapon={weapon} startExpanded={id !== 0}
                  onChange={(updatedWeapon) => setWeapons((current) => current.map((item) => (
                    item.id === id ? { ...item, weapon: updatedWeapon } : item
                  )))}
                  onRemove={() => setWeapons((current) => current.filter((item) => item.id !== id))}
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
