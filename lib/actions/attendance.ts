'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { parseLooseDate } from '@/lib/utils';

export async function createAttendanceEvent(formData: FormData) {
  const date = parseLooseDate(String(formData.get('date') ?? '')) ?? new Date();
  const type = String(formData.get('type') ?? 'Sunday');
  const title = String(formData.get('title') ?? '').trim() || null;
  const lifeGroupId = formData.get('lifeGroupId') ? Number(formData.get('lifeGroupId')) : null;
  const ev = await prisma.attendanceEvent.create({
    data: { date, type, title, lifeGroupId },
  });
  revalidatePath('/attendance');
  return ev.id;
}

export async function togglePresent(eventId: number, personId: number, present: boolean) {
  if (present) {
    await prisma.attendanceEntry.upsert({
      where: { eventId_personId: { eventId, personId } },
      update: { checkedIn: true },
      create: { eventId, personId, checkedIn: true },
    });
  } else {
    await prisma.attendanceEntry.deleteMany({ where: { eventId, personId } });
  }
  revalidatePath(`/attendance/${eventId}`);
}

export async function bulkCheckIn(eventId: number, personIds: number[]) {
  for (const id of personIds) {
    await prisma.attendanceEntry.upsert({
      where: { eventId_personId: { eventId, personId: id } },
      update: { checkedIn: true },
      create: { eventId, personId: id, checkedIn: true },
    });
  }
  revalidatePath(`/attendance/${eventId}`);
}

export async function addWalkInVisitor(eventId: number, name: string) {
  if (!name.trim()) return;
  await prisma.attendanceEntry.create({
    data: { eventId, visitorName: name.trim(), checkedIn: true },
  });
  revalidatePath(`/attendance/${eventId}`);
}
