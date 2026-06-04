import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (!q) return NextResponse.json({ results: [] });

  const term = q;

  const [people, groups, events] = await Promise.all([
    prisma.person.findMany({
      where: {
        archived: false,
        OR: [
          { fullName: { contains: term } },
          { phone:    { contains: term } },
          { email:    { contains: term } },
          { residentialArea: { contains: term } },
          { ministry: { contains: term } },
        ],
      },
      take: 15,
      orderBy: { fullName: 'asc' },
      include: { lifeGroup: true, visitorRecord: true },
    }),
    prisma.lifeGroup.findMany({ where: { name: { contains: term } }, take: 6 }),
    prisma.churchEvent.findMany({ where: { name: { contains: term } }, take: 6 }),
  ]);

  const results = [
    ...people.map(p => ({
      kind: p.status === 'Visitor' ? 'visitor' : 'person',
      id: p.id,
      title: p.fullName,
      subtitle: [p.phone, p.lifeGroup?.name, p.residentialArea].filter(Boolean).join(' · '),
      href: p.status === 'Visitor' ? `/visitors/${p.id}` : `/members/${p.id}`,
    })),
    ...groups.map(g => ({
      kind: 'group' as const, id: g.id, title: g.name,
      subtitle: g.meetingDay ?? undefined,
      href: `/life-groups/${g.id}`,
    })),
    ...events.map(e => ({
      kind: 'event' as const, id: e.id, title: e.name,
      subtitle: new Date(e.date).toLocaleDateString('en-GB'),
      href: `/events/${e.id}`,
    })),
  ];

  return NextResponse.json({ results });
}
