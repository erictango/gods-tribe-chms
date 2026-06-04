import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, HandHelping, MapPin, Calendar, Phone } from 'lucide-react';
import { prisma } from '@/lib/db';
import Avatar from '@/components/Avatar';
import { formatPhone } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function LifeGroupDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const group = await prisma.lifeGroup.findUnique({
    where: { id },
    include: { members: { orderBy: { fullName: 'asc' } } },
  });
  if (!group) notFound();

  return (
    <div className="space-y-6">
      <Link href="/life-groups" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> All groups</Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="h1 !text-3xl flex items-center gap-2"><HandHelping size={24} className="text-brick-500"/> {group.name}</h1>
          <span className="chip-gold">{group.members.length} members</span>
        </div>
        <div className="mt-3 text-sm text-navy-500 flex flex-wrap gap-x-5 gap-y-1">
          {group.location && <span className="inline-flex items-center gap-1"><MapPin size={14}/>{group.location}</span>}
          {group.meetingDay && <span className="inline-flex items-center gap-1"><Calendar size={14}/>{group.meetingDay}</span>}
          {group.leaderName && <span>Led by <strong>{group.leaderName}</strong></span>}
        </div>
        {group.description && <p className="mt-3 text-navy-700">{group.description}</p>}
      </div>

      <div className="card p-5">
        <h3 className="h3 mb-4">Members ({group.members.length})</h3>
        {group.members.length === 0 ? (
          <p className="muted">No members assigned yet.</p>
        ) : (
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {group.members.map(m => (
              <li key={m.id}>
                <Link href={`/members/${m.id}`} className="card p-3 flex items-center gap-3 hover:shadow-lift">
                  <Avatar name={m.fullName} size="sm" />
                  <div className="min-w-0">
                    <div className="font-medium text-navy-900 truncate">{m.fullName}</div>
                    {m.phone && <div className="text-xs text-navy-500 truncate flex items-center gap-1"><Phone size={12}/>{formatPhone(m.phone)}</div>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
