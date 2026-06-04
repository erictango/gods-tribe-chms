'use client';

import { useTransition } from 'react';
import { advanceVisitorStage, addFollowUp } from '@/lib/actions/visitors';
import { stageLabel } from '@/lib/queries';

const STAGES = ['NewVisitor', 'Contacted', 'Met', 'InvitedToGroup', 'AttendingRegularly', 'MembershipCandidate', 'BecameMember'] as const;

export function StageProgress({ personId, current }: { personId: number; current: string }) {
  const [pending, start] = useTransition();
  const currentIdx = STAGES.indexOf(current as any);

  return (
    <div>
      <ol className="relative grid grid-cols-2 md:grid-cols-7 gap-2">
        {STAGES.map((s, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <li key={s}>
              <button
                disabled={pending}
                onClick={() => start(() => advanceVisitorStage(personId, s))}
                className={`w-full text-left rounded-2xl p-3 transition border ${
                  active ? 'bg-sand-300 text-navy-900 border-sand-300' :
                  done ? 'bg-navy-700 text-white border-navy-700' :
                  'bg-white text-navy-700 border-navy-100 hover:border-navy-300'
                }`}
              >
                <div className="text-[10px] uppercase tracking-wider opacity-70">Step {i + 1}</div>
                <div className="text-sm font-semibold mt-0.5">{stageLabel(s)}</div>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="muted text-xs mt-2">Tap a step to move this guest forward in their journey.</p>
    </div>
  );
}

export function FollowUpForm({ personId, overseers }: { personId: number; overseers: { id: number; fullName: string }[] }) {
  const action = async (fd: FormData) => addFollowUp(personId, fd);
  return (
    <form action={action} className="space-y-3">
      <div className="grid md:grid-cols-3 gap-3">
        <div>
          <label className="label">Type</label>
          <select name="attemptType" className="select">
            <option>Call</option>
            <option>WhatsApp</option>
            <option>SMS</option>
            <option>Visit</option>
          </select>
        </div>
        <div>
          <label className="label">Outcome</label>
          <select name="outcome" className="select">
            <option>Reached</option>
            <option>NoAnswer</option>
            <option>Met</option>
            <option>Declined</option>
          </select>
        </div>
        <div>
          <label className="label">Assigned to</label>
          <select name="assignedToId" className="select">
            <option value="">—</option>
            {overseers.map(o => <option key={o.id} value={o.id}>{o.fullName}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea name="notes" rows={3} className="textarea" placeholder="What was discussed, next steps…" />
      </div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="completed" value="yes" className="h-4 w-4" defaultChecked />
          Mark as completed
        </label>
        <button className="btn-primary ml-auto">Log follow-up</button>
      </div>
    </form>
  );
}
