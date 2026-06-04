import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

const FIELDS = [
  'fullName', 'gender', 'dob', 'address', 'phone', 'altPhone', 'email',
  'maritalStatus', 'spouse', 'children', 'baptized', 'previousChurch',
  'lifeGroup', 'ministry',
];

const HINTS: Record<string, string[]> = {
  fullName:        ['name', 'full name', 'fullname', 'member', 'jina'],
  gender:          ['gender', 'sex', 'm/f'],
  dob:             ['date of birth', 'dob', 'birthday', 'birth date', 'tarehe ya kuzaliwa'],
  address:         ['address', 'po box', 'residence', 'area', 'mtaa'],
  phone:           ['phone', 'cell', 'mobile', 'simu'],
  altPhone:        ['alt phone', 'second phone', 'other phone'],
  email:           ['email', 'e-mail', 'barua pepe'],
  maritalStatus:   ['marital', 'status', 'ndoa'],
  spouse:          ['spouse', 'husband', 'wife'],
  children:        ['child', 'children', 'kids', 'watoto'],
  baptized:        ['baptiz', 'water'],
  previousChurch:  ['previous church', 'former church', 'previous'],
  lifeGroup:       ['life group', 'cell group', 'group', 'kikundi'],
  ministry:        ['serving', 'ministry', 'team', 'huduma'],
};

function autoMap(headers: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const field of FIELDS) {
    for (const h of headers) {
      const lower = (h ?? '').toLowerCase();
      if (HINTS[field].some(hint => lower.includes(hint))) {
        if (!Object.values(map).includes(h)) {
          map[field] = h;
          break;
        }
      }
    }
  }
  return map;
}

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });

  const arrayBuf = await file.arrayBuffer();
  const wb = XLSX.read(arrayBuf, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, any>>(ws, { defval: null, raw: false });

  // Find the row with the most non-null values within the first few rows
  // (handles the case where the title is on row 1, headers on row 2)
  // Re-read with header=1 then find best header row.
  const raw = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, defval: null });
  let headerRowIdx = 0;
  let bestScore = 0;
  for (let i = 0; i < Math.min(5, raw.length); i++) {
    const r = raw[i] ?? [];
    const score = r.filter(v => v !== null && String(v).trim()).length;
    if (score > bestScore) { bestScore = score; headerRowIdx = i; }
  }
  const headers = (raw[headerRowIdx] ?? []).map(h => (h ?? '').toString().trim());
  const dataRows = raw.slice(headerRowIdx + 1)
    .filter(r => r.some(v => v !== null && String(v).trim()))
    .map(r => {
      const obj: Record<string, any> = {};
      headers.forEach((h, i) => { if (h) obj[h] = r[i]; });
      return obj;
    });

  return NextResponse.json({
    sheet: sheetName,
    headers,
    mapping: autoMap(headers),
    fields: FIELDS,
    rows: dataRows.slice(0, 200), // preview cap
    totalRows: dataRows.length,
  });
}
