import { useId, useRef, useState } from 'react';
import { equipmentModifierBounds, equipmentModifierTargets } from '@rollflow/shared';
import type { CustomEquipment, EquipmentModifierTarget } from '@rollflow/shared';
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
  onChange: (items: CustomEquipment[]) => void;
}

export function EquipmentEditor({ items, onChange }: EquipmentEditorProps) {
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  const [newItemId, setNewItemId] = useState<string>();
  const headingId = useId();

  function addItem() {
    let id: string;
    do {
      id = `equipment-${nextId.current++}`;
    } while (items.some((item) => item.id === id));

    setNewItemId(id);
    onChange([...items, { id, name: 'New equipment', equipped: true, modifiers: {} }]);
  }

  return (
    <section className="panel" aria-labelledby={headingId}>
      <div className="section-heading">
        <h2 id={headingId}>Custom equipment</h2>
        <button type="button" className="secondary" ref={addButton} onClick={addItem}>Add equipment</button>
      </div>
      {items.length > 0 && (
        <div className="weapon-list">
          {items.map((item) => (
            <EquipmentCard
              key={item.id}
              item={item}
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
  startExpanded: boolean;
  onChange: (item: CustomEquipment) => void;
  onRemove: () => void;
}

function EquipmentCard({ item, startExpanded, onChange, onRemove }: EquipmentCardProps) {
  const [expanded, setExpanded] = useState(startExpanded);
  const [name, setName] = useState(item.name);
  const headingId = useId();
  const detailsId = useId();
  const nameErrorId = useId();
  const hasName = name.trim() !== '';
  const configuredTargets = equipmentModifierTargets.filter((target) => item.modifiers[target] !== undefined);

  return (
    <section className="weapon" aria-labelledby={headingId}>
      <div className="weapon-heading">
        <h3 id={headingId}>{item.name}</h3>
        <button type="button" className="secondary" aria-expanded={expanded} aria-controls={detailsId}
          aria-describedby={headingId} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Hide settings' : 'Edit equipment'}
        </button>
      </div>
      {!item.equipped && <p className="hint">Unequipped</p>}
      {configuredTargets.length > 0 && (
        <ul className="hint equipment-summary">
          {configuredTargets.map((target) => (
            <li key={target}>{modifierLabels[target]} {signed(item.modifiers[target] ?? 0)}</li>
          ))}
        </ul>
      )}
      <div className="weapon-configuration" id={detailsId} hidden={!expanded}>
        <label className="field">
          <span>Equipment name</span>
          <input value={name} autoFocus={startExpanded} required aria-invalid={!hasName}
            aria-describedby={hasName ? undefined : nameErrorId}
            onChange={(event) => {
              const draft = event.currentTarget.value;
              setName(draft);
              if (draft.trim()) onChange({ ...item, name: draft.trim() });
            }} />
          {!hasName && <span className="error" id={nameErrorId} role="status">Enter an equipment name.</span>}
        </label>
        <label className="check">
          <input type="checkbox" checked={item.equipped}
            onChange={(event) => onChange({ ...item, equipped: event.currentTarget.checked })} />
          Equipped
        </label>
        <p className="hint">Weapon adjustments affect all weapons and apply damage to the primary component. Enter each bonus once. Use weapon settings for bonuses specific to one weapon.</p>
        <div className="character-fields">
          {equipmentModifierTargets.map((target) => (
            <ModifierField
              key={target}
              label={modifierLabels[target]}
              value={item.modifiers[target] ?? 0}
              onChange={(value) => onChange({ ...item, modifiers: { ...item.modifiers, [target]: value } })}
            />
          ))}
        </div>
        <div className="equipment-actions">
          <button type="button" className="quiet danger" onClick={onRemove}>Remove equipment</button>
        </div>
      </div>
    </section>
  );
}

function ModifierField({ label, value, onChange }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const [invalidDraft, setInvalidDraft] = useState<number | null>(null);
  const { min, max } = equipmentModifierBounds;

  return <NumberField label={label} value={invalidDraft ?? value} min={min} max={max}
    error={invalidDraft === null ? undefined : 'Enter a whole number in range. The last valid value still applies.'}
    onChange={(draft) => {
      if (Number.isInteger(draft) && draft >= min && draft <= max) {
        setInvalidDraft(null);
        onChange(draft);
      } else {
        setInvalidDraft(draft);
      }
    }} />;
}
