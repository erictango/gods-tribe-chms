import { ReactNode } from 'react';

export default function EmptyState({
  title, description, action, icon,
}: { title: string; description?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card p-10 text-center">
      {icon && (
        <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-navy-50 text-navy-400 grid place-items-center">
          {icon}
        </div>
      )}
      <h3 className="h3">{title}</h3>
      {description && <p className="muted mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
