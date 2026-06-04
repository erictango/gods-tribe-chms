import { initials } from '@/lib/utils';

export default function Avatar({ name, size = 'md' }: { name?: string | null; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
    xl: 'h-20 w-20 text-2xl font-display',
  };
  return (
    <div className={`rounded-full bg-gradient-to-br from-navy-600 to-navy-800 text-sand-200 grid place-items-center font-semibold shrink-0 ${sizes[size]}`}>
      {initials(name)}
    </div>
  );
}
