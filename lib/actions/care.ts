'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { parseLooseDate } from '@/lib/utils';

export async function addCareNote(formData: FormData) {
  const personId = Number(formData.get('personId'));
  if (!personId) throw new Error('Person required');
  await prisma.careNote.create({
    data: {
      personId,
      kind: String(formData.get('kind') ?? 'GeneralCare'),
      title: String(formData.get('title') ?? '').trim() || 'Care note',
      body: String(formData.get('body') ?? '').trim() || null,
      recordedBy: String(formData.get('recordedBy') ?? '').trim() || null,
      occurredOn: parseLooseDate(String(formData.get('occurredOn') ?? '')) ?? new Date(),
    },
  });
  revalidatePath('/care');
  revalidatePath(`/members/${personId}`);
}

export async function addPrayerRequest(formData: FormData) {
  const personId = formData.get('personId') ? Number(formData.get('personId')) : null;
  await prisma.prayerRequest.create({
    data: {
      personId: personId ?? undefined,
      requester: String(formData.get('requester') ?? '').trim() || null,
      title: String(formData.get('title') ?? '').trim() || 'Prayer request',
      body: String(formData.get('body') ?? '').trim() || null,
      category: String(formData.get('category') ?? '') || null,
    },
  });
  revalidatePath('/care');
}

export async function updatePrayerStatus(id: number, status: string) {
  await prisma.prayerRequest.update({
    where: { id },
    data: { status, closedAt: ['Answered', 'Closed'].includes(status) ? new Date() : null },
  });
  revalidatePath('/care');
}
