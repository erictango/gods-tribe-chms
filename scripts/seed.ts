import { PrismaClient } from '@prisma/client';
import fs from 'node:fs';
import path from 'node:path';
import { normalizePhone, parseLooseDate, yesish } from '../lib/utils';

const prisma = new PrismaClient();

type RawMember = {
  num: number | null;
  name: string;
  gender: string | null;
  dob: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  marital: string | null;
  spouse: string | null;
  children: string | null;
  christ_follower: string | null;
  baptized: string | null;
  previous_church: string | null;
  life_group: string | null;
  serving_team: string | null;
};

function cleanGroup(name?: string | null): string | null {
  if (!name) return null;
  const t = name.trim();
  if (!t) return null;
  if (/^(no|n\/?a|none|-|0)$/i.test(t)) return null;
  // Title case the common short ones
  const norm = t
    .replace(/\s+/g, ' ')
    .replace(/Bahari beach/i, 'Bahari Beach')
    .replace(/Mbezi beach/i, 'Mbezi Beach')
    .replace(/Mbezi Africana/i, 'Mbezi Africana')
    .replace(/Pastors home gr/i, 'Pastors Home Group')
    .replace(/Wazo hili/i, 'Wazo Hili')
    .replace(/Swahili life group/i, 'Swahili Life Group')
    .replace(/Youth life group/i, 'Youth Life Group');
  return norm.replace(/\s{2,}/g, ' ');
}

function cleanText(t?: string | null): string | null {
  if (!t) return null;
  const s = String(t).trim();
  if (!s || /^(n\/?a|none|-)$/i.test(s)) return null;
  return s;
}

async function main() {
  const file = path.join(__dirname, '..', 'seed', 'members.json');
  if (!fs.existsSync(file)) {
    console.error(`Seed file not found: ${file}`);
    process.exit(1);
  }
  const raw: RawMember[] = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`Loaded ${raw.length} members from JSON`);

  // 1) Clear existing seedable data
  await prisma.attendanceEntry.deleteMany();
  await prisma.attendanceEvent.deleteMany();
  await prisma.followUp.deleteMany();
  await prisma.visitor.deleteMany();
  await prisma.careNote.deleteMany();
  await prisma.prayerRequest.deleteMany();
  await prisma.churchEvent.deleteMany();
  await prisma.user.deleteMany();
  await prisma.person.deleteMany();
  await prisma.household.deleteMany();
  await prisma.lifeGroup.deleteMany();
  await prisma.auditLog.deleteMany();

  // 2) Create Life Groups
  const groupNames = new Set<string>();
  for (const m of raw) {
    const g = cleanGroup(m.life_group);
    if (g) groupNames.add(g);
  }
  groupNames.add('Salasala');
  groupNames.add('Mbezi Beach');
  groupNames.add('Mikocheni');
  groupNames.add('Pastors Home Group');
  groupNames.add('Youth Life Group');

  const groupRecords: Record<string, number> = {};
  for (const g of groupNames) {
    const created = await prisma.lifeGroup.create({
      data: {
        name: g,
        location: g,
        meetingDay: g.toLowerCase().includes('youth') ? 'Friday 6pm' : 'Wednesday 6pm',
        active: true,
      },
    });
    groupRecords[g] = created.id;
  }
  console.log(`Created ${Object.keys(groupRecords).length} life groups`);

  // 3) Insert members
  let created = 0;
  for (const m of raw) {
    const fullName = (m.name || '').trim();
    if (!fullName) continue;
    const phone = normalizePhone(m.phone);
    const email = cleanText(m.email);
    const dob = parseLooseDate(m.dob);
    const dobRaw = !dob && m.dob ? String(m.dob) : null;
    const grp = cleanGroup(m.life_group);
    const ministry = cleanText(m.serving_team);

    await prisma.person.create({
      data: {
        fullName,
        gender: m.gender === 'M' || m.gender === 'F' ? m.gender : null,
        dateOfBirth: dob,
        dobRaw,
        maritalStatus: cleanText(m.marital),
        phone,
        email,
        residentialArea: cleanText(m.address),
        previousChurch: cleanText(m.previous_church),
        ministry,
        volunteer: !!ministry,
        baptized: yesish(m.baptized),
        baptismDate: yesish(m.baptized) ? new Date('2023-01-01') : null,
        status: 'Member',
        spiritualStage: ministry && /elder|pastor/i.test(ministry) ? 'Elder' : 'Member',
        dateJoined: new Date('2023-01-01'),
        lifeGroupId: grp ? groupRecords[grp] : null,
        pastoralNotes: null,
      },
    });
    created++;
  }
  console.log(`Created ${created} member records`);

  // 4) Default super-admin user (links to first elder/pastor if any)
  const elder = await prisma.person.findFirst({
    where: { OR: [{ ministry: { contains: 'Elder' } }, { ministry: { contains: 'Pastor' } }] },
  });
  await prisma.user.create({
    data: {
      email: 'admin@godstribechurch.org',
      name: elder?.fullName ?? 'Church Administrator',
      role: 'SuperAdmin',
      personId: elder?.id,
    },
  });

  // 5) Sample visitors (recent guests in the journey)
  const sampleVisitors = [
    { name: 'Neema Mwakasege',  source: 'Friend',       stage: 'NewVisitor',          area: 'Mbezi' },
    { name: 'Daniel Mushi',     source: 'Outreach',     stage: 'Contacted',           area: 'Salasala' },
    { name: 'Grace Ndossi',     source: 'Social Media', stage: 'Met',                 area: 'Tegeta' },
    { name: 'Joel Sanga',       source: 'Friend',       stage: 'InvitedToGroup',      area: 'Mikocheni' },
    { name: 'Esther Mtui',      source: 'Family',       stage: 'AttendingRegularly',  area: 'Bahari Beach' },
    { name: 'Peter Hamis',      source: 'Website',      stage: 'MembershipCandidate', area: 'Mbezi Beach' },
    { name: 'Lucy Mwakyusa',    source: 'Event',        stage: 'NewVisitor',          area: 'Ununio' },
    { name: 'Brian Massawe',    source: 'Friend',       stage: 'Contacted',           area: 'Mbezi' },
  ];
  for (let i = 0; i < sampleVisitors.length; i++) {
    const v = sampleVisitors[i];
    const daysAgo = i * 5 + 2;
    const visitDate = new Date();
    visitDate.setDate(visitDate.getDate() - daysAgo);
    const person = await prisma.person.create({
      data: {
        fullName: v.name,
        status: 'Visitor',
        spiritualStage: 'NewBeliever',
        residentialArea: v.area,
        dateJoined: visitDate,
      },
    });
    await prisma.visitor.create({
      data: {
        personId: person.id,
        source: v.source,
        stage: v.stage,
        firstVisit: visitDate,
      },
    });
  }
  console.log(`Created ${sampleVisitors.length} sample visitors`);

  // 6) Recent attendance — last 8 Sundays, 50–80% of members
  const allMembers = await prisma.person.findMany({ where: { status: 'Member' } });
  const today = new Date();
  const lastSunday = new Date(today);
  lastSunday.setDate(today.getDate() - ((today.getDay() + 0) % 7));

  for (let w = 0; w < 8; w++) {
    const date = new Date(lastSunday);
    date.setDate(lastSunday.getDate() - w * 7);
    date.setHours(10, 0, 0, 0);
    const event = await prisma.attendanceEvent.create({
      data: { date, type: 'Sunday', title: 'Sunday Service' },
    });
    // Sample 55-78% present
    const rate = 0.55 + Math.random() * 0.23;
    const present = allMembers
      .map(m => ({ m, r: Math.random() }))
      .sort((a, b) => a.r - b.r)
      .slice(0, Math.floor(allMembers.length * rate));
    for (const { m } of present) {
      await prisma.attendanceEntry.create({
        data: { eventId: event.id, personId: m.id, checkedIn: true },
      });
    }
  }
  console.log(`Created 8 weeks of Sunday attendance`);

  // 7) Sample prayer requests
  const samplePrayers = [
    { title: 'Healing for my mother',      category: 'Healing',  status: 'Open' },
    { title: 'Job opportunity',            category: 'Provision', status: 'Open' },
    { title: 'Marriage restoration',       category: 'Family',    status: 'Ongoing' },
    { title: 'Salvation of brother',       category: 'Salvation', status: 'Open' },
    { title: 'Thanksgiving for new baby',  category: 'Praise',    status: 'Answered' },
  ];
  for (let i = 0; i < samplePrayers.length; i++) {
    const p = samplePrayers[i];
    const person = allMembers[i % allMembers.length];
    await prisma.prayerRequest.create({
      data: { title: p.title, category: p.category, status: p.status, personId: person.id },
    });
  }

  // 8) Sample events
  const futureDate = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  };
  const events = [
    { name: 'Sunday Service',          date: futureDate(2),  category: 'Service',    location: 'Main Sanctuary' },
    { name: 'Membership Class',        date: futureDate(9),  category: 'Training',   location: 'Hall B' },
    { name: 'Community Outreach',      date: futureDate(14), category: 'Outreach',   location: 'Kariakoo' },
    { name: 'Life Group Leaders Mtg',  date: futureDate(21), category: 'Training',   location: 'Pastor\'s home' },
    { name: 'Youth Retreat',           date: futureDate(35), category: 'Conference', location: 'Bagamoyo' },
  ];
  for (const e of events) {
    await prisma.churchEvent.create({ data: e });
  }
  console.log(`Created ${events.length} upcoming events`);

  console.log('\n✓ Seeding complete.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
