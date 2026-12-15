'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatoMoneda } from '@/lib/formato'

type Punto = { semana: string; ventas: number }

/** Miles con "k" para el eje: 12500 → "$12.5k". */
const corto = (v: number) => (v >= 1000 ? `$${Math.round(v / 100) / 10}k` : `$${v}`)

const Globo = ({ active, payload, label }: { active?: boolean; payload?: { value?: number }[]; label?: string }) =>
  active && payload?.[0] ? (
    <div className="rounded-lg border border-borde bg-white px-2.5 py-1.5 text-sm shadow-flotante">
      <p className="text-xs text-texto-suave">{label === 'Esta' ? 'Esta semana' : `Semana del ${label}`}</p>
      <p className="numeros font-semibold">{formatoMoneda(payload[0].value ?? 0)}</p>
    </div>
  ) : null

/** Ventas por semana (una sola serie: sin leyenda, color de acción de la marca). */
export const GraficaVentas = ({ datos }: { datos: Punto[] }) => (
  <div className="h-64" role="img" aria-label="Gráfica de ventas por semana de las últimas 12 semanas">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={datos} margin={{ top: 10, right: 0, bottom: 0, left: 0 }} barCategoryGap="25%">
        <CartesianGrid vertical={false} stroke="var(--color-borde)" />
        <XAxis dataKey="semana" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-texto-suave)' }} interval={0} />
        <YAxis tickFormatter={corto} tickLine={false} axisLine={false} width={50} tick={{ fontSize: 12, fill: 'var(--color-texto-suave)' }} />
        <Tooltip content={<Globo />} cursor={{ fill: 'var(--color-azul-suave)' }} />
        <Bar dataKey="ventas" fill="var(--color-azul)" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  </div>
)
