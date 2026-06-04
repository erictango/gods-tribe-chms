'use client';

import { useState } from 'react';
import { Upload, FileSpreadsheet, ArrowRight, ArrowLeft, Check, AlertTriangle } from 'lucide-react';

type ParseResult = {
  sheet: string;
  headers: string[];
  mapping: Record<string, string>;
  fields: string[];
  rows: Record<string, any>[];
  totalRows: number;
};

type CommitResult = { created: number; updated: number; skipped: number; conflicts: { row: number; reason: string; name: string }[] };

const FIELD_LABELS: Record<string, string> = {
  fullName: 'Full name',
  gender: 'Gender',
  dob: 'Date of birth',
  address: 'Address / area',
  phone: 'Phone',
  altPhone: 'Alt. phone',
  email: 'Email',
  maritalStatus: 'Marital status',
  spouse: 'Spouse name',
  children: 'Children',
  baptized: 'Baptized?',
  previousChurch: 'Previous church',
  lifeGroup: 'Life group',
  ministry: 'Serving / ministry',
};

export default function ImportWizard() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParseResult | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [dryRun, setDryRun] = useState<CommitResult | null>(null);
  const [result, setResult] = useState<CommitResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onUpload = async () => {
    if (!file) return;
    setError(null); setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/import/parse', { method: 'POST', body: fd });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Upload failed');
      const data = (await res.json()) as ParseResult;
      setParsed(data); setMapping(data.mapping); setStep(2);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const runDry = async () => {
    if (!parsed) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/import/commit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mapping, rows: parsed.rows, dryRun: true }),
      });
      const data = (await res.json()) as CommitResult;
      setDryRun(data); setStep(3);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const runCommit = async () => {
    if (!parsed) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/import/commit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mapping, rows: parsed.rows, dryRun: false }),
      });
      const data = (await res.json()) as CommitResult;
      setResult(data); setStep(4);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <Steps step={step} />
      {error && <div className="card p-4 border-red-200 bg-red-50 text-red-700 text-sm"><AlertTriangle size={16} className="inline mr-2"/>{error}</div>}

      {step === 1 && (
        <div className="card p-8 text-center">
          <FileSpreadsheet size={56} className="mx-auto text-brick-500" />
          <h2 className="h2 mt-4 !text-2xl">Upload member spreadsheet</h2>
          <p className="muted mt-1 max-w-md mx-auto">
            Drop in an .xlsx file. We&apos;ll auto-detect the columns and let you review before saving.
          </p>
          <label className="btn-sand btn-lg mt-6 cursor-pointer">
            <Upload size={18}/> Choose file
            <input type="file" accept=".xlsx,.xls,.csv" hidden onChange={e => setFile(e.target.files?.[0] ?? null)} />
          </label>
          {file && (
            <div className="mt-4">
              <div className="muted text-sm">{file.name}</div>
              <button onClick={onUpload} disabled={loading} className="btn-primary mt-2">
                {loading ? 'Reading…' : 'Read file'} <ArrowRight size={16}/>
              </button>
            </div>
          )}
        </div>
      )}

      {step === 2 && parsed && (
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="h3">Map columns</h3>
            <p className="muted text-sm">
              We detected {parsed.headers.length} columns and {parsed.totalRows} rows in &ldquo;{parsed.sheet}&rdquo;. Confirm or adjust the mapping below.
            </p>
            <div className="mt-4 grid md:grid-cols-2 gap-3">
              {parsed.fields.map(f => (
                <div key={f} className="flex items-center gap-3">
                  <label className="w-44 text-sm font-medium text-navy-700">{FIELD_LABELS[f] ?? f}</label>
                  <select
                    value={mapping[f] ?? ''}
                    onChange={e => setMapping({ ...mapping, [f]: e.target.value })}
                    className="select !py-2 text-sm flex-1"
                  >
                    <option value="">— Ignore —</option>
                    {parsed.headers.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="h3">Preview (first 8 rows)</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-navy-50 text-navy-600 uppercase tracking-wider">
                  <tr>
                    {Object.values(mapping).filter(Boolean).map(h => (
                      <th key={h} className="px-2 py-2 text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50">
                  {parsed.rows.slice(0, 8).map((r, i) => (
                    <tr key={i}>
                      {Object.values(mapping).filter(Boolean).map(h => (
                        <td key={h} className="px-2 py-1.5 text-navy-700 truncate max-w-[200px]">{String(r[h] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setStep(1)} className="btn-ghost"><ArrowLeft size={16}/> Back</button>
            <button onClick={runDry} disabled={loading || !mapping.fullName} className="btn-primary ml-auto">
              {loading ? 'Analyzing…' : 'Preview changes'} <ArrowRight size={16}/>
            </button>
          </div>
        </div>
      )}

      {step === 3 && dryRun && (
        <div className="space-y-4">
          <div className="card p-6 text-center">
            <h3 className="h2 !text-xl">Ready to import</h3>
            <div className="mt-4 grid grid-cols-3 gap-3 max-w-2xl mx-auto">
              <Pill label="New members" value={dryRun.created} accent="gold" />
              <Pill label="Updates" value={dryRun.updated} accent="navy" />
              <Pill label="Skipped" value={dryRun.skipped} accent="soft" />
            </div>
            <p className="muted mt-4 text-sm">
              Existing records (matched by phone, email, or name) will be updated — never duplicated.
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setStep(2)} className="btn-ghost"><ArrowLeft size={16}/> Adjust mapping</button>
            <button onClick={runCommit} disabled={loading} className="btn-sand btn-lg ml-auto">
              {loading ? 'Importing…' : `Import ${dryRun.created + dryRun.updated} records`}
            </button>
          </div>
        </div>
      )}

      {step === 4 && result && (
        <div className="card p-8 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center">
            <Check size={28}/>
          </div>
          <h3 className="h2 !text-2xl mt-3">Import complete</h3>
          <p className="muted mt-1">
            {result.created} new members, {result.updated} updated, {result.skipped} skipped.
          </p>
          {result.conflicts.length > 0 && (
            <div className="mt-4 text-left max-w-xl mx-auto card-soft p-4">
              <strong>Conflicts ({result.conflicts.length}):</strong>
              <ul className="mt-2 text-sm text-navy-700 list-disc pl-5">
                {result.conflicts.slice(0, 10).map((c, i) => <li key={i}>Row {c.row} — {c.name}: {c.reason}</li>)}
              </ul>
            </div>
          )}
          <div className="mt-6 flex justify-center gap-2">
            <a href="/members" className="btn-primary">View members</a>
            <button onClick={() => { setStep(1); setFile(null); setParsed(null); setDryRun(null); setResult(null); }} className="btn-outline">
              Import another file
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Steps({ step }: { step: 1 | 2 | 3 | 4 }) {
  const labels = ['Upload', 'Map', 'Preview', 'Done'];
  return (
    <ol className="grid grid-cols-4 gap-2">
      {labels.map((label, i) => {
        const n = i + 1;
        const done = step > n;
        const active = step === n;
        return (
          <li key={label} className={`rounded-xl p-3 text-center border ${
            active ? 'bg-sand-300 text-navy-900 border-sand-300' :
            done ? 'bg-navy-700 text-white border-navy-700' :
            'bg-white border-navy-100 text-navy-500'
          }`}>
            <div className="text-[10px] uppercase tracking-wider opacity-70">Step {n}</div>
            <div className="text-sm font-semibold">{label}</div>
          </li>
        );
      })}
    </ol>
  );
}

function Pill({ label, value, accent }: { label: string; value: number; accent: 'gold' | 'navy' | 'soft' }) {
  const a = { gold: 'bg-sand-100 text-sand-800', navy: 'bg-navy-100 text-navy-700', soft: 'bg-slate-100 text-slate-700' }[accent];
  return (
    <div className={`rounded-2xl p-4 ${a}`}>
      <div className="text-3xl font-display">{value}</div>
      <div className="text-xs uppercase tracking-wider mt-1 opacity-80">{label}</div>
    </div>
  );
}
