'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function GroupBarChart({ data }: { data: { name: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: -10 }}>
        <CartesianGrid stroke="#e6ebf3" vertical={false} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} stroke="#6b7a99" interval={0} angle={-20} textAnchor="end" height={70} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#6b7a99" />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #dde4f0' }} />
        <Bar dataKey="count" fill="#d4a83c" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
