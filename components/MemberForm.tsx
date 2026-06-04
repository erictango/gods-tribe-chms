'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createMember, updateMember, MemberInput } from '@/lib/actions/members';

type Group = { id: number; name: string };
type Person = { id: number; fullName: string };

export default function MemberForm({
  initial, groups, overseers,
}: {
  initial?: Partial<MemberInput & { id: number }>;
  groups: Group[];
  overseers: Person[];
}) {
  const isEdit = !!initial?.id;
  const action = async (fd: FormData) => {
    if (isEdit && initial?.id) {
      await updateMember(initial.id, fd);
    } else {
      await createMember(fd);
    }
  };

  return (
    <form action={action} className="space-y-6">
      <Section title="Basic information">
        <Field label="Full name" required>
          <input name="fullName" defaultValue={initial?.fullName} required className="input" />
        </Field>
        <Field label="Gender">
          <select name="gender" defaultValue={initial?.gender ?? ''} className="select">
            <option value="">—</option>
            <option value="F">Female</option>
            <option value="M">Male</option>
          </select>
        </Field>
        <Field label="Date of birth">
          <input name="dateOfBirth" type="date" defaultValue={initial?.dateOfBirth} className="input" />
        </Field>
        <Field label="Marital status">
          <select name="maritalStatus" defaultValue={initial?.maritalStatus ?? ''} className="select">
            <option value="">—</option>
            <option>Single</option>
            <option>Married</option>
            <option>Widowed</option>
            <option>Divorced</option>
          </select>
        </Field>
        <Field label="Occupation">
          <input name="occupation" defaultValue={initial?.occupation} className="input" />
        </Field>
      </Section>

      <Section title="Contact">
        <Field label="Phone">
          <input name="phone" defaultValue={initial?.phone} placeholder="07XX XXX XXX" className="input" />
        </Field>
        <Field label="Alternative phone">
          <input name="altPhone" defaultValue={initial?.altPhone} placeholder="Optional" className="input" />
        </Field>
        <Field label="Email">
          <input name="email" type="email" defaultValue={initial?.email} className="input" />
        </Field>
        <Field label="Residential area">
          <input name="residentialArea" defaultValue={initial?.residentialArea} placeholder="e.g. Salasala" className="input" />
        </Field>
        <Field label="Address" full>
          <input name="address" defaultValue={initial?.address} placeholder="P.O. Box / street" className="input" />
        </Field>
      </Section>

      <Section title="Church">
        <Field label="Status">
          <select name="status" defaultValue={initial?.status ?? 'Member'} className="select">
            <option>Member</option>
            <option>Visitor</option>
            <option>Inactive</option>
          </select>
        </Field>
        <Field label="Spiritual stage">
          <select name="spiritualStage" defaultValue={initial?.spiritualStage ?? 'Member'} className="select">
            <option value="NewBeliever">New Believer</option>
            <option value="Member">Member</option>
            <option value="Leader">Leader</option>
            <option value="MinistryLeader">Ministry Leader</option>
            <option value="Elder">Elder</option>
          </select>
        </Field>
        <Field label="Date joined">
          <input name="dateJoined" type="date" defaultValue={initial?.dateJoined} className="input" />
        </Field>
        <Field label="Previous church">
          <input name="previousChurch" defaultValue={initial?.previousChurch} className="input" />
        </Field>
        <Field label="Life group">
          <select name="lifeGroupId" defaultValue={initial?.lifeGroupId ?? ''} className="select">
            <option value="">— None —</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </Field>
        <Field label="Pastoral oversight">
          <select name="overseerId" defaultValue={initial?.overseerId ?? ''} className="select">
            <option value="">— Unassigned —</option>
            {overseers.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
          </select>
        </Field>
        <Field label="Ministry involvement" full>
          <input name="ministry" defaultValue={initial?.ministry} placeholder="e.g. Welcome, Worship Team" className="input" />
        </Field>

        <Field label="Baptized">
          <label className="flex items-center gap-2 pt-2">
            <input type="checkbox" name="baptized" value="yes" defaultChecked={!!initial?.baptized} className="h-4 w-4 rounded border-navy-300" />
            <span className="text-navy-700">Has been baptized</span>
          </label>
        </Field>
        <Field label="Baptism date">
          <input name="baptismDate" type="date" defaultValue={initial?.baptismDate} className="input" />
        </Field>
        <Field label="Volunteer">
          <label className="flex items-center gap-2 pt-2">
            <input type="checkbox" name="volunteer" value="yes" defaultChecked={!!initial?.volunteer} className="h-4 w-4 rounded border-navy-300" />
            <span className="text-navy-700">Currently serving</span>
          </label>
        </Field>
      </Section>

      <Section title="Pastoral notes">
        <Field label="Notes" full>
          <textarea name="pastoralNotes" defaultValue={initial?.pastoralNotes} rows={4} className="textarea"
            placeholder="Care needs, prayer requests, follow-ups…" />
        </Field>
      </Section>

      <div className="flex items-center gap-3">
        <button className="btn-primary btn-lg" type="submit">{isEdit ? 'Save changes' : 'Add member'}</button>
        <Link href={isEdit ? `/members/${initial!.id}` : '/members'} className="btn-ghost">Cancel</Link>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5 md:p-6">
      <h3 className="h3 mb-4">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
        {children}
      </div>
    </div>
  );
}

function Field({ label, children, required, full }: { label: string; children: React.ReactNode; required?: boolean; full?: boolean }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}
