import Link from 'next/link';
import {
  Users, UserPlus, Sparkles, Cake, AlertTriangle, Calendar, HandHelping,
  Droplets, Heart, Baby, GraduationCap, Activity, ArrowUpRight, ChevronRight,
} from 'lucide-react';
import { prisma } from '@/lib/db';
import { getDashboardData, stageLabel } from '@/lib/queries';
import StatCard from '@/components/StatCard';
import QuickActions from '@/components/QuickActions';
import AttendanceChart from '@/components/charts/AttendanceChart';
import AgePieChart from '@/components/charts/AgePieChart';
import GroupBarChart from '@/components/charts/GroupBarChart';
import { fmtDate, monthDay, pct, formatPhone } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const data = await getDashboardData();
  const { counts } = data;

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Hero — brand voice statements from the style guide */}
      <section className="rounded-3xl bg-navy-700 text-white p-6 md:p-10 shadow-lift overflow-hidden relative">
        {/* Sand wash like the brand color guide spreads */}
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sand-300/15 blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-48 w-48 rounded-full bg-brick-500/15 blur-2xl" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-2xl">
            <span className="brand-lockup text-[11px] text-sand-300">God&apos;s Tribe Church · Dar es Salaam</span>
            <h1 className="mt-4 font-display text-3xl md:text-5xl font-bold leading-[1.05]">
              We are <span className="text-sand-300">God&apos;s Tribe.</span>
            </h1>
            <p className="mt-4 text-stone-200 max-w-xl leading-relaxed">
              Making disciples. Planting and strengthening churches.<br className="hidden md:inline"/>
              Walking together in transformed lives and communities.
            </p>
            <p className="mt-4 text-sm text-stone-300">
              {counts.totalMembers} members · {counts.inLifeGroup} in life groups · {counts.visitorsThisMonth} new guests this month
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/visitors/new" className="btn-sand">
                <UserPlus size={18} /> Welcome a new guest
              </Link>
              <Link href="/attendance" className="btn-outline !bg-white/10 !border-white/20 !text-white hover:!bg-white/20">
                <Calendar size={18} /> Record attendance
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 backdrop-blur p-5 md:min-w-[260px] border border-white/10">
            <div className="brand-lockup text-[10px] text-sand-300">Life Group Participation</div>
            <div className="mt-3 font-display text-5xl font-bold">
              {pct(counts.inLifeGroup, counts.totalMembers)}%
            </div>
            <div className="mt-1 text-sm text-stone-200">
              {counts.inLifeGroup} of {counts.totalMembers} members
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-sand-300"
                style={{ width: `${pct(counts.inLifeGroup, counts.totalMembers)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="h2 !text-xl">Quick actions</h2>
          <span className="text-xs text-navy-500">One tap to common tasks</span>
        </div>
        <QuickActions />
      </section>

      {/* Top stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Members"        value={counts.totalMembers}       icon={<Users size={20} />}        accent="navy" href="/members" />
        <StatCard label="Active This Month"    value={counts.activeMembers}      sub="attending consistently"     icon={<Activity size={20} />}     accent="green" />
        <StatCard label="Visitors This Month"  value={counts.visitorsThisMonth}  sub={`${counts.firstTimeThisWeek} this week`} icon={<UserPlus size={20} />} accent="gold" href="/visitors" />
        <StatCard label="New Members (YTD)"    value={counts.newMembersThisYear} icon={<Sparkles size={20} />}     accent="gold" />
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Baptized"      value={counts.baptized}    sub={`${pct(counts.baptized, counts.totalMembers)}% of members`} icon={<Droplets size={20} />} accent="navy" />
        <StatCard label="Volunteers"    value={counts.volunteers}  icon={<HandHelping size={20} />} accent="gold" />
        <StatCard label="In Life Group" value={counts.inLifeGroup} icon={<Heart size={20} />} accent="green" />
        <StatCard
          label="Follow-ups Pending"
          value={counts.followUpsPending}
          icon={<AlertTriangle size={20} />}
          accent={counts.followUpsPending > 0 ? 'red' : 'soft'}
          href="/visitors?filter=pending"
        />
      </section>

      {/* Age breakdown + Attendance trend */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3">Sunday Attendance Trend</h3>
            <Link href="/attendance" className="text-sm text-navy-500 hover:text-navy-800 flex items-center gap-1">
              View history <ChevronRight size={16} />
            </Link>
          </div>
          {data.trend.length ? (
            <AttendanceChart data={data.trend} />
          ) : (
            <div className="text-sm muted py-12 text-center">No attendance recorded yet.</div>
          )}
        </div>
        <div className="card p-5">
          <h3 className="h3 mb-3">Age Make-up</h3>
          <AgePieChart data={[
            { name: 'Children', value: counts.children },
            { name: 'Youth',    value: counts.youth },
            { name: 'Adults',   value: counts.adults },
          ]} />
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            <div><div className="text-xs muted flex items-center justify-center gap-1"><Baby size={12} />Children</div><div className="font-display text-xl text-navy-900">{counts.children}</div></div>
            <div><div className="text-xs muted flex items-center justify-center gap-1"><GraduationCap size={12} />Youth</div><div className="font-display text-xl text-navy-900">{counts.youth}</div></div>
            <div><div className="text-xs muted flex items-center justify-center gap-1"><Users size={12} />Adults</div><div className="font-display text-xl text-navy-900">{counts.adults}</div></div>
          </div>
        </div>
      </section>

      {/* Life groups bar + Visitor funnel */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3">Life Group Participation</h3>
            <Link href="/life-groups" className="text-sm text-navy-500 hover:text-navy-800 flex items-center gap-1">
              All groups <ChevronRight size={16} />
            </Link>
          </div>
          <GroupBarChart data={data.lifeGroups} />
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3">Visitor Journey</h3>
            <Link href="/visitors" className="text-sm text-navy-500 hover:text-navy-800 flex items-center gap-1">
              All visitors <ChevronRight size={16} />
            </Link>
          </div>
          <div className="space-y-2.5">
            {data.funnel.map((f, i) => {
              const max = Math.max(...data.funnel.map(x => x.count), 1);
              const w = (f.count / max) * 100;
              return (
                <div key={f.stage} className="">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-navy-700 font-medium">{f.label}</span>
                    <span className="text-navy-500">{f.count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-navy-50 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${w}%`,
                        background: i < 3 ? '#d4a83c' : '#1f3866',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alerts row */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Birthdays */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3 flex items-center gap-2"><Cake size={18} className="text-brick-500" /> Birthdays this month</h3>
            <Link href="/members?filter=birthdays" className="text-sm text-navy-500 hover:text-navy-800">See all</Link>
          </div>
          {data.bdays.length === 0 ? (
            <p className="muted text-sm">No birthdays this month.</p>
          ) : (
            <ul className="divide-y divide-navy-50 -mx-2">
              {data.bdays.slice(0, 6).map(b => (
                <li key={b.id} className="flex items-center justify-between px-2 py-2.5">
                  <Link href={`/members/${b.id}`} className="text-sm font-medium text-navy-800 hover:underline">
                    {b.fullName}
                  </Link>
                  <span className="chip-gold">{monthDay(b.dateOfBirth)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Missing members */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3 flex items-center gap-2"><AlertTriangle size={18} className="text-red-500" /> Absent 4+ weeks</h3>
            <Link href="/members?filter=missing" className="text-sm text-navy-500 hover:text-navy-800">See all</Link>
          </div>
          {data.missingMembers.length === 0 ? (
            <p className="muted text-sm">Everyone has been attending. 🙌</p>
          ) : (
            <ul className="divide-y divide-navy-50 -mx-2">
              {data.missingMembers.slice(0, 6).map(m => (
                <li key={m.id} className="flex items-center justify-between gap-2 px-2 py-2.5">
                  <Link href={`/members/${m.id}`} className="text-sm font-medium text-navy-800 hover:underline truncate">
                    {m.fullName}
                  </Link>
                  <span className="chip-gray truncate max-w-[140px]">{m.lifeGroup?.name || 'No group'}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming events */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="h3 flex items-center gap-2"><Calendar size={18} className="text-navy-500" /> Upcoming events</h3>
            <Link href="/events" className="text-sm text-navy-500 hover:text-navy-800">All events</Link>
          </div>
          {data.upcomingEvents.length === 0 ? (
            <p className="muted text-sm">No upcoming events scheduled.</p>
          ) : (
            <ul className="divide-y divide-navy-50 -mx-2">
              {data.upcomingEvents.map(e => (
                <li key={e.id} className="px-2 py-2.5">
                  <Link href={`/events/${e.id}`} className="flex items-center justify-between gap-2 hover:bg-navy-50 -mx-2 px-2 py-1 rounded-lg">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-navy-800 truncate">{e.name}</div>
                      <div className="text-xs muted">{e.category} · {e.location || ''}</div>
                    </div>
                    <span className="chip-navy whitespace-nowrap">{fmtDate(e.date, { day: 'numeric', month: 'short' })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
