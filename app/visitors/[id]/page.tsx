import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Phone, Mail, MapPin, Calendar, UserCheck } from 'lucide-react';
import { prisma } from '@/lib/db';
import Avatar from '@/components/Avatar';
import { fmtDate, formatPhone } from '@/lib/utils';
import { StageProgress, FollowUpForm } from '@/components/VisitorActions';
import { convertVisitorToMember } from '@/lib/actions/members';

export const dynamic = 'force-dynamic';

export default async function VisitorDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const person = await prisma.person.findUnique({
    where: { id },
    include: {
      visitorRecord: {
        include: {
          followUps: {
            include: { assignedTo: true },
            orderBy: { createdAt: 'desc' },
          },
        },
      },
    },
  });
  if (!person || !person.visitorRecord) notFound();

  const overseers = await prisma.person.findMany({
    where: { spiritualStage: { in: ['Elder', 'MinistryLeader', 'Leader'] } },
    select: { id: true, fullName: true },
    orderBy: { fullName: 'asc' },
  });

  const v = person.visitorRecord;
  const convertAction = async () => {
    'use server';
    await convertVisitorToMember(person.id);
  };

  return (
    <div className="space-y-6">
      <Link href="/visitors" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> All visitors</Link>

      <div className="card p-6 flex flex-col md:flex-row md:items-center gap-5">
        <Avatar name={person.fullName} size="xl" />
        <div className="flex-1">
          <h1 className="h1 !text-3xl">{person.fullName}</h1>
          <p className="muted mt-1 text-sm flex flex-wrap gap-x-5 gap-y-1">
            {person.phone && <span className="inline-flex items-center gap-1"><Phone size={14}/>{formatPhone(person.phone)}</span>}
            {person.email && <span className="inline-flex items-center gap-1"><Mail size={14}/>{person.email}</span>}
            {person.residentialArea && <span className="inline-flex items-center gap-1"><MapPin size={14}/>{person.residentialArea}</span>}
            <span className="inline-flex items-center gap-1"><Calendar size={14}/>First visit {fmtDate(v.firstVisit)}</span>
            <span className="chip-gold">Source: {v.source}</span>
          </p>
        </div>
        <form action={convertAction}>
          <button className="btn-sand btn-lg" type="submit">
            <UserCheck size={18}/> Convert to member
          </button>
        </form>
      </div>

      <div className="card p-5">
        <h3 className="h3 mb-4">Their journey with us</h3>
        <StageProgress personId={person.id} current={v.stage} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="h3 mb-4">Log follow-up</h3>
          <FollowUpForm personId={person.id} overseers={overseers} />
        </div>

        <div className="card p-5">
          <h3 className="h3 mb-4">Follow-up history</h3>
          {v.followUps.length === 0 ? (
            <p className="muted text-sm">No follow-ups recorded yet.</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {v.followUps.map(fu => (
                <li key={fu.id} className="py-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-navy-900">
                      {fu.attemptType ?? 'Contact'}{fu.outcome ? ` · ${fu.outcome}` : ''}
                    </div>
                    <span className="chip-gray">{fmtDate(fu.createdAt)}</span>
                  </div>
                  {fu.notes && <p className="text-sm text-navy-700 mt-1 whitespace-pre-line">{fu.notes}</p>}
                  {fu.assignedTo && <p className="text-xs muted mt-1">By {fu.assignedTo.fullName}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
