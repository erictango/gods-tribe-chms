'use client';

import { useMemo, useState } from 'react';
import { Copy, Download, MessageSquare, Mail, MessageCircle, Check } from 'lucide-react';
import { formatPhone } from '@/lib/utils';

type Person = {
  id: number;
  fullName: string;
  phone: string | null;
  email: string | null;
  status: string;
  volunteer: boolean;
  lifeGroupId: number | null;
  spiritualStage: string;
};

type Group = { id: number; name: string };

const FILTERS = [
  { id: 'all',        label: 'Everyone' },
  { id: 'members',    label: 'Members only' },
  { id: 'visitors',   label: 'Visitors only' },
  { id: 'volunteers', label: 'Volunteers' },
  { id: 'leaders',    label: 'Leaders & Elders' },
  { id: 'youth',      label: 'Youth Life Group' },
];

export default function CommunicationBuilder({ people, groups }: { people: Person[]; groups: Group[] }) {
  const [filter, setFilter] = useState('members');
  const [groupId, setGroupId] = useState<number | 'any'>('any');
  const [channel, setChannel] = useState<'whatsapp' | 'sms' | 'email'>('whatsapp');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    let arr = people;
    if (filter === 'members')    arr = arr.filter(p => p.status === 'Member');
    if (filter === 'visitors')   arr = arr.filter(p => p.status === 'Visitor');
    if (filter === 'volunteers') arr = arr.filter(p => p.volunteer);
    if (filter === 'leaders')    arr = arr.filter(p => ['Leader', 'MinistryLeader', 'Elder'].includes(p.spiritualStage));
    if (filter === 'youth') {
      const yid = groups.find(g => /youth/i.test(g.name))?.id;
      if (yid) arr = arr.filter(p => p.lifeGroupId === yid);
    }
    if (groupId !== 'any') arr = arr.filter(p => p.lifeGroupId === groupId);
    if (channel === 'sms' || channel === 'whatsapp') arr = arr.filter(p => p.phone);
    if (channel === 'email') arr = arr.filter(p => p.email);
    return arr;
  }, [people, filter, groupId, channel, groups]);

  const list = useMemo(() => {
    if (channel === 'email') return filtered.map(p => p.email).join(', ');
    return filtered.map(p => formatPhone(p.phone)).join(', ');
  }, [filtered, channel]);

  const onCopy = () => {
    navigator.clipboard.writeText(list);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const exportType = channel === 'email' ? 'emails' : 'phones';

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-4">
        <div className="card p-4">
          <h3 className="h3 mb-3">1. Channel</h3>
          <div className="grid grid-cols-3 gap-2">
            <ChannelBtn icon={<MessageCircle size={18}/>} label="WhatsApp" active={channel==='whatsapp'} onClick={() => setChannel('whatsapp')} />
            <ChannelBtn icon={<MessageSquare size={18}/>} label="SMS" active={channel==='sms'} onClick={() => setChannel('sms')} />
            <ChannelBtn icon={<Mail size={18}/>} label="Email" active={channel==='email'} onClick={() => setChannel('email')} />
          </div>
        </div>

        <div className="card p-4">
          <h3 className="h3 mb-3">2. Who</h3>
          <div className="grid grid-cols-2 gap-2">
            {FILTERS.map(f => (
              <button key={f.id} onClick={() => setFilter(f.id)}
                className={`px-3 py-2 rounded-xl text-sm border ${
                  filter === f.id ? 'bg-navy-700 text-white border-navy-700' : 'bg-white border-navy-100 hover:border-navy-300'
                }`}>{f.label}</button>
            ))}
          </div>
          <label className="label mt-4">Life group (optional)</label>
          <select value={String(groupId)} onChange={e => setGroupId(e.target.value === 'any' ? 'any' : Number(e.target.value))} className="select">
            <option value="any">Any group</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3">{filtered.length} recipients</h3>
            <div className="flex gap-2">
              <button onClick={onCopy} className="btn-outline">
                {copied ? <><Check size={16}/> Copied</> : <><Copy size={16}/> Copy list</>}
              </button>
              <a href={`/api/export?type=${exportType}&filter=${filter}`} className="btn-primary">
                <Download size={16}/> Download .xlsx
              </a>
            </div>
          </div>

          <div className="card-soft p-4 max-h-96 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="muted text-sm">No recipients match — try a different filter.</p>
            ) : (
              <ul className="grid sm:grid-cols-2 gap-1.5 text-sm">
                {filtered.map(p => (
                  <li key={p.id} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white">
                    <span className="truncate text-navy-800">{p.fullName}</span>
                    <span className="text-xs text-navy-500 truncate ml-2">
                      {channel === 'email' ? p.email : formatPhone(p.phone)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="muted text-xs mt-3">
            Tip: paste the copied list directly into WhatsApp&apos;s broadcast / SMS / email BCC. No data leaves your computer.
          </p>
        </div>
      </div>
    </div>
  );
}

function ChannelBtn({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`flex flex-col items-center justify-center py-3 rounded-xl border transition gap-1 ${
        active ? 'bg-sand-300 border-sand-300 text-navy-900' : 'bg-white border-navy-100 hover:border-navy-300'
      }`}>
      {icon}<span className="text-xs font-medium">{label}</span>
    </button>
  );
}
