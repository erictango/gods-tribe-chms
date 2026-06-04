import Link from 'next/link';
import { Heart, Plus, BookHeart, HandHelping, HeartPulse, Users } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import { addCareNote, addPrayerRequest, updatePrayerStatus } from '@/lib/actions/care';
import { fmtDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type SP = { tab?: string; personId?: string };

export default async function CarePage({ searchParams }: { searchParams: SP }) {
  const tab = searchParams.tab || 'prayer';

  const [prayers, careNotes, people] = await Promise.all([
    prisma.prayerRequest.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: { person: true },
      take: 100,
    }),
    prisma.careNote.findMany({
      orderBy: { occurredOn: 'desc' },
      include: { person: true },
      take: 100,
    }),
    prisma.person.findMany({
      where: { archived: false },
      select: { id: true, fullName: true },
      orderBy: { fullName: 'asc' },
    }),
  ]);

  const openPrayer = prayers.filter(p => p.status !== 'Answered' && p.status !== 'Closed').length;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Heart size={22} />}
        title="Pastoral Care"
        subtitle="Praying for our people, walking with them through every season."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat icon={<BookHeart size={18}/>} label="Open prayer requests" value={openPrayer} />
        <Stat icon={<HeartPulse size={18}/>} label="Care notes (90 days)" value={careNotes.length} />
        <Stat icon={<HandHelping size={18}/>} label="Total prayer requests" value={prayers.length} />
        <Stat icon={<Users size={18}/>} label="People under care" value={new Set(careNotes.map(c => c.personId)).size} />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-navy-100">
        <TabLink href="/care?tab=prayer" active={tab === 'prayer'} icon={<Heart size={16}/>}>Prayer Requests</TabLink>
        <TabLink href="/care?tab=notes" active={tab === 'notes'} icon={<BookHeart size={16}/>}>Care Notes</TabLink>
      </div>

      {tab === 'prayer' ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {prayers.length === 0 && <p className="muted">No prayer requests yet.</p>}
            {prayers.map(p => {
              const setStatus = async (fd: FormData) => {
                'use server';
                await updatePrayerStatus(p.id, String(fd.get('status')));
              };
              return (
                <div key={p.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-navy-900 flex items-center gap-2"><Heart size={14} className="text-brick-500"/> {p.title}</h3>
                      <p className="text-xs muted mt-0.5">
                        {p.person ? <Link href={`/members/${p.person.id}`} className="hover:underline">{p.person.fullName}</Link> : (p.requester ?? 'Anonymous')}
                        {' · '}{fmtDate(p.createdAt)}{p.category ? ' · ' + p.category : ''}
                      </p>
                    </div>
                    <span className={
                      p.status === 'Answered' ? 'chip-green' :
                      p.status === 'Closed' ? 'chip-gray' :
                      p.status === 'Ongoing' ? 'chip-navy' : 'chip-gold'
                    }>{p.status}</span>
                  </div>
                  {p.body && <p className="text-sm text-navy-700 mt-2">{p.body}</p>}
                  <form action={setStatus} className="mt-3 flex items-center gap-2">
                    <select name="status" defaultValue={p.status} className="select !py-1.5 !text-sm flex-1 max-w-xs">
                      <option>Open</option><option>Ongoing</option><option>Answered</option><option>Closed</option>
                    </select>
                    <button className="btn-outline !py-1.5 text-sm">Update</button>
                  </form>
                </div>
              );
            })}
          </div>

          <aside className="card p-5 h-fit">
            <h3 className="h3 mb-3 flex items-center gap-2"><Plus size={18}/> Record a prayer request</h3>
            <form action={addPrayerRequest} className="space-y-3">
              <div>
                <label className="label">Person</label>
                <select name="personId" className="select" defaultValue={searchParams.personId ?? ''}>
                  <option value="">— Visitor / external —</option>
                  {people.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
              </div>
              <div><label className="label">Requester name (if not a member)</label><input name="requester" className="input" /></div>
              <div><label className="label">Title</label><input name="title" required className="input" placeholder="e.g. Healing for my mother" /></div>
              <div>
                <label className="label">Category</label>
                <select name="category" className="select">
                  <option>Healing</option><option>Family</option><option>Provision</option>
                  <option>Salvation</option><option>Guidance</option><option>Praise</option>
                </select>
              </div>
              <div><label className="label">Details</label><textarea name="body" rows={3} className="textarea" /></div>
              <button className="btn-sand w-full">Save</button>
            </form>
          </aside>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {careNotes.length === 0 && <p className="muted">No care notes recorded yet.</p>}
            {careNotes.map(c => (
              <div key={c.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-navy-900">{c.title}</h3>
                    <p className="text-xs muted mt-0.5">
                      <Link href={`/members/${c.person.id}`} className="hover:underline">{c.person.fullName}</Link>
                      {' · '}{fmtDate(c.occurredOn)}{c.recordedBy ? ` · ${c.recordedBy}` : ''}
                    </p>
                  </div>
                  <span className="chip-navy">{c.kind}</span>
                </div>
                {c.body && <p className="text-sm text-navy-700 mt-2 whitespace-pre-line">{c.body}</p>}
              </div>
            ))}
          </div>

          <aside className="card p-5 h-fit">
            <h3 className="h3 mb-3 flex items-center gap-2"><Plus size={18}/> Record care note</h3>
            <form action={addCareNote} className="space-y-3">
              <div>
                <label className="label">Person</label>
                <select name="personId" required className="select" defaultValue={searchParams.personId ?? ''}>
                  <option value="">—</option>
                  {people.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Type</label>
                <select name="kind" className="select">
                  <option value="HospitalVisit">Hospital visit</option>
                  <option value="Bereavement">Bereavement</option>
                  <option value="Counseling">Counseling</option>
                  <option value="FamilySupport">Family support</option>
                  <option value="GeneralCare">General care</option>
                </select>
              </div>
              <div><label className="label">Title</label><input name="title" required className="input" /></div>
              <div><label className="label">When</label><input name="occurredOn" type="date" className="input" defaultValue={new Date().toISOString().substring(0,10)} /></div>
              <div><label className="label">Notes</label><textarea name="body" rows={3} className="textarea" /></div>
              <div><label className="label">Recorded by</label><input name="recordedBy" className="input" /></div>
              <button className="btn-sand w-full">Save note</button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-navy-500">{icon}{label}</div>
      <div className="mt-1 text-3xl font-display text-navy-900">{value}</div>
    </div>
  );
}

function TabLink({ href, active, children, icon }: { href: string; active: boolean; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Link href={href} className={`px-4 py-2.5 -mb-px border-b-2 font-medium text-sm flex items-center gap-2 ${
      active ? 'border-sand-300 text-navy-900' : 'border-transparent text-navy-500 hover:text-navy-900'
    }`}>{icon}{children}</Link>
  );
}
