import Link from 'next/link';
import { BarChart3, Download, TrendingUp, Users, UserPlus, Calendar, HandHelping } from 'lucide-react';
import { prisma } from '@/lib/db';
import PageHeader from '@/components/PageHeader';
import AttendanceChart from '@/components/charts/AttendanceChart';
import GroupBarChart from '@/components/charts/GroupBarChart';
import { fmtDate, pct } from '@/lib/utils';
import { stageLabel } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastYearStart = new Date(now.getFullYear() - 1, 0, 1);
  const lastYearEnd = new Date(now.getFullYear() - 1, 11, 31);

  const [totalMembers, newMembersYTD, baptizedYTD, inLifeGroup, visitorsYTD, becameMembersYTD,
    visitorsByStage, lifeGroups, attendance, lastYearMembers] = await Promise.all([
    prisma.person.count({ where: { archived: false, status: 'Member' } }),
    prisma.person.count({ where: { status: 'Member', dateJoined: { gte: yearStart } } }),
    prisma.person.count({ where: { baptized: true, baptismDate: { gte: yearStart } } }),
    prisma.person.count({ where: { status: 'Member', archived: false, lifeGroupId: { not: null } } }),
    prisma.visitor.count({ where: { firstVisit: { gte: yearStart } } }),
    prisma.visitor.count({ where: { stage: 'BecameMember', updatedAt: { gte: yearStart } } }),
    prisma.visitor.groupBy({ by: ['stage'], _count: true }),
    prisma.lifeGroup.findMany({ include: { _count: { select: { members: true } } }, orderBy: { name: 'asc' } }),
    prisma.attendanceEvent.findMany({
      where: { type: 'Sunday' },
      orderBy: { date: 'desc' },
      take: 16,
      include: { _count: { select: { entries: true } } },
    }),
    prisma.person.count({ where: { dateJoined: { gte: lastYearStart, lte: lastYearEnd }, status: 'Member' } }),
  ]);

  const trend = attendance.slice().reverse().map(ev => ({
    label: ev.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    count: ev._count.entries,
  }));
  const avgAttendance = trend.length ? Math.round(trend.reduce((s, t) => s + t.count, 0) / trend.length) : 0;
  const growthRate = lastYearMembers ? Math.round(((newMembersYTD - lastYearMembers) / lastYearMembers) * 100) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<BarChart3 size={22}/>}
        title="Reports"
        subtitle="Snapshot of the health and growth of God's Tribe Church."
        actions={
          <div className="hidden md:flex gap-2">
            <a href="/api/export?type=members" className="btn-outline"><Download size={16}/> Members</a>
            <a href="/api/export?type=visitors" className="btn-outline"><Download size={16}/> Visitors</a>
          </div>
        }
      />

      <Section icon={<Users size={18}/>} title="Membership">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Total members" value={totalMembers} />
          <Stat label="New members YTD" value={newMembersYTD} />
          <Stat label="Baptized this year" value={baptizedYTD} />
          <Stat
            label="Growth rate"
            value={growthRate !== null ? `${growthRate > 0 ? '+' : ''}${growthRate}%` : '—'}
            sub={`vs ${lastYearMembers} last year`}
          />
        </div>
      </Section>

      <Section icon={<UserPlus size={18}/>} title="Visitor pipeline">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-5">
            <div className="text-xs uppercase tracking-wider text-navy-500">Visitors this year</div>
            <div className="mt-2 text-4xl font-display text-navy-900">{visitorsYTD}</div>
            <div className="mt-1 text-sm muted">{becameMembersYTD} became members ({pct(becameMembersYTD, visitorsYTD)}% conversion)</div>
          </div>
          <div className="card p-5 lg:col-span-2">
            <h4 className="font-semibold mb-3 text-navy-800">By stage</h4>
            <div className="space-y-2">
              {visitorsByStage.map(s => {
                const max = Math.max(...visitorsByStage.map(x => x._count), 1);
                return (
                  <div key={s.stage}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>{stageLabel(s.stage)}</span><span className="text-navy-500">{s._count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-navy-50 overflow-hidden">
                      <div className="h-full bg-sand-300" style={{ width: `${(s._count / max) * 100}%` }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Section>

      <Section icon={<Calendar size={18}/>} title="Attendance">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-semibold text-navy-800">Sunday service trend</h4>
            <span className="chip-gold">Avg {avgAttendance}</span>
          </div>
          {trend.length ? <AttendanceChart data={trend} /> : <p className="muted text-sm">No data yet.</p>}
        </div>
      </Section>

      <Section icon={<HandHelping size={18}/>} title="Life groups">
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="card p-5">
            <div className="text-xs uppercase tracking-wider text-navy-500">Participation</div>
            <div className="mt-2 text-4xl font-display text-navy-900">{pct(inLifeGroup, totalMembers)}%</div>
            <div className="mt-1 text-sm muted">{inLifeGroup} of {totalMembers}</div>
          </div>
          <div className="card p-5 lg:col-span-2">
            <h4 className="font-semibold mb-3 text-navy-800">Members per group</h4>
            <GroupBarChart data={lifeGroups.map(g => ({ name: g.name, count: g._count.members }))} />
          </div>
        </div>
      </Section>

      <div className="muted text-xs">Generated {fmtDate(now, { dateStyle: 'full' })}</div>
    </div>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="h2 flex items-center gap-2 !text-xl">{icon}{title}</h2>
      {children}
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wider text-navy-500">{label}</div>
      <div className="mt-1 text-3xl font-display text-navy-900">{value}</div>
      {sub && <div className="mt-1 text-sm muted">{sub}</div>}
    </div>
  );
}
