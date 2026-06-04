'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { normalizePhone, parseLooseDate } from '@/lib/utils';

const STAGES = [
  'NewVisitor', 'Contacted', 'Met', 'InvitedToGroup',
  'AttendingRegularly', 'MembershipCandidate', 'BecameMember',
] as const;

export async function createVisitor(formData: FormData) {
  const fullName = String(formData.get('fullName') ?? '').trim();
  if (!fullName) throw new Error('Name is required');

  const person = await prisma.person.create({
    data: {
      fullName,
      status: 'Visitor',
      spiritualStage: 'NewBeliever',
      phone: normalizePhone(String(formData.get('phone') ?? '')),
      email: String(formData.get('email') ?? '').trim() || null,
      residentialArea: String(formData.get('residentialArea') ?? '').trim() || null,
      gender: (String(formData.get('gender') ?? '') || null) as string | null,
      dateJoined: new Date(),
    },
  });

  await prisma.visitor.create({
    data: {
      personId: person.id,
      source: String(formData.get('source') ?? 'Other') || 'Other',
      invitedBy: String(formData.get('invitedBy') ?? '').trim() || null,
      firstVisit: parseLooseDate(String(formData.get('firstVisit') ?? '')) ?? new Date(),
      notes: String(formData.get('notes') ?? '').trim() || null,
      stage: 'NewVisitor',
    },
  });

  await prisma.auditLog.create({ data: { action: 'create', entity: 'Visitor', entityId: person.id, detail: fullName } });
  revalidatePath('/visitors');
  redirect(`/visitors/${person.id}`);
}

export async function advanceVisitorStage(personId: number, stage: string) {
  if (!STAGES.includes(stage as any)) throw new Error('Invalid stage');
  await prisma.visitor.update({ where: { personId }, data: { stage } });
  if (stage === 'BecameMember') {
    await prisma.person.update({
      where: { id: personId },
      data: { status: 'Member', spiritualStage: 'Member', dateJoined: new Date() },
    });
  }
  revalidatePath(`/visitors/${personId}`);
  revalidatePath('/visitors');
}

export async function addFollowUp(personId: number, formData: FormData) {
  const visitor = await prisma.visitor.findUnique({ where: { personId } });
  if (!visitor) throw new Error('Visitor not found');
  await prisma.followUp.create({
    data: {
      visitorId: visitor.id,
      assignedToId: formData.get('assignedToId') ? Number(formData.get('assignedToId')) : null,
      dueDate: parseLooseDate(String(formData.get('dueDate') ?? '')),
      attemptType: String(formData.get('attemptType') ?? '') || null,
      outcome: String(formData.get('outcome') ?? '') || null,
      notes: String(formData.get('notes') ?? '').trim() || null,
      completedAt: formData.get('completed') ? new Date() : null,
    },
  });
  revalidatePath(`/visitors/${personId}`);
}
