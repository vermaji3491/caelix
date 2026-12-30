'use client'

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const inr = (v: number) => `₹${(v / 100000).toFixed(1)}L`

const series = [
  { key: 'cards', name: 'Digital cards', color: 'var(--chart-1)' },
  { key: 'animated', name: 'Animated', color: 'var(--chart-2)' },
  { key: 'websites', name: 'Websites', color: 'var(--chart-3)' },
  { key: 'bespoke', name: 'Bespoke', color: 'var(--chart-4)' },
]

export function RevenueChart({ data }: { data: Record<string, number | string>[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Stacked monthly revenue by product, July to December">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <YAxis tickFormatter={inr} tickLine={false} axisLine={false} width={48} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: 'var(--secondary)' }}
            formatter={(v) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(v))}
            contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', fontSize: 12 }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} stackId="a" fill={s.color} radius={i === series.length - 1 ? [6, 6, 0, 0] : 0} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function RegionChart({ data }: { data: { region: string; orders: number }[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label="Orders by region">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="region" tickLine={false} axisLine={false} width={72} tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <Tooltip cursor={{ fill: 'var(--secondary)' }} contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', fontSize: 12 }} />
          <Bar dataKey="orders" name="Orders" fill="var(--chart-1)" radius={[0, 6, 6, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
