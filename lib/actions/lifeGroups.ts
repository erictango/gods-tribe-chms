'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createLifeGroup(formData: FormData) {
  const name = String(formData.get('name') ?? '').trim();
  if (!name) throw new Error('Name is required');
  const created = await prisma.lifeGroup.create({
    data: {
      name,
      location: String(formData.get('location') ?? '').trim() || null,
      meetingDay: String(formData.get('meetingDay') ?? '').trim() || null,
      leaderName: String(formData.get('leaderName') ?? '').trim() || null,
      description: String(formData.get('description') ?? '').trim() || null,
    },
  });
  revalidatePath('/life-groups');
  redirect(`/life-groups/${created.id}`);
}

export async function updateLifeGroup(id: number, formData: FormData) {
  await prisma.lifeGroup.update({
    where: { id },
    data: {
      name: String(formData.get('name') ?? '').trim(),
      location: String(formData.get('location') ?? '').trim() || null,
      meetingDay: String(formData.get('meetingDay') ?? '').trim() || null,
      leaderName: String(formData.get('leaderName') ?? '').trim() || null,
      description: String(formData.get('description') ?? '').trim() || null,
    },
  });
  revalidatePath(`/life-groups/${id}`);
}
