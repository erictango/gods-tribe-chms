'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { parseLooseDate } from '@/lib/utils';

export async function createEvent(formData: FormData) {
  const e = await prisma.churchEvent.create({
    data: {
      name: String(formData.get('name') ?? '').trim(),
      date: parseLooseDate(String(formData.get('date'))) ?? new Date(),
      category: String(formData.get('category') ?? 'Service'),
      organizer: String(formData.get('organizer') ?? '').trim() || null,
      location: String(formData.get('location') ?? '').trim() || null,
      budget: formData.get('budget') ? Number(formData.get('budget')) : null,
      notes: String(formData.get('notes') ?? '').trim() || null,
    },
  });
  revalidatePath('/events');
  redirect(`/events/${e.id}`);
}

export async function updateEventOutcome(id: number, formData: FormData) {
  await prisma.churchEvent.update({
    where: { id },
    data: {
      actualSpent: formData.get('actualSpent') ? Number(formData.get('actualSpent')) : null,
      attendance: formData.get('attendance') ? Number(formData.get('attendance')) : null,
      visitorsGenerated: formData.get('visitorsGenerated') ? Number(formData.get('visitorsGenerated')) : null,
      newMembersGenerated: formData.get('newMembersGenerated') ? Number(formData.get('newMembersGenerated')) : null,
      notes: String(formData.get('notes') ?? '').trim() || null,
    },
  });
  revalidatePath(`/events/${id}`);
}
