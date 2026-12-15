'use client'

import { cn } from '@/lib/cn'

/** Pestañas sencillas: una fila de botones; la seleccionada se marca en azul. */
export const Pestanas = <T extends string>({
  opciones,
  valor,
  alCambiar,
  className,
}: {
  opciones: { id: T; nombre: string; cuenta?: number }[]
  valor: T
  alCambiar: (id: T) => void
  className?: string
}) => (
  <div role="tablist" className={cn('flex flex-wrap gap-1 rounded-xl border border-borde bg-white p-1 shadow-suave', className)}>
    {opciones.map((o) => (
      <button
        key={o.id}
        type="button"
        role="tab"
        aria-selected={o.id === valor}
        onClick={() => alCambiar(o.id)}
        className={cn(
          'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors',
          o.id === valor ? 'bg-azul text-white' : 'text-texto-suave hover:bg-superficie hover:text-texto',
        )}
      >
        {o.nombre}
        {o.cuenta !== undefined && (
          <span className={cn('rounded-full px-1.5 text-xs', o.id === valor ? 'bg-white/20' : 'bg-superficie')}>{o.cuenta}</span>
        )}
      </button>
    ))}
  </div>
)
