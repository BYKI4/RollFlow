import { useEffect, useRef, useState } from 'react';
import { abilityModifier, proficiencyBonus } from '@rollflow/engine';
import { abilities, abilityScoreBounds, abilityScoreSchema, levelBounds, levelSchema, maximumHPSchema } from '@rollflow/shared';
import type { CharacterDefinition, Weapon } from '@rollflow/shared';
import { CharacterStatistics } from './character-statistics';
import { EquipmentEditor, previewArtifacts } from './equipment-editor';
import {
  beginNewCharacter, createCharacterSession, deleteSavedCharacter, discardCharacterChanges, hasUnsavedChanges,
  hasValueChanged, saveCharacter, switchCharacter, updateCharacterDraft,
} from './character-session';
import type { CharacterSession } from './character-session';
import { ChangeLabel, ChangeLegend, changeDescription } from './change-indicator';
import { NumberField, signed } from './fields';
import { useSavedRows } from './saved-rows';
import { primaryDamage, WeaponEditor } from './weapon-editor';

const classes = ['Paladin', 'Fighter', 'Sorcerer', 'Druid'];
const fighterSubclasses = ['Echo Knight', 'Rune Knight'];

export function CharacterEditor() {
  const [session, setSession] = useState<CharacterSession>(createCharacterSession);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const confirmation = useRef<HTMLDialogElement>(null);
  const continueEditing = useRef<HTMLButtonElement>(null);
  const deletion = useRef<HTMLDialogElement>(null);
  const cancelDeletion = useRef<HTMLButtonElement>(null);
  const deletionTarget = useRef<string | null>(null);
  const selector = useRef<HTMLSelectElement>(null);
  const newButton = useRef<HTMLButtonElement>(null);
  const dirty = hasUnsavedChanges(session);
  const creating = session.mode === 'new';

  useEffect(() => {
    if (message) (selector.current ?? newButton.current)?.focus();
  }, [message, session.active?.id]);

  function newCharacter() {
    setSession(beginNewCharacter);
    setMessage('');
  }

  function saveChanges() {
    const saved = saveCharacter(session);
    if (!saved) {
      const problems = [];
      if (!session.draft?.name.trim()) problems.push('Enter a character name.');
      if (!maximumHPSchema.safeParse(session.draft?.maximumHP).success) {
        problems.push('Enter a positive whole number for Maximum HP.');
      }
      setError(problems.join(' ') || 'Some character fields are invalid. Continue editing to correct them, or discard your changes.');
      return;
    }
    setSession(saved);
    confirmation.current?.close();
    setMessage(creating ? 'New character saved for this session.' : 'Character saved for this session.');
  }

  function discardChanges() {
    setSession(discardCharacterChanges);
    confirmation.current?.close();
    setMessage(creating ? 'Character creation canceled.' : 'Restored the saved character.');
  }

  function confirmDeletion() {
    if (session.mode !== 'saved' || dirty) return;
    deletionTarget.current = session.active.id;
    deletion.current?.showModal();
    cancelDeletion.current?.focus();
  }

  function deleteCharacter() {
    const id = deletionTarget.current;
    if (!id) return;
    setSession((current) => deleteSavedCharacter(current, id));
    deletion.current?.close();
    setMessage('Character deleted.');
  }

  return (
    <>
      <header className="site-header"><div className="page-width">RollFlow</div></header>
      <main className="page-width editor">
        <h1>Character editor</h1>
        {session.mode === 'empty' ? (
          <section className="panel" aria-labelledby="empty-characters-heading">
            <div className="section-heading">
              <h2 id="empty-characters-heading">No saved characters</h2>
              <button type="button" className="primary" ref={newButton} onClick={newCharacter}>+ New character</button>
            </div>
            <p className="hint">Create a character to start building their sheet.</p>
          </section>
        ) : <div className="character-controls">
          <label className="field">
            <span>Saved character</span>
            <select ref={selector} value={creating ? '' : session.active?.id} disabled={dirty}
              aria-describedby={dirty ? 'unsaved-character-changes' : undefined}
              onChange={(event) => {
                const id = event.currentTarget.value;
                setSession((current) => switchCharacter(current, id));
                setMessage('');
              }}>
              {creating && <option value="">New character draft</option>}
              {session.saved.map(({ id, character }, index) => (
                <option key={id} value={id}>{character.name}{session.saved.some((other) => (
                  other.id !== id && other.character.name === character.name
                )) ? ` (${index + 1})` : ''}</option>
              ))}
            </select>
          </label>
          <button type="button" className="secondary" disabled={dirty} onClick={newCharacter}>+ New character</button>
          <button type="button" className="secondary danger" disabled={dirty} onClick={confirmDeletion}>Delete character</button>
          {dirty && (
            <button type="button" className="primary" onClick={() => {
              setError('');
              confirmation.current?.showModal();
              continueEditing.current?.focus();
            }}>Save / Discard</button>
          )}
        </div>}
        {dirty && <p className="hint character-message" id="unsaved-character-changes" role="status">
          <strong>{creating ? 'Unsaved new character.' : 'Unsaved changes.'}</strong>{' '}
          {creating ? 'Save or discard the draft before switching characters.' : 'Save or discard them before switching characters.'}
        </p>}
        {message && <p className={session.mode === 'empty' ? 'hint' : 'hint character-message'} role="status">{message}</p>}
        {session.mode !== 'empty' && <ChangeLegend />}
        <dialog className="panel character-confirmation" ref={confirmation} aria-labelledby="character-confirmation-title"
          aria-describedby="character-confirmation-description">
          <h2 id="character-confirmation-title">Unsaved changes</h2>
          <p id="character-confirmation-description">
            {creating ? 'Save this new character for this session, or discard the draft to cancel creation.'
              : 'Save your edits to this character for this session, or discard them and restore the last saved version.'}
          </p>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="character-dialog-actions">
            <button type="button" className="primary" onClick={saveChanges}>Save changes</button>
            <button type="button" className="secondary danger" onClick={discardChanges}>Discard changes</button>
            <form method="dialog">
              <button type="submit" className="secondary" ref={continueEditing}>Continue editing</button>
            </form>
          </div>
        </dialog>
        <dialog className="panel character-confirmation" ref={deletion} aria-labelledby="character-deletion-title"
          aria-describedby="character-deletion-description">
          <h2 id="character-deletion-title">Delete character</h2>
          <p id="character-deletion-description">Delete <strong>{session.active?.character.name}</strong> from this session? This cannot be undone.</p>
          <div className="character-dialog-actions">
            <button type="button" className="secondary danger" onClick={deleteCharacter}>Delete character</button>
            <form method="dialog">
              <button type="submit" className="secondary" ref={cancelDeletion}>Cancel deletion</button>
            </form>
          </div>
        </dialog>
        {session.mode !== 'empty' && <CharacterDraft key={session.revision} character={session.draft}
          creating={creating} saved={session.mode === 'new' ? session.defaults : session.active.character} onChange={(draft) => {
          setSession((current) => updateCharacterDraft(current, draft));
          setMessage('');
        }} />}
      </main>
    </>
  );
}

function CharacterDraft({ character: profile, creating, saved, onChange }: {
  character: CharacterDefinition;
  creating: boolean;
  saved: CharacterDefinition;
  onChange: (character: CharacterDefinition) => void;
}) {
  const [customSubclass, setCustomSubclass] = useState(() =>
    profile.className === 'Fighter' && profile.subclass !== '' && !fighterSubclasses.includes(profile.subclass));
  const [weaponRows, setWeaponRows] = useState(() =>
    profile.weapons.map((_, id) => ({ id, startExpanded: false })));
  const nextWeaponId = useRef(profile.weapons.length);
  const savedWeapons = useSavedRows(profile.weapons, weaponRows.map(({ id }) => id), saved.weapons);
  const [equipmentPreview, setEquipmentPreview] = useState(() => profile.customEquipment ?? []);
  const level = levelSchema.safeParse(profile.level);
  const scores = abilities.map((ability) => abilityScoreSchema.safeParse(profile.abilityScores[ability]));
  const validStats = level.success && scores.every((score) => score.success);
  const details = {
    name: hasValueChanged(saved.name, profile.name),
    race: hasValueChanged(saved.race, profile.race),
    level: hasValueChanged(saved.level, profile.level),
    maximumHP: hasValueChanged(saved.maximumHP, profile.maximumHP),
    className: hasValueChanged(saved.className, profile.className),
    subclass: hasValueChanged(saved.subclass, profile.subclass),
  };
  const characterChanged = Object.values(details).some(Boolean);
  const scoresChanged = hasValueChanged(saved.abilityScores, profile.abilityScores);
  const weaponsChanged = hasValueChanged(saved.weapons, profile.weapons);

  function updateProfile(changes: Partial<CharacterDefinition>) {
    onChange({ ...profile, ...changes });
  }

  function addWeapon() {
    const id = nextWeaponId.current++;
    const weapon: Weapon = {
      name: 'New weapon', attackAbility: 'strength', proficient: false, magicBonus: 0,
      equipmentAttackBonus: 0, damage: [primaryDamage],
    };
    setWeaponRows((current) => [...current, { id, startExpanded: true }]);
    updateProfile({ weapons: [...profile.weapons, weapon] });
  }

  return (
    <div className="editor-grid">
      <div className="profile-column">
        <section className="panel" aria-labelledby="character-heading" aria-describedby={changeDescription(characterChanged)}>
          <h2 id="character-heading"><ChangeLabel changed={characterChanged}>{creating ? 'New character' : 'Character'}</ChangeLabel></h2>
          <div className="character-fields">
            <label className="field full" data-changed={details.name || undefined}>
              <ChangeLabel changed={details.name}>Character name</ChangeLabel>
              <input required autoFocus={creating} aria-invalid={!profile.name.trim()} value={profile.name}
                aria-describedby={changeDescription(details.name)}
                onChange={(event) => updateProfile({ name: event.currentTarget.value })} />
            </label>
            <NumberField label="Level" value={profile.level} changed={details.level} {...levelBounds}
              onChange={(newLevel) => updateProfile({ level: newLevel })} />
            <NumberField label="Maximum HP" value={profile.maximumHP ?? NaN} changed={details.maximumHP} min={1}
              error={profile.maximumHP !== undefined && !maximumHPSchema.safeParse(profile.maximumHP).success
                ? 'Enter a positive whole number.' : undefined}
              onChange={(maximumHP) => updateProfile({ maximumHP: Number.isNaN(maximumHP) ? undefined : maximumHP })} />
            <label className="field" data-changed={details.race || undefined}>
              <ChangeLabel changed={details.race}>Race</ChangeLabel>
              <input value={profile.race} aria-describedby={changeDescription(details.race)}
                onChange={(event) => updateProfile({ race: event.currentTarget.value })} />
            </label>
            <label className="field" data-changed={details.className || undefined}>
              <ChangeLabel changed={details.className}>Class</ChangeLabel>
              <select value={profile.className} aria-describedby={changeDescription(details.className)} onChange={(event) => {
                updateProfile({ className: event.currentTarget.value, subclass: '' });
                setCustomSubclass(false);
              }}>
                <option value="">None selected</option>
                {profile.className && !classes.includes(profile.className) && <option>{profile.className}</option>}
                {classes.map((className) => <option key={className}>{className}</option>)}
              </select>
            </label>
            {profile.className === 'Fighter' && (
              <label className="field" data-changed={details.subclass || undefined}>
                <ChangeLabel changed={details.subclass}>Subclass</ChangeLabel>
                <select value={customSubclass ? 'custom' : profile.subclass}
                  aria-describedby={changeDescription(details.subclass)} onChange={(event) => {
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
            {profile.className && (profile.className !== 'Fighter' || customSubclass) && (
              <label className={customSubclass ? 'field full' : 'field'} data-changed={details.subclass || undefined}>
                <ChangeLabel changed={details.subclass}>{customSubclass ? 'Custom subclass name' : 'Subclass'}</ChangeLabel>
                <input value={profile.subclass} aria-describedby={changeDescription(details.subclass)}
                  onChange={(event) => updateProfile({ subclass: event.currentTarget.value })} />
              </label>
            )}
          </div>
          <p className="hint">Class and subclass are labels only.</p>
        </section>

        <section className="panel" aria-labelledby="abilities-heading" aria-describedby={changeDescription(scoresChanged)}>
          <div className="section-heading abilities-heading">
            <h2 id="abilities-heading"><ChangeLabel changed={scoresChanged}>Ability scores</ChangeLabel></h2>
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
                    changed={hasValueChanged(saved.abilityScores[ability], profile.abilityScores[ability])}
                    onChange={(value) => updateProfile({
                    abilityScores: { ...profile.abilityScores, [ability]: value },
                  })} />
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

        <CharacterStatistics character={{ ...profile, customEquipment: equipmentPreview }} saved={saved} onChange={updateProfile} />
        <EquipmentEditor items={profile.customEquipment ?? []} savedItems={saved.customEquipment ?? []} previewItems={equipmentPreview}
          onChange={(customEquipment) => {
            setEquipmentPreview((previous) => previewArtifacts(customEquipment, previous));
            updateProfile({ customEquipment });
          }} />
      </div>

      <section aria-labelledby="weapons-heading" className="panel weapons-panel" aria-describedby={changeDescription(weaponsChanged)}>
        <div className="section-heading">
          <h2 id="weapons-heading"><ChangeLabel changed={weaponsChanged}>Weapons</ChangeLabel></h2>
          <button className="primary" type="button" onClick={addWeapon}>Add weapon</button>
        </div>
        {profile.weapons.length === 0 && <p className="empty">Add a weapon to see its attack and damage.</p>}
        <div className="weapon-list">
          {profile.weapons.map((weapon, index) => (
            <WeaponEditor key={weaponRows[index]?.id} character={{ ...profile, customEquipment: equipmentPreview }}
              weapon={weapon} saved={weaponsChanged ? savedWeapons[index] : saved.weapons[index]}
              validStats={validStats} startExpanded={weaponRows[index]?.startExpanded ?? false}
              onChange={(updatedWeapon) => updateProfile({
                weapons: profile.weapons.map((item, position) => position === index ? updatedWeapon : item),
              })}
              onRemove={() => {
                setWeaponRows((current) => current.filter((_, position) => position !== index));
                updateProfile({ weapons: profile.weapons.filter((_, position) => position !== index) });
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
