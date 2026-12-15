'use client'

import Link from 'next/link'
import { CalendarClock, Lock, RotateCcw, Users } from 'lucide-react'
import type { Area, Cliente, Pedido, Usuario } from '@/types'
import { diasHasta } from '@/lib/fechas'
import { formatoFechaCorta, formatoMoneda } from '@/lib/formato'
import { anticipoRegistrado, saldoPedido } from '@/lib/precios'
import { esAtrasado } from '@/lib/panel'
import { cn } from '@/lib/cn'
import { Avatar } from '@/components/ui/Avatar'
import { Insignia } from '@/components/ui/Insignia'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { IconoCanal } from './InsigniaEstado'

/** Fecha de entrega en palabras: "Hoy", "Mañana", "Hace 2 días" o "16 dic". */
export const textoEntrega = (iso: string) => {
  const d = diasHasta(iso)
  if (d === 0) return 'Hoy'
  if (d === 1) return 'Mañana'
  if (d < 0) return `Atrasado ${-d} ${d === -1 ? 'día' : 'días'}`
  return formatoFechaCorta(iso)
}

/** Tarjeta del tablero: folio, cliente, producto, área, responsable, entrega y saldo. */
export const TarjetaPedido = ({
  pedido,
  cliente,
  area,
  responsable,
  verMontos,
  exento,
  arrastrable,
  alArrastrar,
}: {
  pedido: Pedido
  cliente: Cliente | undefined
  area: Area | undefined
  responsable: Usuario | undefined
  verMontos: boolean
  exento: boolean
  arrastrable: boolean
  alArrastrar: (id: string | null) => void
}) => {
  const atrasado = esAtrasado(pedido)
  const sinAnticipo = pedido.estado === 'anticipo' && anticipoRegistrado(pedido) === 0 && !exento
  const sinAprobacion = pedido.estado === 'aprobacion' && pedido.aprobacion === null
  const producto = pedido.items[0]

  return (
    <Link
      href={`/pedidos/${pedido.id}`}
      draggable={arrastrable}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', pedido.id)
        e.dataTransfer.effectAllowed = 'move'
        alArrastrar(pedido.id)
      }}
      onDragEnd={() => alArrastrar(null)}
      className={cn(
        'block rounded-xl border bg-white p-2.5 shadow-suave transition hover:border-azul/40 hover:shadow-flotante',
        atrasado ? 'border-peligro/40' : 'border-borde',
        arrastrable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      <div className="flex items-center justify-between gap-2.5">
        <span className="font-titulo flex items-center gap-1.5 text-sm font-bold">
          {pedido.folio}
          <IconoCanal canal={pedido.canal} className="text-texto-tenue" />
        </span>
        {area && <Insignia>{area.corto}</Insignia>}
      </div>

      <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold">
        {cliente && <InsigniaNivel nivel={cliente.nivel} soloIcono />}
        <span className="truncate">{cliente?.nombre ?? 'Cliente'}</span>
      </p>
      <p className="mt-0.5 line-clamp-2 text-xs text-texto-suave">
        {producto?.descripcion}
        {pedido.items.length > 1 && ` y ${pedido.items.length - 1} más`}
      </p>

      {(sinAnticipo || sinAprobacion || pedido.rechazos > 0 || exento) && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {sinAnticipo && <Insignia tono="peligro"><Lock /> Sin anticipo</Insignia>}
          {sinAprobacion && <Insignia tono="alerta"><Lock /> Sin aprobación</Insignia>}
          {pedido.rechazos > 0 && pedido.estado === 'archivos' && <Insignia tono="alerta"><RotateCcw /> Corrección</Insignia>}
          {exento && pedido.estado === 'anticipo' && <Insignia tono="lima">Exento de anticipo</Insignia>}
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2.5 border-t border-borde pt-2.5 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 text-texto-suave">
          {responsable ? (
            <>
              <Avatar nombre={responsable.nombre} tamano="sm" className="size-5 text-[0.5rem]" />
              <span className="truncate">{responsable.nombre.split(' ')[0]}</span>
            </>
          ) : (
            <>
              <Users className="size-3.5" /> Área completa
            </>
          )}
        </span>
        <span className={cn('flex shrink-0 items-center gap-1 font-semibold', atrasado ? 'text-peligro' : 'text-texto-suave')}>
          <CalendarClock className="size-3.5" />
          {pedido.estado === 'investigacion' && pedido.fechaRespuesta ? `Resp. ${formatoFechaCorta(pedido.fechaRespuesta)}` : textoEntrega(pedido.fechaEntrega)}
        </span>
      </div>
      {verMontos && (
        <p className="numeros mt-1.5 text-right text-xs text-texto-suave">
          Saldo <b className="text-texto">{formatoMoneda(saldoPedido(pedido))}</b>
        </p>
      )}
    </Link>
  )
}
