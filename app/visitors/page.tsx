import Link from 'next/link';
import { UserPlus, Plus } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import Avatar from '@/components/Avatar';
import { fmtDate, formatPhone } from '@/lib/utils';
import { stageLabel } from '@/lib/queries';

export const dynamic = 'force-dynamic';

const STAGE_COLOR: Record<string, string> = {
  NewVisitor:          'chip-gold',
  Contacted:           'chip-navy',
  Met:                 'chip-navy',
  InvitedToGroup:      'chip-navy',
  AttendingRegularly:  'chip-green',
  MembershipCandidate: 'chip-green',
  BecameMember:        'chip-gold',
};

const STAGES = ['NewVisitor', 'Contacted', 'Met', 'InvitedToGroup', 'AttendingRegularly', 'MembershipCandidate', 'BecameMember'];

export default async function VisitorsPage({ searchParams }: { searchParams: { filter?: string; stage?: string } }) {
  const where: any = {};
  if (searchParams.stage) where.stage = searchParams.stage;
  if (searchParams.filter === 'pending') where.stage = { in: ['NewVisitor', 'Contacted'] };

  const visitors = await prisma.visitor.findMany({
    where,
    include: { person: true, followUps: { orderBy: { createdAt: 'desc' }, take: 1 } },
    orderBy: { firstVisit: 'desc' },
  });

  const byStage = STAGES.map(s => ({
    stage: s,
    label: stageLabel(s),
    count: visitors.filter(v => v.stage === s).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<UserPlus size={22} />}
        title="Visitors"
        subtitle="Welcoming each guest, one step at a time."
        actions={<Link href="/visitors/new" className="btn-sand"><Plus size={18}/> Add visitor</Link>}
      />

      {/* Journey */}
      <div className="card p-5">
        <h3 className="h3 mb-4">Visitor Journey</h3>
        <ol className="grid grid-cols-2 md:grid-cols-7 gap-2">
          {byStage.map((s, i) => (
            <li key={s.stage}>
              <Link
                href={`/visitors?stage=${s.stage}`}
                className="block rounded-2xl border border-navy-100 p-3 hover:border-sand-300 transition"
              >
                <div className="text-xs font-medium text-navy-500">Step {i + 1}</div>
                <div className="text-sm font-semibold text-navy-900 mt-0.5">{s.label}</div>
                <div className="mt-2 text-2xl font-display text-navy-900">{s.count}</div>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      {/* List */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-navy-50 text-navy-600 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3">Name</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">First visit</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Source</th>
                <th className="text-left px-5 py-3">Stage</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Last follow-up</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {visitors.map(v => (
                <tr key={v.id} className="hover:bg-navy-50/50">
                  <td className="px-5 py-3">
                    <Link href={`/visitors/${v.person.id}`} className="flex items-center gap-3 group">
                      <Avatar name={v.person.fullName} size="sm" />
                      <div className="font-medium text-navy-900 group-hover:underline">{v.person.fullName}</div>
                    </Link>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell text-navy-700">{fmtDate(v.firstVisit)}</td>
                  <td className="px-5 py-3 hidden md:table-cell text-navy-700">{v.source}</td>
                  <td className="px-5 py-3">
                    <span className={STAGE_COLOR[v.stage] || 'chip-gray'}>{stageLabel(v.stage)}</span>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell text-navy-500">
                    {v.followUps[0] ? fmtDate(v.followUps[0].createdAt) : '—'}
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell text-navy-700">{formatPhone(v.person.phone)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visitors.length === 0 && <div className="p-10 text-center muted">No visitors match this filter.</div>}
        </div>
      </div>
    </div>
  );
}
