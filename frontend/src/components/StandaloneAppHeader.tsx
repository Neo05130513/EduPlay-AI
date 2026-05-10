import type { StandaloneAppKind } from '../config/appMeta';
import { standaloneAppMeta } from '../config/appMeta';

interface StandaloneAppHeaderProps {
  kind: StandaloneAppKind;
}

export function StandaloneAppHeader({ kind }: StandaloneAppHeaderProps) {
  const meta = standaloneAppMeta[kind];

  return (
    <section className="panel-card standalone-app-header">
      <div className="panel-head compact">
        <div>
          <span className="eyebrow">{meta.badge}</span>
          <h2>{meta.title}</h2>
        </div>
        <span>{meta.subtitle}</span>
      </div>
    </section>
  );
}
