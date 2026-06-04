import Link from 'next/link';
import { HandHelping, Plus, MapPin, Calendar, ChevronRight } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import { createLifeGroup } from '@/lib/actions/lifeGroups';

export const dynamic = 'force-dynamic';

export default async function LifeGroupsPage() {
  const groups = await prisma.lifeGroup.findMany({
    include: { _count: { select: { members: true } } },
    orderBy: [{ active: 'desc' }, { name: 'asc' }],
  });
  const totalMembers = await prisma.person.count({ where: { status: 'Member', archived: false } });
  const inGroups = await prisma.person.count({ where: { status: 'Member', archived: false, lifeGroupId: { not: null } } });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<HandHelping size={22}/>}
        title="Life Groups"
        subtitle={`${inGroups} of ${totalMembers} members are in a life group — community is how we grow.`}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-navy-500">Active groups</div>
          <div className="mt-2 text-4xl font-display text-navy-900">{groups.filter(g => g.active).length}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-navy-500">Members in groups</div>
          <div className="mt-2 text-4xl font-display text-navy-900">{inGroups}</div>
        </div>
        <div className="card p-5">
          <div className="text-xs uppercase tracking-wider text-navy-500">Participation</div>
          <div className="mt-2 text-4xl font-display text-navy-900">{totalMembers ? Math.round((inGroups / totalMembers) * 100) : 0}%</div>
        </div>
      </div>

      <details className="card p-5">
        <summary className="cursor-pointer font-semibold text-navy-900 flex items-center gap-2"><Plus size={18}/> Start a new life group</summary>
        <form action={createLifeGroup} className="mt-4 grid md:grid-cols-2 gap-3">
          <div><label className="label">Group name</label><input name="name" required className="input" placeholder="e.g. Tegeta" /></div>
          <div><label className="label">Meeting day</label><input name="meetingDay" className="input" placeholder="e.g. Wednesday 6pm" /></div>
          <div><label className="label">Location</label><input name="location" className="input" /></div>
          <div><label className="label">Leader</label><input name="leaderName" className="input" /></div>
          <div className="md:col-span-2"><label className="label">Description</label><textarea name="description" rows={2} className="textarea" /></div>
          <div className="md:col-span-2"><button className="btn-primary">Create group</button></div>
        </form>
      </details>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map(g => (
          <Link key={g.id} href={`/life-groups/${g.id}`} className="card p-5 hover:shadow-lift transition">
            <div className="flex items-center justify-between">
              <h3 className="h3">{g.name}</h3>
              <span className="chip-gold">{g._count.members}</span>
            </div>
            <div className="mt-2 text-sm text-navy-500 flex flex-wrap gap-x-4 gap-y-1">
              {g.location && <span className="inline-flex items-center gap-1"><MapPin size={14}/>{g.location}</span>}
              {g.meetingDay && <span className="inline-flex items-center gap-1"><Calendar size={14}/>{g.meetingDay}</span>}
            </div>
            {g.leaderName && <div className="mt-2 text-sm text-navy-700">Led by {g.leaderName}</div>}
            <div className="mt-3 text-sm text-sand-700 inline-flex items-center gap-1">View group <ChevronRight size={14}/></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
