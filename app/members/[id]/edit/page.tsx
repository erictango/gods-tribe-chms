import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Users } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import MemberForm from '@/components/MemberForm';

export const dynamic = 'force-dynamic';

function isoDate(d?: Date | null) {
  return d ? d.toISOString().substring(0, 10) : undefined;
}

export default async function EditMemberPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const [person, groups, overseers] = await Promise.all([
    prisma.person.findUnique({ where: { id } }),
    prisma.lifeGroup.findMany({ orderBy: { name: 'asc' } }),
    prisma.person.findMany({
      where: { spiritualStage: { in: ['Elder', 'MinistryLeader', 'Leader'] } },
      select: { id: true, fullName: true },
      orderBy: { fullName: 'asc' },
    }),
  ]);
  if (!person) notFound();

  return (
    <div className="space-y-6">
      <Link href={`/members/${id}`} className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> Back to profile</Link>
      <PageHeader icon={<Users size={22} />} title={`Edit ${person.fullName}`} />
      <MemberForm
        groups={groups}
        overseers={overseers}
        initial={{
          id: person.id,
          fullName: person.fullName,
          gender: person.gender ?? '',
          dateOfBirth: isoDate(person.dateOfBirth),
          occupation: person.occupation ?? '',
          maritalStatus: person.maritalStatus ?? '',
          phone: person.phone ?? '',
          altPhone: person.altPhone ?? '',
          email: person.email ?? '',
          residentialArea: person.residentialArea ?? '',
          address: person.address ?? '',
          status: person.status,
          spiritualStage: person.spiritualStage,
          dateJoined: isoDate(person.dateJoined),
          baptized: person.baptized ? 'yes' : '',
          baptismDate: isoDate(person.baptismDate),
          previousChurch: person.previousChurch ?? '',
          ministry: person.ministry ?? '',
          volunteer: person.volunteer ? 'yes' : '',
          lifeGroupId: person.lifeGroupId ? String(person.lifeGroupId) : '',
          overseerId: person.overseerId ? String(person.overseerId) : '',
          pastoralNotes: person.pastoralNotes ?? '',
        }}
      />
    </div>
  );
}
