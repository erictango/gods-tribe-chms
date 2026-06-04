'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { normalizePhone, parseLooseDate, yesish } from '@/lib/utils';

export type MemberInput = {
  id?: number;
  fullName: string;
  gender?: string;
  dateOfBirth?: string;
  occupation?: string;
  maritalStatus?: string;
  phone?: string;
  altPhone?: string;
  email?: string;
  residentialArea?: string;
  address?: string;
  status?: string;
  spiritualStage?: string;
  dateJoined?: string;
  baptized?: string;
  baptismDate?: string;
  previousChurch?: string;
  ministry?: string;
  volunteer?: string;
  lifeGroupId?: string;
  overseerId?: string;
  pastoralNotes?: string;
};

function toData(input: MemberInput) {
  return {
    fullName: input.fullName.trim(),
    gender: input.gender || null,
    dateOfBirth: parseLooseDate(input.dateOfBirth),
    occupation: input.occupation?.trim() || null,
    maritalStatus: input.maritalStatus || null,
    phone: normalizePhone(input.phone),
    altPhone: normalizePhone(input.altPhone),
    email: input.email?.trim() || null,
    residentialArea: input.residentialArea?.trim() || null,
    address: input.address?.trim() || null,
    status: input.status || 'Member',
    spiritualStage: input.spiritualStage || 'Member',
    dateJoined: parseLooseDate(input.dateJoined),
    baptized: yesish(input.baptized),
    baptismDate: parseLooseDate(input.baptismDate),
    previousChurch: input.previousChurch?.trim() || null,
    ministry: input.ministry?.trim() || null,
    volunteer: yesish(input.volunteer),
    lifeGroupId: input.lifeGroupId ? Number(input.lifeGroupId) : null,
    overseerId: input.overseerId ? Number(input.overseerId) : null,
    pastoralNotes: input.pastoralNotes?.trim() || null,
  };
}

export async function createMember(formData: FormData) {
  const input = Object.fromEntries(formData) as unknown as MemberInput;
  if (!input.fullName?.trim()) throw new Error('Full name is required');
  const data = toData(input);
  const created = await prisma.person.create({ data });
  await prisma.auditLog.create({
    data: { action: 'create', entity: 'Person', entityId: created.id, detail: created.fullName },
  });
  revalidatePath('/members');
  redirect(`/members/${created.id}`);
}

export async function updateMember(id: number, formData: FormData) {
  const input = Object.fromEntries(formData) as unknown as MemberInput;
  if (!input.fullName?.trim()) throw new Error('Full name is required');
  const data = toData(input);
  await prisma.person.update({ where: { id }, data });
  await prisma.auditLog.create({
    data: { action: 'update', entity: 'Person', entityId: id, detail: data.fullName },
  });
  revalidatePath('/members');
  revalidatePath(`/members/${id}`);
  redirect(`/members/${id}`);
}

export async function archiveMember(id: number) {
  await prisma.person.update({ where: { id }, data: { archived: true } });
  await prisma.auditLog.create({ data: { action: 'archive', entity: 'Person', entityId: id } });
  revalidatePath('/members');
  redirect('/members');
}

export async function convertVisitorToMember(personId: number) {
  await prisma.person.update({
    where: { id: personId },
    data: { status: 'Member', dateJoined: new Date(), spiritualStage: 'Member' },
  });
  await prisma.visitor.update({
    where: { personId },
    data: { stage: 'BecameMember' },
  });
  await prisma.auditLog.create({ data: { action: 'convert', entity: 'Person', entityId: personId } });
  revalidatePath('/visitors');
  revalidatePath(`/members/${personId}`);
  redirect(`/members/${personId}`);
}
