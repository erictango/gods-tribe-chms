'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { initials } from '@/lib/utils';

type Result = {
  kind: 'person' | 'visitor' | 'group' | 'event';
  id: number;
  title: string;
  subtitle?: string;
  href: string;
};

export default function GlobalSearch() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (!cancelled) setResults(data.results || []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);
    return () => { cancelled = true; clearTimeout(t); };
  }, [q]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" size={18} />
        <input
          ref={inputRef}
          value={q}
          onFocus={() => setOpen(true)}
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          placeholder="Search members, visitors, groups…"
          className="input !pl-10 !pr-10 !py-2.5"
        />
        {q && (
          <button onClick={() => { setQ(''); inputRef.current?.focus(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700">
            <X size={16} />
          </button>
        )}
        <kbd className="hidden md:block absolute right-10 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-navy-400 bg-navy-50 border border-navy-100 px-1.5 py-0.5 rounded">⌘K</kbd>
      </div>

      {open && q && (
        <div className="absolute z-50 mt-2 w-full card overflow-hidden">
          {loading && <div className="p-4 text-sm text-navy-500">Searching…</div>}
          {!loading && results.length === 0 && (
            <div className="p-4 text-sm text-navy-500">No matches for &ldquo;{q}&rdquo;</div>
          )}
          {results.length > 0 && (
            <ul className="max-h-96 overflow-y-auto divide-y divide-navy-50">
              {results.map(r => (
                <li key={`${r.kind}-${r.id}`}>
                  <Link href={r.href} onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-navy-50">
                    <div className="h-9 w-9 rounded-full bg-navy-100 text-navy-700 grid place-items-center text-xs font-semibold">
                      {initials(r.title)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-navy-900 truncate">{r.title}</div>
                      {r.subtitle && <div className="text-xs text-navy-500 truncate">{r.subtitle}</div>}
                    </div>
                    <span className="chip-gray uppercase text-[10px]">{r.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
    </div>
  );
}
