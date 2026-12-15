import { Check, Search } from 'lucide-react'
import type { EstadoPedido } from '@/types'
import { PASOS_FLUJO, PASO_INVESTIGACION } from '@/lib/flujo'
import { cn } from '@/lib/cn'

/** Línea con los 9 pasos del flujo y el paso actual marcado. */
export const LineaPasos = ({ estado, cerrado }: { estado: EstadoPedido; cerrado: boolean }) => {
  if (estado === 'investigacion') {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-alerta/40 bg-alerta-suave px-5 py-2.5 text-sm">
        <Search className="size-4 text-alerta" />
        <span>
          <b>{PASO_INVESTIGACION.nombre}:</b> {PASO_INVESTIGACION.descripcion}
        </span>
      </div>
    )
  }

  const actual = PASOS_FLUJO.findIndex((p) => p.id === estado)
  return (
    <ol className="flex overflow-x-auto">
      {PASOS_FLUJO.map((paso, i) => {
        const hecho = cerrado || i < actual
        const esActual = !cerrado && i === actual
        return (
          <li key={paso.id} className="flex min-w-24 flex-1 flex-col items-center gap-1.5 text-center">
            <div className="flex w-full items-center">
              <span className={cn('h-0.5 flex-1', i === 0 ? 'bg-transparent' : hecho || esActual ? 'bg-lima' : 'bg-borde')} />
              <span
                className={cn(
                  'hexagono font-titulo flex size-8 shrink-0 items-center justify-center text-xs font-bold',
                  hecho && 'bg-lima text-negro',
                  esActual && 'bg-azul text-white',
                  !hecho && !esActual && 'bg-borde text-texto-suave',
                )}
                aria-current={esActual ? 'step' : undefined}
              >
                {hecho ? <Check className="size-4" /> : paso.numero}
              </span>
              <span className={cn('h-0.5 flex-1', i === PASOS_FLUJO.length - 1 ? 'bg-transparent' : hecho ? 'bg-lima' : 'bg-borde')} />
            </div>
            <span className={cn('px-1 text-xs leading-tight', esActual ? 'font-bold text-azul' : 'text-texto-suave')}>{paso.nombre}</span>
          </li>
        )
      })}
    </ol>
  )
}
