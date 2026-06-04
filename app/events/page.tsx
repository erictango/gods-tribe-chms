import Link from 'next/link';
import { Sparkles, Plus, MapPin } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import { createEvent } from '@/lib/actions/events';
import { fmtDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    prisma.churchEvent.findMany({ where: { date: { gte: now } }, orderBy: { date: 'asc' } }),
    prisma.churchEvent.findMany({ where: { date: { lt: now } }, orderBy: { date: 'desc' }, take: 25 }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Sparkles size={22} />}
        title="Events"
        subtitle="Plan, host, and measure the impact of every gathering."
      />

      <details className="card p-5" open={upcoming.length === 0}>
        <summary className="cursor-pointer font-semibold text-navy-900 flex items-center gap-2"><Plus size={18}/> Plan a new event</summary>
        <form action={createEvent} className="mt-4 grid md:grid-cols-2 gap-3">
          <div><label className="label">Name</label><input name="name" required className="input" /></div>
          <div><label className="label">Date</label><input name="date" type="datetime-local" required className="input" /></div>
          <div>
            <label className="label">Category</label>
            <select name="category" className="select">
              <option>Service</option><option>Outreach</option><option>Conference</option><option>Social</option><option>Training</option>
            </select>
          </div>
          <div><label className="label">Organizer</label><input name="organizer" className="input" /></div>
          <div><label className="label">Location</label><input name="location" className="input" /></div>
          <div><label className="label">Budget (TZS)</label><input name="budget" type="number" className="input" /></div>
          <div className="md:col-span-2"><label className="label">Notes</label><textarea name="notes" rows={2} className="textarea" /></div>
          <div className="md:col-span-2"><button className="btn-primary">Create event</button></div>
        </form>
      </details>

      <Section title="Upcoming" events={upcoming} accent="gold" />
      <Section title="Past events" events={past} accent="navy" />
    </div>
  );
}

function Section({ title, events, accent }: { title: string; events: any[]; accent: 'gold' | 'navy' }) {
  if (events.length === 0) return null;
  return (
    <div>
      <h2 className="h2 mb-3">{title}</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map(e => (
          <Link key={e.id} href={`/events/${e.id}`} className="card p-5 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className={accent === 'gold' ? 'chip-gold' : 'chip-navy'}>{e.category}</span>
              <span className="text-xs muted">{fmtDate(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <h3 className="h3 mt-3">{e.name}</h3>
            {e.location && <div className="mt-1 text-sm text-navy-500 inline-flex items-center gap-1"><MapPin size={14}/>{e.location}</div>}
            {(e.attendance || e.visitorsGenerated) && (
              <div className="mt-3 flex gap-4 text-xs text-navy-600">
                {e.attendance != null && <span><strong>{e.attendance}</strong> attended</span>}
                {e.visitorsGenerated != null && <span><strong>{e.visitorsGenerated}</strong> new visitors</span>}
                {e.newMembersGenerated != null && <span><strong>{e.newMembersGenerated}</strong> new members</span>}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
