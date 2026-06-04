import Link from 'next/link';
import { UserPlus, Users, Calendar, HandHelping, Heart, BarChart3 } from 'lucide-react';

const actions = [
  { href: '/members/new',     label: 'Add Member',        icon: Users,       accent: 'bg-navy-700 text-white hover:bg-navy-800' },
  { href: '/visitors/new',    label: 'Add Visitor',       icon: UserPlus,    accent: 'bg-sand-300 text-navy-900 hover:bg-sand-400' },
  { href: '/attendance',      label: 'Record Attendance', icon: Calendar,    accent: 'bg-brick-500 text-white hover:bg-brick-600' },
  { href: '/life-groups',     label: 'Life Groups',       icon: HandHelping, accent: 'bg-white text-navy-700 border border-stone-300 hover:bg-stone-100' },
  { href: '/care?tab=prayer', label: 'Prayer Requests',   icon: Heart,       accent: 'bg-white text-navy-700 border border-stone-300 hover:bg-stone-100' },
  { href: '/reports',         label: 'Reports',           icon: BarChart3,   accent: 'bg-white text-navy-700 border border-stone-300 hover:bg-stone-100' },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {actions.map(a => {
        const Icon = a.icon;
        return (
          <Link
            key={a.href}
            href={a.href}
            className={`flex flex-col items-center justify-center text-center gap-2 rounded-2xl px-3 py-5 font-medium transition shadow-card ${a.accent}`}
          >
            <Icon size={26} />
            <span className="text-sm leading-tight">{a.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
