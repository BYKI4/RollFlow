import { useId } from 'react';

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  error?: string | undefined;
}

export function NumberField({ label, value, onChange, min, max, error }: NumberFieldProps) {
  const errorId = useId();
  const invalid = !Number.isSafeInteger(value)
    || (min !== undefined && value < min)
    || (max !== undefined && value > max);

  return (
    <label className="field">
      <span id={error ? `${errorId}-label` : undefined}>{label}</span>
      <input
        type="number"
        step={1}
        min={min}
        max={max}
        required
        aria-invalid={invalid}
        aria-labelledby={error ? `${errorId}-label` : undefined}
        aria-describedby={error ? errorId : undefined}
        value={Number.isFinite(value) ? value : ''}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
      />
      {error && <span className="error" id={errorId} role="status">{error}</span>}
    </label>
  );
}

export const signed = (value: number) => value >= 0 ? `+${value}` : String(value);
