import { ReactNode } from 'react';

export default function PageHeader({
  title, subtitle, actions, icon,
}: { title: string; subtitle?: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6 md:mb-8">
      <div className="flex items-start gap-4">
        {icon && (
          <div className="h-12 w-12 rounded-2xl bg-sand-100 text-sand-700 grid place-items-center">
            {icon}
          </div>
        )}
        <div>
          <h1 className="h1">{title}</h1>
          {subtitle && <p className="muted mt-1">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
