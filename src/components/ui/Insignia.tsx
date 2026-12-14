import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type TonoInsignia = 'neutro' | 'azul' | 'lima' | 'peligro' | 'alerta' | 'oscuro'

const TONOS: Record<TonoInsignia, string> = {
  neutro: 'bg-superficie text-texto-suave ring-borde',
  azul: 'bg-azul-suave text-azul ring-azul/20',
  lima: 'bg-lima-suave text-lima-texto ring-lima/40',
  peligro: 'bg-peligro-suave text-peligro ring-peligro/20',
  alerta: 'bg-alerta-suave text-alerta ring-alerta/20',
  oscuro: 'bg-negro text-lima ring-negro',
}

export const Insignia = ({ tono = 'neutro', children, className }: { tono?: TonoInsignia; children: ReactNode; className?: string }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset [&_svg]:size-3.5',
      TONOS[tono],
      className,
    )}
  >
    {children}
  </span>
)
