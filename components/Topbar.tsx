'use client';

import { Menu, Bell } from 'lucide-react';
import GlobalSearch from './GlobalSearch';

export default function Topbar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-stone-200 bg-white/85 backdrop-blur px-4 md:px-8">
      <button onClick={onMenu} className="md:hidden btn-ghost !p-2" aria-label="Open menu">
        <Menu size={22} />
      </button>
      <div className="flex-1 max-w-xl">
        <GlobalSearch />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <button className="btn-ghost !p-2" aria-label="Notifications">
          <Bell size={20} />
        </button>
        <div className="flex items-center gap-3 pl-3 border-l border-stone-200">
          <div className="hidden sm:block text-right leading-tight">
            <div className="text-sm font-semibold text-navy-700">Admin</div>
            <div className="text-xs text-ink-500">SuperAdmin</div>
          </div>
          <div className="h-9 w-9 rounded-full bg-navy-700 text-sand-300 grid place-items-center font-semibold">A</div>
        </div>
      </div>
    </header>
  );
}
