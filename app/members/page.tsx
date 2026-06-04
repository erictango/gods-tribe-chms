import Link from 'next/link';
import { Users, Plus, Download, Filter } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import Avatar from '@/components/Avatar';
import { formatPhone } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type SearchParams = { q?: string; group?: string; status?: string; filter?: string };

export default async function MembersPage({ searchParams }: { searchParams: SearchParams }) {
  const where: any = { archived: false };
  if (searchParams.q) {
    where.OR = [
      { fullName: { contains: searchParams.q } },
      { phone:    { contains: searchParams.q } },
      { email:    { contains: searchParams.q } },
    ];
  }
  if (searchParams.group) where.lifeGroupId = Number(searchParams.group);
  if (searchParams.status) where.status = searchParams.status;
  else where.status = 'Member';

  if (searchParams.filter === 'birthdays') {
    const now = new Date();
    const people = await prisma.person.findMany({
      where: { archived: false, dateOfBirth: { not: null } },
      include: { lifeGroup: true },
    });
    const ids = people.filter(p => p.dateOfBirth?.getMonth() === now.getMonth()).map(p => p.id);
    where.id = { in: ids };
  }

  const [members, total, groups] = await Promise.all([
    prisma.person.findMany({ where, include: { lifeGroup: true }, orderBy: { fullName: 'asc' }, take: 500 }),
    prisma.person.count({ where: { archived: false, status: 'Member' } }),
    prisma.lifeGroup.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Users size={22} />}
        title="Members"
        subtitle={`${total} members in the God's Tribe family`}
        actions={
          <>
            <Link href="/members/new" className="btn-primary"><Plus size={18} /> Add Member</Link>
            <Link href="/api/export?type=members" className="btn-outline"><Download size={18} /> Export</Link>
          </>
        }
      />

      <form className="card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-end">
        <div className="flex-1">
          <label className="label">Search</label>
          <input name="q" defaultValue={searchParams.q} placeholder="Name, phone, email…" className="input" />
        </div>
        <div>
          <label className="label">Life group</label>
          <select name="group" defaultValue={searchParams.group} className="select">
            <option value="">All groups</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={searchParams.status} className="select">
            <option value="Member">Members</option>
            <option value="Visitor">Visitors</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
        <button className="btn-primary md:w-auto"><Filter size={18} /> Filter</button>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy-50 text-navy-600 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Name</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Phone</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Area</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Life Group</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Ministry</th>
                <th className="text-left px-5 py-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {members.map(m => (
                <tr key={m.id} className="hover:bg-navy-50/50">
                  <td className="px-5 py-3">
                    <Link href={`/members/${m.id}`} className="flex items-center gap-3 group">
                      <Avatar name={m.fullName} size="sm" />
                      <div>
                        <div className="font-medium text-navy-900 group-hover:underline">{m.fullName}</div>
                        <div className="text-xs text-navy-500">{m.gender === 'F' ? 'Female' : m.gender === 'M' ? 'Male' : ''}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell text-navy-700">{formatPhone(m.phone)}</td>
                  <td className="px-5 py-3 hidden lg:table-cell text-navy-700">{m.residentialArea || '—'}</td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    {m.lifeGroup ? <span className="chip-navy">{m.lifeGroup.name}</span> : <span className="chip-gray">None</span>}
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell text-navy-700 truncate max-w-[180px]">{m.ministry || '—'}</td>
                  <td className="px-5 py-3">
                    <span className={
                      m.spiritualStage === 'Elder' ? 'chip-gold' :
                      m.spiritualStage === 'Leader' || m.spiritualStage === 'MinistryLeader' ? 'chip-navy' :
                      m.spiritualStage === 'NewBeliever' ? 'chip-green' : 'chip-gray'
                    }>
                      {m.spiritualStage}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {members.length === 0 && <div className="p-10 text-center muted">No members found.</div>}
        </div>
      </div>
    </div>
  );
}
