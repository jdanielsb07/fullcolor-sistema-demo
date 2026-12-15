'use client'

import Link from 'next/link'
import { ArrowRight, CalendarClock, Hand, Users } from 'lucide-react'
import type { Area, Cliente, Pedido, Usuario } from '@/types'
import { textoAvanzar } from '@/lib/flujo'
import { esAtrasado } from '@/lib/panel'
import { saldoPedido } from '@/lib/precios'
import { formatoMoneda } from '@/lib/formato'
import { cn } from '@/lib/cn'
import { Boton } from '@/components/ui/Boton'
import { Avatar } from '@/components/ui/Avatar'
import { Insignia } from '@/components/ui/Insignia'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { InsigniaEstado } from './InsigniaEstado'
import { textoEntrega } from './TarjetaPedido'

/** Un trabajo en lista (Mis trabajos y Producción), con botones para tomarlo o avanzarlo. */
export const FilaTrabajo = ({
  pedido,
  cliente,
  area,
  responsable,
  verMontos,
  puedeTomar,
  puedeAvanzar,
  alTomar,
  alAvanzar,
}: {
  pedido: Pedido
  cliente: Cliente | undefined
  area: Area | undefined
  responsable?: Usuario
  verMontos: boolean
  puedeTomar: boolean
  puedeAvanzar: boolean
  alTomar: () => void
  alAvanzar: () => void
}) => {
  const atrasado = esAtrasado(pedido)
  return (
    <li
      className={cn(
        'flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-xl border bg-white p-2.5 pl-5 shadow-suave',
        atrasado ? 'border-peligro/40 border-l-4 border-l-peligro' : 'border-borde',
      )}
    >
      <div className="min-w-0 flex-1 basis-64">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={`/pedidos/${pedido.id}`} className="font-titulo font-bold hover:text-azul">{pedido.folio}</Link>
          <InsigniaEstado estado={pedido.estado} />
          {area && <Insignia>{area.corto}</Insignia>}
        </div>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold">
          {cliente && <InsigniaNivel nivel={cliente.nivel} soloIcono />}
          {cliente?.nombre}
        </p>
        <p className="truncate text-sm text-texto-suave">{pedido.items.map((i) => i.descripcion).join(' · ')}</p>
      </div>

      <div className="flex items-center gap-5 text-sm">
        <span className="flex items-center gap-1.5 text-texto-suave">
          {pedido.responsableId === null ? (
            <>
              <Users className="size-4" /> Área completa
            </>
          ) : (
            responsable && (
              <>
                <Avatar nombre={responsable.nombre} tamano="sm" className="size-5 text-[0.5rem]" /> {responsable.nombre.split(' ')[0]}
              </>
            )
          )}
        </span>
        <span className={cn('flex w-32 items-center gap-1.5 font-semibold', atrasado ? 'text-peligro' : 'text-texto-suave')}>
          <CalendarClock className="size-4" /> {textoEntrega(pedido.fechaEntrega)}
        </span>
        {verMontos && <span className="numeros w-28 text-right text-texto-suave">{formatoMoneda(saldoPedido(pedido))}</span>}
      </div>

      <div className="flex gap-1.5">
        {puedeTomar && pedido.responsableId === null && (
          <Boton variante="secundario" tamano="sm" onClick={alTomar}>
            <Hand /> Tomar trabajo
          </Boton>
        )}
        {puedeAvanzar && (
          <Boton tamano="sm" onClick={alAvanzar}>
            {textoAvanzar(pedido.estado)} <ArrowRight />
          </Boton>
        )}
      </div>
    </li>
  )
}
