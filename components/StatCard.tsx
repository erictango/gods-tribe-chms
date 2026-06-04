import { ReactNode } from 'react';

export default function StatCard({
  label, value, sub, icon, accent = 'navy', href,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  accent?: 'navy' | 'gold' | 'sand' | 'brick' | 'green' | 'red' | 'soft';
  href?: string;
}) {
  const accents: Record<string, string> = {
    navy:  'bg-navy-50 text-navy-700',
    gold:  'bg-sand-100 text-sand-700',     // legacy alias = sand
    sand:  'bg-sand-100 text-sand-700',
    brick: 'bg-brick-50 text-brick-600',
    green: 'bg-emerald-50 text-emerald-700',
    red:   'bg-brick-50 text-brick-600',
    soft:  'bg-stone-100 text-ink-600',
  };
  const Wrap = (href ? 'a' : 'div') as any;
  return (
    <Wrap
      href={href}
      className={`card p-5 ${href ? 'hover:shadow-lift transition cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wider text-navy-500 font-medium">{label}</div>
          <div className="mt-2 text-3xl font-display font-semibold text-navy-900">{value}</div>
          {sub && <div className="mt-1 text-sm text-navy-500">{sub}</div>}
        </div>
        {icon && (
          <div className={`h-10 w-10 rounded-xl grid place-items-center ${accents[accent]}`}>
            {icon}
          </div>
        )}
      </div>
    </Wrap>
  );
}
