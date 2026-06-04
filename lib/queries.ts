import { prisma } from './db';
import { age } from './utils';

export async function getDashboardData() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear  = new Date(now.getFullYear(), 0, 1);
  const fourWeeksAgo = new Date(now); fourWeeksAgo.setDate(now.getDate() - 28);
  const oneWeekAgo   = new Date(now); oneWeekAgo.setDate(now.getDate() - 7);
  const monthEnd     = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  const [
    totalMembers, activeMembers, visitorsThisMonth, newMembersThisYear,
    inLifeGroup, baptized, volunteers,
    allPeople,
    firstTimeThisWeek,
    visitorsAll,
    upcomingEvents,
    lifeGroups,
    attendanceEvents,
  ] = await Promise.all([
    prisma.person.count({ where: { status: 'Member', archived: false } }),
    prisma.person.count({ where: { status: 'Member', archived: false } }),
    prisma.visitor.count({ where: { firstVisit: { gte: startOfMonth } } }),
    prisma.person.count({ where: { status: 'Member', dateJoined: { gte: startOfYear } } }),
    prisma.person.count({ where: { lifeGroupId: { not: null }, status: 'Member', archived: false } }),
    prisma.person.count({ where: { baptized: true, archived: false } }),
    prisma.person.count({ where: { volunteer: true, archived: false } }),
    prisma.person.findMany({ where: { archived: false }, select: { dateOfBirth: true, status: true } }),
    prisma.visitor.count({ where: { firstVisit: { gte: oneWeekAgo } } }),
    prisma.visitor.findMany({ select: { stage: true } }),
    prisma.churchEvent.findMany({
      where: { date: { gte: now } },
      orderBy: { date: 'asc' },
      take: 5,
    }),
    prisma.lifeGroup.findMany({
      include: { _count: { select: { members: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.attendanceEvent.findMany({
      where: { type: 'Sunday', date: { lte: now } },
      orderBy: { date: 'desc' },
      take: 8,
      include: { _count: { select: { entries: true } } },
    }),
  ]);

  // Age cohorts
  let children = 0, youth = 0, adults = 0;
  for (const p of allPeople) {
    const a = age(p.dateOfBirth);
    if (a === null) { adults++; continue; }
    if (a <= 12) children++;
    else if (a <= 24) youth++;
    else adults++;
  }

  // Birthdays this month
  const birthdaysThisMonth = await prisma.person.findMany({
    where: { archived: false, dateOfBirth: { not: null } },
    select: { id: true, fullName: true, dateOfBirth: true },
  });
  const bdays = birthdaysThisMonth
    .filter(p => p.dateOfBirth && p.dateOfBirth.getMonth() === now.getMonth())
    .sort((a, b) => (a.dateOfBirth!.getDate() - b.dateOfBirth!.getDate()))
    .slice(0, 10);

  // Members missing for 4+ weeks: members not in any attendance in last 28 days
  const recentAttendance = await prisma.attendanceEntry.findMany({
    where: { event: { date: { gte: fourWeeksAgo } } },
    select: { personId: true },
    distinct: ['personId'],
  });
  const presentSet = new Set(recentAttendance.map(r => r.personId).filter(Boolean) as number[]);
  const missingMembers = await prisma.person.findMany({
    where: { status: 'Member', archived: false, id: { notIn: Array.from(presentSet.values()) } },
    select: { id: true, fullName: true, lifeGroup: { select: { name: true } }, phone: true },
    take: 12,
  });

  // Follow-ups pending
  const followUpsPending = await prisma.visitor.count({
    where: { stage: { in: ['NewVisitor', 'Contacted'] } },
  });

  // Attendance trend
  const trend = attendanceEvents
    .slice()
    .reverse()
    .map(ev => ({
      label: ev.date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      count: ev._count.entries,
    }));

  // Visitor funnel
  const stages = ['NewVisitor', 'Contacted', 'Met', 'InvitedToGroup', 'AttendingRegularly', 'MembershipCandidate', 'BecameMember'] as const;
  const funnel = stages.map(s => ({
    stage: s,
    label: stageLabel(s),
    count: visitorsAll.filter(v => v.stage === s).length,
  }));

  return {
    counts: {
      totalMembers, activeMembers, visitorsThisMonth, newMembersThisYear,
      inLifeGroup, baptized, volunteers,
      children, youth, adults,
      firstTimeThisWeek, followUpsPending,
      birthdaysThisMonth: bdays.length,
      missingMembers: missingMembers.length,
    },
    bdays,
    missingMembers,
    upcomingEvents,
    lifeGroups: lifeGroups.map(g => ({ name: g.name, count: g._count.members })),
    trend,
    funnel,
  };
}

export function stageLabel(stage: string) {
  return {
    NewVisitor: 'New Visitor',
    Contacted: 'Contacted',
    Met: 'Met',
    InvitedToGroup: 'Invited to Group',
    AttendingRegularly: 'Attending Regularly',
    MembershipCandidate: 'Membership Candidate',
    BecameMember: 'Became Member',
  }[stage] ?? stage;
}
