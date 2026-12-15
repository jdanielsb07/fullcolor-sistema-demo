import { MessageCircle, Store } from 'lucide-react'
import type { CanalPedido, EstadoPedido } from '@/types'
import { nombreEstado } from '@/lib/flujo'
import { Insignia, type TonoInsignia } from '@/components/ui/Insignia'

const TONO: Record<EstadoPedido, TonoInsignia> = {
  recepcion: 'neutro',
  cotizacion: 'neutro',
  anticipo: 'alerta',
  archivos: 'azul',
  aprobacion: 'azul',
  produccion: 'oscuro',
  empaque: 'oscuro',
  aviso: 'lima',
  entrega: 'lima',
  investigacion: 'alerta',
}

export const InsigniaEstado = ({ estado, cerrado = false }: { estado: EstadoPedido; cerrado?: boolean }) =>
  cerrado ? <Insignia tono="lima">Entregado</Insignia> : <Insignia tono={TONO[estado]}>{nombreEstado(estado)}</Insignia>

/** Ícono del canal por el que llegó el pedido. */
export const IconoCanal = ({ canal, className }: { canal: CanalPedido; className?: string }) => {
  const Icono = canal === 'whatsapp' ? MessageCircle : Store
  return (
    <span title={canal === 'whatsapp' ? 'Llegó por WhatsApp' : 'Llegó por mostrador'} className={className}>
      <Icono className="size-3.5" aria-label={canal === 'whatsapp' ? 'WhatsApp' : 'Mostrador'} />
    </span>
  )
}
