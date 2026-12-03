import { useRef, useState } from 'react';
import { spellSlotLevels, spellSlotLevelSchema, spellSlotMaximumSchema } from '@rollflow/shared';
import type { SpellSlot } from '@rollflow/shared';
import { ChangeLabel, changeDescription } from './change-indicator';
import { hasSpellSlotsChanged, hasValueChanged } from './character-session';
import { NumberField } from './fields';
import { useSavedRows } from './saved-rows';

interface SpellSlotsEditorProps {
  slots: SpellSlot[];
  saved: SpellSlot[] | undefined;
  onChange: (slots: SpellSlot[]) => void;
}

export function SpellSlotsEditor({ slots, saved, onChange }: SpellSlotsEditorProps) {
  const nextKey = useRef(slots.length);
  const [keys, setKeys] = useState(() => slots.map((_, index) => index));
  const savedRows = useSavedRows(slots, keys, saved);
  const availableLevels = spellSlotLevels.filter((level) => !slots.some((slot) => slot.level === level));
  const nextLevel = availableLevels[0];
  const rows = slots.map((slot, index) => ({ slot, index })).sort((a, b) => a.slot.level - b.slot.level);
  const changed = hasSpellSlotsChanged(saved, slots);

  function updateSlot(index: number, changes: Partial<SpellSlot>) {
    onChange(slots.map((slot, position) => position === index ? { ...slot, ...changes } : slot));
  }

  return (
    <section className="spell-slots" aria-labelledby="spell-slots-heading" aria-describedby={changeDescription(changed)}>
      <div className="section-heading">
        <h3 id="spell-slots-heading"><ChangeLabel changed={changed}>Spell slots</ChangeLabel></h3>
        <button type="button" className="secondary" disabled={nextLevel === undefined} onClick={() => {
          if (nextLevel === undefined) return;
          const key = nextKey.current++;
          setKeys((current) => [...current, key]);
          onChange([...slots, { level: nextLevel, maximum: 0 }]);
        }}>Add spell slots</button>
      </div>
      {rows.length === 0 && <p className="hint">No spell slots configured.</p>}
      {rows.map(({ slot, index }) => {
        const previous = savedRows[index];
        const levelChanged = changed && previous !== undefined && hasValueChanged(previous.level, slot.level);
        const maximumChanged = changed && previous !== undefined && hasValueChanged(previous.maximum, slot.maximum);
        return (
          <div className="spell-slot-row" key={keys[index]} role="group" aria-label={`Level ${slot.level} spell slots`}>
            <label className="field" data-changed={levelChanged || undefined}>
              <ChangeLabel changed={levelChanged}>Slot level</ChangeLabel>
              <select value={slot.level} aria-describedby={changeDescription(levelChanged)} onChange={(event) => {
                const level = spellSlotLevelSchema.safeParse(Number(event.currentTarget.value));
                if (level.success && availableLevels.includes(level.data)) updateSlot(index, { level: level.data });
              }}>
                {spellSlotLevels.filter((level) => level === slot.level || availableLevels.includes(level)).map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </label>
            <NumberField label="Maximum slots" value={slot.maximum} min={0} changed={maximumChanged}
              max={Number.MAX_SAFE_INTEGER}
              error={spellSlotMaximumSchema.safeParse(slot.maximum).success ? undefined : 'Enter a non-negative whole number.'}
              onChange={(maximum) => updateSlot(index, { maximum })} />
            <button className="quiet danger" type="button" aria-label={`Remove level ${slot.level} spell slots`}
              onClick={() => {
                setKeys((current) => current.filter((_, position) => position !== index));
                onChange(slots.filter((_, position) => position !== index));
              }}>Remove</button>
          </div>
        );
      })}
    </section>
  );
}
