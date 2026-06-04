import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import * as XLSX from 'xlsx';
import { fmtDate, formatPhone } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get('type') ?? 'members';
  const filter = req.nextUrl.searchParams.get('filter') ?? '';
  const groupId = req.nextUrl.searchParams.get('group');

  let rows: any[] = [];
  let filename = 'export.xlsx';

  if (type === 'members') {
    const where: any = { archived: false, status: 'Member' };
    if (groupId) where.lifeGroupId = Number(groupId);
    const members = await prisma.person.findMany({
      where, include: { lifeGroup: true }, orderBy: { fullName: 'asc' },
    });
    rows = members.map(m => ({
      Name: m.fullName,
      Gender: m.gender,
      'Date of Birth': fmtDate(m.dateOfBirth),
      Phone: formatPhone(m.phone),
      Email: m.email,
      Area: m.residentialArea,
      'Marital Status': m.maritalStatus,
      'Life Group': m.lifeGroup?.name,
      Ministry: m.ministry,
      Baptized: m.baptized ? 'Yes' : 'No',
      'Date Joined': fmtDate(m.dateJoined),
      Stage: m.spiritualStage,
    }));
    filename = 'gtc-members.xlsx';
  } else if (type === 'visitors') {
    const visitors = await prisma.visitor.findMany({ include: { person: true }, orderBy: { firstVisit: 'desc' } });
    rows = visitors.map(v => ({
      Name: v.person.fullName,
      Phone: formatPhone(v.person.phone),
      Email: v.person.email,
      Area: v.person.residentialArea,
      'First Visit': fmtDate(v.firstVisit),
      Source: v.source,
      Stage: v.stage,
    }));
    filename = 'gtc-visitors.xlsx';
  } else if (type === 'phones') {
    // For SMS list
    const where: any = { archived: false, phone: { not: null } };
    if (filter === 'volunteers') where.volunteer = true;
    if (filter === 'visitors') where.status = 'Visitor';
    if (filter === 'members') where.status = 'Member';
    const people = await prisma.person.findMany({ where, orderBy: { fullName: 'asc' } });
    rows = people.map(p => ({ Name: p.fullName, Phone: formatPhone(p.phone) }));
    filename = `gtc-phones-${filter || 'all'}.xlsx`;
  } else if (type === 'emails') {
    const where: any = { archived: false, email: { not: null } };
    if (filter === 'members') where.status = 'Member';
    const people = await prisma.person.findMany({ where, orderBy: { fullName: 'asc' } });
    rows = people.map(p => ({ Name: p.fullName, Email: p.email }));
    filename = `gtc-emails-${filter || 'all'}.xlsx`;
  }

  const sheet = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, 'Sheet1');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
