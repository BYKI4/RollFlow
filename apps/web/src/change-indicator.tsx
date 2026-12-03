import type { ReactNode } from 'react';

const descriptionId = 'unsaved-field-description';

export function changeDescription(changed: boolean, description?: string): string | undefined {
  if (!changed) return description;
  return description ? `${description} ${descriptionId}` : descriptionId;
}

export function ChangeLabel({ children, changed = false, id }: {
  children: ReactNode;
  changed?: boolean;
  id?: string | undefined;
}) {
  return (
    <span className="change-label" id={id}>
      {children}<span className="change-dot" data-visible={changed || undefined} aria-hidden="true" />
    </span>
  );
}

export function ChangeLegend() {
  return <span className="change-legend" id={descriptionId}><ChangeLabel changed>Unsaved change</ChangeLabel></span>;
}
