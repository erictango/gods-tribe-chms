'use client';

import { useMemo, useState, useTransition } from 'react';
import { Check, Search, Plus, UserPlus } from 'lucide-react';
import { togglePresent, addWalkInVisitor } from '@/lib/actions/attendance';
import Avatar from './Avatar';

type Person = { id: number; fullName: string; lifeGroupName: string | null; phone: string | null };

export default function CheckInList({
  eventId,
  members,
  presentIds: initialPresent,
  walkIns: initialWalkIns,
}: {
  eventId: number;
  members: Person[];
  presentIds: number[];
  walkIns: { id: number; visitorName: string }[];
}) {
  const [q, setQ] = useState('');
  const [presentIds, setPresentIds] = useState<Set<number>>(new Set(initialPresent));
  const [walkInName, setWalkInName] = useState('');
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return members;
    return members.filter(m =>
      m.fullName.toLowerCase().includes(term) ||
      (m.phone ?? '').includes(term) ||
      (m.lifeGroupName ?? '').toLowerCase().includes(term)
    );
  }, [q, members]);

  const toggle = (id: number) => {
    const next = new Set(presentIds);
    const willBePresent = !next.has(id);
    if (willBePresent) next.add(id); else next.delete(id);
    setPresentIds(next);
    start(() => togglePresent(eventId, id, willBePresent));
  };

  const addWalkIn = () => {
    if (!walkInName.trim()) return;
    start(async () => {
      await addWalkInVisitor(eventId, walkInName);
      setWalkInName('');
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" size={18} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search to check in…"
            className="input !pl-10"
            autoFocus
          />
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-medium">
          <Check size={16}/> {presentIds.size + initialWalkIns.length} present
        </div>
      </div>

      <div className="card divide-y divide-navy-50 max-h-[640px] overflow-y-auto">
        {filtered.map(m => {
          const here = presentIds.has(m.id);
          return (
            <button
              key={m.id}
              onClick={() => toggle(m.id)}
              disabled={pending}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${here ? 'bg-emerald-50/60' : 'hover:bg-navy-50'}`}
            >
              <Avatar name={m.fullName} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-navy-900 truncate">{m.fullName}</div>
                <div className="text-xs text-navy-500 truncate">{m.lifeGroupName || 'No group'}</div>
              </div>
              <span className={`h-9 w-9 rounded-full grid place-items-center border ${
                here ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-navy-200 text-navy-300'
              }`}>
                <Check size={18}/>
              </span>
            </button>
          );
        })}
        {filtered.length === 0 && <div className="p-8 text-center muted">No matches.</div>}
      </div>

      <div className="card p-4">
        <h4 className="font-semibold text-navy-900 mb-2 flex items-center gap-2"><UserPlus size={16}/> Add walk-in visitor</h4>
        <div className="flex gap-2">
          <input
            value={walkInName}
            onChange={e => setWalkInName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addWalkIn()}
            placeholder="Visitor's name"
            className="input flex-1"
          />
          <button onClick={addWalkIn} disabled={pending || !walkInName.trim()} className="btn-sand">
            <Plus size={18}/> Add
          </button>
        </div>
        {initialWalkIns.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {initialWalkIns.map(w => (
              <li key={w.id} className="chip-gold">{w.visitorName}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
