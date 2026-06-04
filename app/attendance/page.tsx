import Link from 'next/link';
import { Calendar, Plus, ChevronRight } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import { createAttendanceEvent } from '@/lib/actions/attendance';
import { fmtDate } from '@/lib/utils';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function createAndRedirect(fd: FormData) {
  'use server';
  const id = await createAttendanceEvent(fd);
  redirect(`/attendance/${id}`);
}

export default async function AttendancePage() {
  const [events, lifeGroups] = await Promise.all([
    prisma.attendanceEvent.findMany({
      orderBy: { date: 'desc' },
      take: 25,
      include: { _count: { select: { entries: true } } },
    }),
    prisma.lifeGroup.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Calendar size={22} />}
        title="Attendance"
        subtitle="Quick check-in and historical attendance."
      />

      <div className="card p-5">
        <h3 className="h3 mb-4">Start a new attendance session</h3>
        <form action={createAndRedirect} className="grid md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="label">Type</label>
            <select name="type" className="select" defaultValue="Sunday">
              <option>Sunday</option>
              <option>LifeGroup</option>
              <option>Prayer</option>
              <option>Event</option>
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input name="date" type="date" className="input" defaultValue={new Date().toISOString().substring(0,10)} />
          </div>
          <div>
            <label className="label">Title (optional)</label>
            <input name="title" className="input" placeholder="e.g. First Service" />
          </div>
          <div>
            <label className="label">Life group (if applicable)</label>
            <select name="lifeGroupId" className="select">
              <option value="">—</option>
              {lifeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div className="md:col-span-4">
            <button className="btn-primary btn-lg"><Plus size={18}/> Start session &amp; check people in</button>
          </div>
        </form>
      </div>

      <div className="card overflow-hidden">
        <h3 className="h3 px-5 pt-5">Recent sessions</h3>
        <ul className="divide-y divide-navy-50">
          {events.map(e => (
            <li key={e.id}>
              <Link href={`/attendance/${e.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-navy-50">
                <div>
                  <div className="font-medium text-navy-900">{e.title || e.type} <span className="muted text-sm">· {e.type}</span></div>
                  <div className="text-xs muted">{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="chip-gold">{e._count.entries} present</span>
                  <ChevronRight size={18} className="text-navy-400"/>
                </div>
              </Link>
            </li>
          ))}
          {events.length === 0 && <li className="p-8 text-center muted">No sessions yet.</li>}
        </ul>
      </div>
    </div>
  );
}
