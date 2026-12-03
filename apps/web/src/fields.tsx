import { useId } from 'react';
import { ChangeLabel, changeDescription } from './change-indicator';

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  error?: string | undefined;
  changed?: boolean;
}

export function NumberField({ label, value, onChange, min, max, error, changed = false }: NumberFieldProps) {
  const errorId = useId();
  const invalid = !Number.isSafeInteger(value)
    || (min !== undefined && value < min)
    || (max !== undefined && value > max);

  return (
    <label className="field" data-changed={changed || undefined}>
      <ChangeLabel changed={changed} id={error ? `${errorId}-label` : undefined}>{label}</ChangeLabel>
      <input
        type="number"
        step={1}
        min={min}
        max={max}
        required
        aria-invalid={invalid}
        aria-labelledby={error ? `${errorId}-label` : undefined}
        aria-describedby={changeDescription(changed, error ? errorId : undefined)}
        value={Number.isFinite(value) ? value : ''}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
      {error && <span className="error" id={errorId} role="status">{error}</span>}
    </label>
  );
}

export const signed = (value: number) => value >= 0 ? `+${value}` : String(value);
