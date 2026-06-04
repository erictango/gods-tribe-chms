import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import CheckInList from '@/components/CheckInList';
import { fmtDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AttendanceEventPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const [event, members, entries] = await Promise.all([
    prisma.attendanceEvent.findUnique({ where: { id } }),
    prisma.person.findMany({
      where: { archived: false, status: { in: ['Member', 'Visitor'] } },
      include: { lifeGroup: true },
      orderBy: { fullName: 'asc' },
    }),
    prisma.attendanceEntry.findMany({ where: { eventId: id } }),
  ]);
  if (!event) notFound();

  const presentIds = entries.map(e => e.personId).filter((x): x is number => !!x);
  const walkIns = entries
    .filter(e => !e.personId && e.visitorName)
    .map(e => ({ id: e.id, visitorName: e.visitorName! }));

  return (
    <div className="space-y-6">
      <Link href="/attendance" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800">
        <ArrowLeft size={16}/> All sessions
      </Link>
      <PageHeader
        icon={<Calendar size={22} />}
        title={event.title || `${event.type} Service`}
        subtitle={fmtDate(event.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />
      <CheckInList
        eventId={event.id}
        members={members.map(m => ({
          id: m.id,
          fullName: m.fullName,
          lifeGroupName: m.lifeGroup?.name ?? null,
          phone: m.phone,
        }))}
        presentIds={presentIds}
        walkIns={walkIns}
      />
    </div>
  );
}
