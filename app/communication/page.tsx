import { MessageSquare } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import CommunicationBuilder from '@/components/CommunicationBuilder';

export const dynamic = 'force-dynamic';

export default async function CommunicationPage() {
  const [people, groups] = await Promise.all([
    prisma.person.findMany({
      where: { archived: false },
      select: {
        id: true, fullName: true, phone: true, email: true,
        status: true, volunteer: true, lifeGroupId: true, spiritualStage: true,
      },
      orderBy: { fullName: 'asc' },
    }),
    prisma.lifeGroup.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<MessageSquare size={22}/>}
        title="Communication"
        subtitle="Build lists for WhatsApp, SMS, or email — no spam, just care."
      />
      <CommunicationBuilder people={people} groups={groups} />
    </div>
  );
}
