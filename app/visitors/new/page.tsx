import Link from 'next/link';
import { ArrowLeft, UserPlus } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { createVisitor } from '@/lib/actions/visitors';

export default function NewVisitorPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <Link href="/visitors" className="inline-flex items-center gap-1 text-sm text-navy-500 hover:text-navy-800"><ArrowLeft size={16}/> Back</Link>
      <PageHeader icon={<UserPlus size={22} />} title="Welcome a new guest" subtitle="Capture just enough info to follow up well." />

      <form action={createVisitor} className="card p-6 space-y-4">
        <Field label="Full name" required><input name="fullName" required className="input" placeholder="Visitor's name" /></Field>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Gender">
            <select name="gender" className="select">
              <option value="">—</option>
              <option value="F">Female</option>
              <option value="M">Male</option>
            </select>
          </Field>
          <Field label="First visit">
            <input name="firstVisit" type="date" className="input" defaultValue={new Date().toISOString().substring(0,10)} />
          </Field>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Phone"><input name="phone" placeholder="07XX XXX XXX" className="input" /></Field>
          <Field label="Email"><input name="email" type="email" className="input" /></Field>
        </div>
        <Field label="Area / suburb"><input name="residentialArea" placeholder="e.g. Mbezi Beach" className="input" /></Field>

        <div className="grid md:grid-cols-2 gap-4">
          <Field label="How did they hear about us?">
            <select name="source" className="select">
              <option>Friend</option>
              <option>Family</option>
              <option>Social Media</option>
              <option>Website</option>
              <option>Outreach</option>
              <option>Event</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Invited by"><input name="invitedBy" placeholder="(optional)" className="input" /></Field>
        </div>

        <Field label="Notes">
          <textarea name="notes" rows={3} className="textarea" placeholder="Any prayer requests, follow-up info, family details…" />
        </Field>

        <div className="flex gap-3 pt-2">
          <button className="btn-sand btn-lg">Save guest</button>
          <Link href="/visitors" className="btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label className="label">{label}{required && <span className="text-red-500 ml-0.5">*</span>}</label>
      {children}
    </div>
  );
}
