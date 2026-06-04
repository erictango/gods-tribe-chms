import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Sparkles, MapPin, Calendar, User } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import { updateEventOutcome } from '@/lib/actions/events';
import { fmtDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function EventDetail({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();
  const e = await prisma.churchEvent.findUnique({ where: { id } });
  if (!e) notFound();

  const update = async (fd: FormData) => {
    'use server';
    await updateEventOutcome(id, fd);
  };

  return (
    <div className="space-y-6">
      <Link href="/events" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> All events</Link>
      <PageHeader
        icon={<Sparkles size={22}/>}
        title={e.name}
        subtitle={
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1"><Calendar size={14}/>{fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            {e.location && <span className="inline-flex items-center gap-1"><MapPin size={14}/>{e.location}</span>}
            {e.organizer && <span className="inline-flex items-center gap-1"><User size={14}/>{e.organizer}</span>}
          </span>
        }
      />

      <div className="card p-5">
        <h3 className="h3 mb-4">Outcomes &amp; effectiveness</h3>
        <form action={update} className="grid md:grid-cols-4 gap-3">
          <div><label className="label">Attendance</label><input name="attendance" type="number" defaultValue={e.attendance ?? ''} className="input" /></div>
          <div><label className="label">Visitors generated</label><input name="visitorsGenerated" type="number" defaultValue={e.visitorsGenerated ?? ''} className="input" /></div>
          <div><label className="label">New members</label><input name="newMembersGenerated" type="number" defaultValue={e.newMembersGenerated ?? ''} className="input" /></div>
          <div><label className="label">Actual spent (TZS)</label><input name="actualSpent" type="number" defaultValue={e.actualSpent ?? ''} className="input" /></div>
          <div className="md:col-span-4"><label className="label">Notes</label><textarea name="notes" rows={3} defaultValue={e.notes ?? ''} className="textarea" /></div>
          <div className="md:col-span-4"><button className="btn-primary">Save outcome</button></div>
        </form>
      </div>
    </div>
  );
}
