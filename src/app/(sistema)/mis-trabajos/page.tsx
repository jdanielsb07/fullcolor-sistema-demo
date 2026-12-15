'use client'

import { AlarmClock, CalendarCheck, ListChecks, PartyPopper } from 'lucide-react'
import type { Pedido } from '@/types'
import { porId, useDemo, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { esTrabajoDe } from '@/lib/permisos'
import { esAtrasado, porFechaEntrega, seEntregaHoy } from '@/lib/panel'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { FilaTrabajo } from '@/components/pedidos/FilaTrabajo'
import { useAccionesPedido } from '@/components/pedidos/useAccionesPedido'

/** Lo que le toca a la persona: asignado a ella o a su área, ordenado por fecha de entrega. */
export default function MisTrabajosPage() {
  const usuario = useUsuarioActual()
  const puedo = usePuede()
  const { pedidos, clientes, areas, usuarios } = useDemo((s) => s.datos)
  const { mover, tomar, puedeEditar } = useAccionesPedido()

  const verMontos = puedo('mis-trabajos', 'verMontos')
  const mios = pedidos.filter((p) => esTrabajoDe(p, usuario)).sort(porFechaEntrega)
  const atrasados = mios.filter(esAtrasado)
  const hoy = mios.filter(seEntregaHoy)

  const grupos: { titulo: string; pedidos: Pedido[] }[] = [
    { titulo: 'Atrasados', pedidos: atrasados },
    { titulo: 'Para hoy', pedidos: hoy },
    { titulo: 'Próximos', pedidos: mios.filter((p) => !esAtrasado(p) && !seEntregaHoy(p)) },
  ]

  const resumen = [
    { icono: ListChecks, etiqueta: 'Trabajos activos', valor: mios.length, tono: 'bg-negro text-lima' },
    { icono: AlarmClock, etiqueta: 'Atrasados', valor: atrasados.length, tono: 'bg-peligro text-white' },
    { icono: CalendarCheck, etiqueta: 'Se entregan hoy', valor: hoy.length, tono: 'bg-azul text-white' },
  ]

  return (
    <>
      <EncabezadoPagina
        titulo={`Mis trabajos`}
        descripcion={`Hola, ${usuario.nombre.split(' ')[0]}. Esto es lo que te toca, del más urgente al más lejano.`}
      />

      <div className="mb-5 grid gap-5 sm:grid-cols-3">
        {resumen.map((r) => (
          <Tarjeta key={r.etiqueta} className="flex items-center gap-5 p-5">
            <span className={`hexagono flex size-11 items-center justify-center ${r.tono}`}>
              <r.icono className="size-5" />
            </span>
            <div>
              <p className="font-titulo text-3xl leading-none font-extrabold">{r.valor}</p>
              <p className="mt-1 text-sm text-texto-suave">{r.etiqueta}</p>
            </div>
          </Tarjeta>
        ))}
      </div>

      {mios.length === 0 ? (
        <Tarjeta>
          <EstadoVacio icono={PartyPopper} titulo="No tienes trabajos pendientes" descripcion="Cuando te asignen un pedido, o llegue uno a tu área, aparecerá aquí." />
        </Tarjeta>
      ) : (
        grupos
          .filter((g) => g.pedidos.length > 0)
          .map((g) => (
            <section key={g.titulo} className="mb-5">
              <h2 className="font-titulo mb-2.5 text-sm font-bold tracking-wide text-texto-suave uppercase">
                {g.titulo} · {g.pedidos.length}
              </h2>
              <ul className="flex flex-col gap-1.5">
                {g.pedidos.map((p) => (
                  <FilaTrabajo
                    key={p.id}
                    pedido={p}
                    cliente={porId(clientes, p.clienteId)}
                    area={porId(areas, p.areaId)}
                    responsable={porId(usuarios, p.responsableId)}
                    verMontos={verMontos}
                    puedeTomar={puedeEditar}
                    puedeAvanzar={puedeEditar}
                    alTomar={() => tomar(p)}
                    alAvanzar={() => mover(p)}
                  />
                ))}
              </ul>
            </section>
          ))
      )}
    </>
  )
}
