import type { NivelCliente } from '@/types'
import { cn } from '@/lib/cn'

const ESTILO: Record<NivelCliente, { hex: string; texto: string }> = {
  general: { hex: 'bg-texto-tenue', texto: 'text-texto-suave' },
  frecuente: { hex: 'bg-azul', texto: 'text-azul' },
  preferente: { hex: 'bg-negro', texto: 'text-negro' },
}

const NOMBRE: Record<NivelCliente, string> = { general: 'General', frecuente: 'Frecuente', preferente: 'Preferente' }

/** Insignia del nivel del cliente con el hexágono de la marca. */
export const InsigniaNivel = ({ nivel, soloIcono = false, className }: { nivel: NivelCliente; soloIcono?: boolean; className?: string }) => (
  <span title={`Cliente ${NOMBRE[nivel]}`} className={cn('inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap', ESTILO[nivel].texto, className)}>
    <span className={cn('hexagono inline-flex size-3.5 shrink-0 items-center justify-center', ESTILO[nivel].hex)}>
      {nivel === 'preferente' && <span className="hexagono size-1.5 bg-lima" />}
    </span>
    {!soloIcono && NOMBRE[nivel]}
  </span>
)
