'use client';

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function AttendanceChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="#e6ebf3" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="#6b7a99" />
        <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#6b7a99" />
        <Tooltip
          contentStyle={{ borderRadius: 12, border: '1px solid #dde4f0' }}
          labelStyle={{ color: '#0b1730', fontWeight: 600 }}
        />
        <Line type="monotone" dataKey="count" stroke="#1f3866" strokeWidth={3} dot={{ fill: '#d4a83c', r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
