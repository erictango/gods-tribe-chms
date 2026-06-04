import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { normalizePhone, parseLooseDate, yesish } from '@/lib/utils';

type IncomingRow = Record<string, any>;

function pick(row: IncomingRow, mapping: Record<string, string>, field: string): any {
  const col = mapping[field];
  if (!col) return null;
  return row[col];
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { mapping, rows, dryRun } = body as {
    mapping: Record<string, string>;
    rows: IncomingRow[];
    dryRun?: boolean;
  };

  const groupCache = new Map<string, number>();
  async function ensureGroup(name?: string | null): Promise<number | null> {
    if (!name) return null;
    const key = name.trim();
    if (!key || /^(n\/?a|none|-|no)$/i.test(key)) return null;
    if (groupCache.has(key)) return groupCache.get(key)!;
    const existing = await prisma.lifeGroup.findFirst({ where: { name: key } });
    if (existing) { groupCache.set(key, existing.id); return existing.id; }
    if (dryRun) return -1;
    const created = await prisma.lifeGroup.create({ data: { name: key } });
    groupCache.set(key, created.id);
    return created.id;
  }

  let created = 0, updated = 0, skipped = 0;
  const conflicts: { row: number; reason: string; name: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const fullName = String(pick(row, mapping, 'fullName') ?? '').trim();
    if (!fullName) { skipped++; continue; }
    const phone = normalizePhone(pick(row, mapping, 'phone'));
    const email = (pick(row, mapping, 'email') ?? '').toString().trim() || null;

    // Dedupe: by phone, else by name+email
    let existing = null as any;
    if (phone) existing = await prisma.person.findFirst({ where: { phone } });
    if (!existing && email) existing = await prisma.person.findFirst({ where: { email } });
    if (!existing) existing = await prisma.person.findFirst({ where: { fullName } });

    const groupName = (pick(row, mapping, 'lifeGroup') ?? '').toString().trim() || null;
    const lifeGroupId = await ensureGroup(groupName);

    const data = {
      fullName,
      gender: (() => {
        const g = (pick(row, mapping, 'gender') ?? '').toString().trim().toUpperCase();
        return g === 'M' || g === 'F' ? g : (g.startsWith('MALE') ? 'M' : g.startsWith('FEM') ? 'F' : null);
      })(),
      dateOfBirth: parseLooseDate(pick(row, mapping, 'dob')),
      dobRaw: !parseLooseDate(pick(row, mapping, 'dob')) && pick(row, mapping, 'dob') ? String(pick(row, mapping, 'dob')) : null,
      address: (pick(row, mapping, 'address') ?? '').toString().trim() || null,
      residentialArea: (pick(row, mapping, 'address') ?? '').toString().trim() || null,
      phone,
      altPhone: normalizePhone(pick(row, mapping, 'altPhone')),
      email,
      maritalStatus: (pick(row, mapping, 'maritalStatus') ?? '').toString().trim() || null,
      previousChurch: (pick(row, mapping, 'previousChurch') ?? '').toString().trim() || null,
      ministry: (pick(row, mapping, 'ministry') ?? '').toString().trim() || null,
      baptized: yesish(pick(row, mapping, 'baptized')),
      lifeGroupId: lifeGroupId && lifeGroupId > 0 ? lifeGroupId : null,
    };

    if (dryRun) {
      if (existing) updated++;
      else created++;
      continue;
    }

    try {
      if (existing) {
        // Only update non-null incoming values
        const update: any = {};
        for (const [k, v] of Object.entries(data)) {
          if (v !== null && v !== undefined && v !== '') (update as any)[k] = v;
        }
        await prisma.person.update({ where: { id: existing.id }, data: update });
        updated++;
      } else {
        await prisma.person.create({ data: { ...data, status: 'Member', dateJoined: new Date() } });
        created++;
      }
    } catch (e: any) {
      conflicts.push({ row: i + 1, reason: e?.message ?? 'Unknown', name: fullName });
    }
  }

  return NextResponse.json({ created, updated, skipped, conflicts });
}
