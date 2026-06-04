'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, Users, UserPlus, Calendar, Heart, HandHelping, MessageSquare,
  BarChart3, Sparkles, Upload, Settings, BookHeart, ChevronRight,
} from 'lucide-react';
import { Brand } from './Brand';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/',              label: 'Dashboard',     icon: Home },
  { href: '/members',       label: 'Members',       icon: Users },
  { href: '/visitors',      label: 'Visitors',      icon: UserPlus },
  { href: '/attendance',    label: 'Attendance',    icon: Calendar },
  { href: '/life-groups',   label: 'Life Groups',   icon: HandHelping },
  { href: '/care',          label: 'Pastoral Care', icon: Heart },
  { href: '/events',        label: 'Events',        icon: Sparkles },
  { href: '/communication', label: 'Communication', icon: MessageSquare },
  { href: '/reports',       label: 'Reports',       icon: BarChart3 },
  { href: '/import',        label: 'Import Data',   icon: Upload },
];

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-72 flex-col bg-navy-700 text-white">
      <div className="px-5 pt-6 pb-5 border-b border-navy-800/60">
        <Link href="/" onClick={onClose}><Brand tone="light" /></Link>
        <p className="mt-4 brand-lockup !tracking-[0.18em] text-[10px] text-sand-300 leading-relaxed">
          We are God&apos;s Tribe
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {nav.map(item => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn('navlink', active && 'navlink-active')}
            >
              <Icon className="h-4.5 w-4.5" size={18} />
              <span>{item.label}</span>
              {active && <ChevronRight size={16} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-navy-800/60">
        <div className="rounded-2xl bg-navy-800/50 border border-navy-800 p-3.5">
          <div className="flex items-center gap-2 text-sand-300 text-xs font-medium">
            <BookHeart size={14} /> Verse of the day
          </div>
          <p className="mt-2 text-sm text-stone-100 leading-snug">
            &ldquo;And let us consider how we may spur one another on toward love and good deeds.&rdquo;
          </p>
          <p className="mt-1 text-xs text-sand-300">Hebrews 10:24</p>
        </div>
      </div>
    </aside>
  );
}
