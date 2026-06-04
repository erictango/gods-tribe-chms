import Link from 'next/link';
import { ArrowLeft, Users } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import MemberForm from '@/components/MemberForm';

export const dynamic = 'force-dynamic';

export default async function NewMemberPage() {
  const [groups, overseers] = await Promise.all([
    prisma.lifeGroup.findMany({ orderBy: { name: 'asc' } }),
    prisma.person.findMany({
      where: { spiritualStage: { in: ['Elder', 'MinistryLeader', 'Leader'] } },
      select: { id: true, fullName: true },
      orderBy: { fullName: 'asc' },
    }),
  ]);
  return (
    <div className="space-y-6">
      <Link href="/members" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> Back to members</Link>
      <PageHeader icon={<Users size={22} />} title="Add new member" subtitle="Welcome a new face into the God's Tribe family." />
      <MemberForm groups={groups} overseers={overseers} />
    </div>
  );
}
