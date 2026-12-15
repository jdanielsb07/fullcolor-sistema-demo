'use client'

import { CalendarClock, RotateCcw } from 'lucide-react'
import { useDemo } from '@/store/demo'
import { diasHasta } from '@/lib/fechas'
import { formatoFecha } from '@/lib/formato'
import { Boton } from '@/components/ui/Boton'

/**
 * Los datos de ejemplo tienen fechas relativas al día en que se crearon. Si la demo se abre
 * otro día, los atrasados y las "entregas de hoy" ya no cuadran: este aviso propone reiniciar.
 */
export const AvisoDatosViejos = () => {
  const generadoEl = useDemo((s) => s.generadoEl)
  const reiniciarDemo = useDemo((s) => s.reiniciarDemo)
  if (diasHasta(generadoEl) === 0) return null

  return (
    <div className="no-imprimir mb-5 flex flex-wrap items-center gap-2.5 rounded-xl border border-alerta/30 bg-alerta-suave px-5 py-2.5 text-sm">
      <CalendarClock className="size-4 text-alerta" />
      <p className="flex-1">
        Los datos de ejemplo son del <b>{formatoFecha(generadoEl)}</b>. Reinicia la demo para que las fechas (atrasados, entregas de hoy) queden relativas a hoy.
      </p>
      <Boton variante="secundario" tamano="sm" onClick={reiniciarDemo}>
        <RotateCcw /> Reiniciar demo
      </Boton>
    </div>
  )
}
