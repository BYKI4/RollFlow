import { useId, useRef, useState } from 'react';
import { equipmentModifierBounds, equipmentModifierTargets, equipmentModifierValueSchema } from '@rollflow/shared';
import type { CustomEquipment, EquipmentModifierTarget } from '@rollflow/shared';
import { ChangeLabel, changeDescription } from './change-indicator';
import { comparableArtifact, hasValueChanged } from './character-session';
import { NumberField, signed } from './fields';

const modifierLabels = {
  armorClass: 'Armor Class',
  weaponAttack: 'Weapon attack',
  weaponDamage: 'Weapon damage',
  spellAttack: 'Spell attack',
  spellSaveDC: 'Spell save DC',
} satisfies Record<EquipmentModifierTarget, string>;

interface EquipmentEditorProps {
  items: CustomEquipment[];
  savedItems: CustomEquipment[];
  previewItems: CustomEquipment[];
  onChange: (items: CustomEquipment[]) => void;
}

export function previewArtifacts(items: CustomEquipment[], previous: CustomEquipment[]): CustomEquipment[] {
  return items.map((item) => {
    const lastValid = previous.find(({ id }) => id === item.id);
    const modifiers: CustomEquipment['modifiers'] = {};
    for (const target of equipmentModifierTargets) {
      const value = item.modifiers[target];
      if (value === undefined) continue;
      const parsed = equipmentModifierValueSchema.safeParse(value);
      const preview = parsed.success ? parsed.data : lastValid?.modifiers[target];
      if (preview !== undefined) modifiers[target] = preview;
    }
    return { ...item, name: item.name.trim() || lastValid?.name || 'New artifact', modifiers };
  });
}

export function EquipmentEditor({ items, savedItems, previewItems, onChange }: EquipmentEditorProps) {
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  const [newItemId, setNewItemId] = useState<string>();
  const headingId = useId();
  const changed = hasValueChanged(savedItems.map(comparableArtifact), items.map(comparableArtifact));

  function addItem() {
    let id: string;
    do {
      id = `equipment-${nextId.current++}`;
    } while (items.some((item) => item.id === id));

    setNewItemId(id);
    onChange([...items, { id, name: 'New artifact', equipped: true, modifiers: {} }]);
  }

  return (
    <section className="panel" aria-labelledby={headingId} aria-describedby={changeDescription(changed)}>
      <div className="section-heading">
        <h2 id={headingId}><ChangeLabel changed={changed}>Artifacts</ChangeLabel></h2>
        <button type="button" className="secondary" ref={addButton} onClick={addItem}>Add artifact</button>
      </div>
      {items.length > 0 && (
        <div className="weapon-list">
          {items.map((item) => (
            <EquipmentCard
              key={item.id}
              item={item}
              saved={savedItems.find(({ id }) => id === item.id)}
              preview={previewItems.find(({ id }) => id === item.id) ?? item}
              startExpanded={item.id === newItemId}
              onChange={(updated) => onChange(items.map((existing) => existing.id === updated.id ? updated : existing))}
              onRemove={() => {
                onChange(items.filter((existing) => existing.id !== item.id));
                addButton.current?.focus();
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface EquipmentCardProps {
  item: CustomEquipment;
  saved?: CustomEquipment | undefined;
  preview: CustomEquipment;
  startExpanded: boolean;
  onChange: (item: CustomEquipment) => void;
  onRemove: () => void;
}

function EquipmentCard({ item, saved, preview, startExpanded, onChange, onRemove }: EquipmentCardProps) {
  const [expanded, setExpanded] = useState(startExpanded);
  const headingId = useId();
  const detailsId = useId();
  const nameErrorId = useId();
  const hasName = item.name.trim() !== '';
  const changed = saved === undefined || hasValueChanged(comparableArtifact(saved), comparableArtifact(item));
  const nameChanged = saved !== undefined && hasValueChanged(saved.name, item.name);
  const equippedChanged = saved !== undefined && hasValueChanged(saved.equipped, item.equipped);
  const configuredTargets = equipmentModifierTargets.filter((target) => preview.modifiers[target] !== undefined);

  return (
    <section className="weapon" aria-labelledby={headingId} aria-describedby={changeDescription(changed)}>
      <div className="weapon-heading">
        <h3 id={headingId}><ChangeLabel changed={changed}>{preview.name}</ChangeLabel></h3>
        <button type="button" className="secondary" aria-expanded={expanded} aria-controls={detailsId}
          aria-describedby={changeDescription(changed, headingId)} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide settings' : 'Edit artifact'}
        </button>
      </div>
      {!item.equipped && <p className="hint">Unequipped</p>}
      {configuredTargets.length > 0 && (
        <ul className="hint equipment-summary">
          {configuredTargets.map((target) => (
            <li key={target}>{modifierLabels[target]} {signed(preview.modifiers[target] ?? 0)}</li>
          ))}
        </ul>
      )}
      <div className="weapon-configuration" id={detailsId} hidden={!expanded}>
        <label className="field" data-changed={nameChanged || undefined}>
          <ChangeLabel changed={nameChanged}>Artifact name</ChangeLabel>
          <input value={item.name} autoFocus={startExpanded} required aria-invalid={!hasName}
            aria-describedby={changeDescription(nameChanged, hasName ? undefined : nameErrorId)}
            onChange={(event) => onChange({ ...item, name: event.currentTarget.value })} />
          {!hasName && <span className="error" id={nameErrorId} role="status">Enter an artifact name.</span>}
        </label>
        <label className="check" data-changed={equippedChanged || undefined}>
          <input type="checkbox" checked={item.equipped}
            aria-describedby={changeDescription(equippedChanged)}
            onChange={(event) => onChange({ ...item, equipped: event.currentTarget.checked })} />
          <ChangeLabel changed={equippedChanged}>Equipped</ChangeLabel>
        </label>
        <p className="hint">Weapon adjustments affect all weapons and apply damage to the primary component. Enter each bonus once. Use weapon settings for bonuses specific to one weapon.</p>
        <div className="character-fields">
          {equipmentModifierTargets.map((target) => (
            <ModifierField
              key={target}
              label={modifierLabels[target]}
              value={item.modifiers[target] ?? 0}
              changed={saved !== undefined && hasValueChanged(saved.modifiers[target] ?? 0, item.modifiers[target] ?? 0)}
              onChange={(value) => onChange({ ...item, modifiers: { ...item.modifiers, [target]: value } })}
            />
          ))}
        </div>
        <div className="equipment-actions">
          <button type="button" className="quiet danger" onClick={onRemove}>Remove artifact</button>
        </div>
      </div>
    </section>
  );
}

function ModifierField({ label, value, changed, onChange }: {
  label: string;
  value: number;
  changed: boolean;
  onChange: (value: number) => void;
}) {
  const { min, max } = equipmentModifierBounds;
  const valid = equipmentModifierValueSchema.safeParse(value).success;

  return <NumberField label={label} value={value} min={min} max={max} changed={changed} onChange={onChange}
    error={valid ? undefined : 'Enter a whole number in range. The last valid value still applies.'} />;
}
