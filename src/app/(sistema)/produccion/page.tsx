'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Factory, Gauge, Plus, Truck } from 'lucide-react'
import type { Maquina } from '@/types'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { ESTADOS_PRODUCCION } from '@/lib/flujo'
import { areaDeAlcance, pedidoVisiblePara } from '@/lib/permisos'
import { porFechaEntrega } from '@/lib/panel'
import { formatoFechaCorta, formatoNumero } from '@/lib/formato'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Insignia, type TonoInsignia } from '@/components/ui/Insignia'
import { Pestanas } from '@/components/ui/Pestanas'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { FilaTrabajo } from '@/components/pedidos/FilaTrabajo'
import { useAccionesPedido } from '@/components/pedidos/useAccionesPedido'
import { ModalAgregarArea, ModalLectura } from '@/components/produccion/ModalesProduccion'

const ESTADO_MAQUINA: Record<Maquina['estado'], { texto: string; tono: TonoInsignia }> = {
  operando: { texto: 'Operando', tono: 'lima' },
  mantenimiento: { texto: 'Mantenimiento', tono: 'alerta' },
  detenida: { texto: 'Detenida', tono: 'peligro' },
}

const ESTADO_MAQUILA = { enviado: 'Enviado', 'en-proceso': 'En proceso', recibido: 'Recibido' } as const

/** Producción por área: pendientes, máquinas con contadores y trabajos en maquila externa. */
export default function ProduccionPage() {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { pedidos, clientes, areas, usuarios, maquinas, maquila } = useDemo((s) => s.datos)
  const { mover, tomar, puedeEditar } = useAccionesPedido()

  // Un rol limitado a un área solo ve esa pestaña.
  const misAreas = rol?.alcance === 'area' ? areas.filter((a) => a.id === areaDeAlcance(usuario, rol)) : areas
  const [elegida, setElegida] = useState(misAreas[0]?.id ?? '')
  const [agregando, setAgregando] = useState(false)
  const [lectura, setLectura] = useState<Maquina | null>(null)

  const area = misAreas.find((a) => a.id === elegida) ?? misAreas[0]
  const enTaller = (areaId: string) =>
    pedidos
      .filter((p) => p.fechaCierre === null && p.areaId === areaId && ESTADOS_PRODUCCION.includes(p.estado) && pedidoVisiblePara(p, usuario, rol))
      .sort(porFechaEntrega)

  if (!area) {
    return <EstadoVacio icono={Factory} titulo="Sin áreas de producción" />
  }

  const pendientes = enTaller(area.id)
  const sinTomar = pendientes.filter((p) => p.responsableId === null).length
  const maquinasArea = maquinas.filter((m) => m.areaId === area.id)
  const maquilaArea = maquila.filter((m) => m.areaId === area.id)

  return (
    <>
      <EncabezadoPagina
        titulo="Producción"
        descripcion="Pendientes de cada área. Los trabajos asignados al área completa los puede tomar cualquiera de ahí."
        acciones={
          puedo('produccion', 'crear') && (
            <Boton variante="secundario" onClick={() => setAgregando(true)}>
              <Plus /> Agregar área
            </Boton>
          )
        }
      />

      {misAreas.length > 1 && (
        <Pestanas
          className="mb-5 w-fit"
          valor={area.id}
          alCambiar={setElegida}
          opciones={misAreas.map((a) => ({ id: a.id, nombre: a.nombre, cuenta: enTaller(a.id).length }))}
        />
      )}

      <div className="mb-5 flex flex-wrap items-center gap-1.5 text-sm">
        <span className="mr-1 font-semibold text-texto-suave">Pasos de {area.corto}:</span>
        {area.pasos.map((p, i) => (
          <Insignia key={p}>
            {i + 1}. {p}
          </Insignia>
        ))}
      </div>

      <section className="mb-10">
        <h2 className="font-titulo mb-2.5 text-lg font-bold">
          Pendientes · {pendientes.length}
          {sinTomar > 0 && <span className="ml-2.5 text-sm font-semibold text-alerta">{sinTomar} sin tomar</span>}
        </h2>
        {pendientes.length === 0 ? (
          <Tarjeta>
            <EstadoVacio icono={Factory} titulo="Sin trabajos en el taller" descripcion="Cuando un pedido aprobado pase a Producción en esta área, aparecerá aquí." />
          </Tarjeta>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {pendientes.map((p) => (
              <FilaTrabajo
                key={p.id}
                pedido={p}
                cliente={porId(clientes, p.clienteId)}
                area={area}
                responsable={porId(usuarios, p.responsableId)}
                verMontos={puedo('produccion', 'verMontos')}
                puedeTomar={puedeEditar && (usuario.areaId === area.id || rol?.alcance === 'todos')}
                puedeAvanzar={puedeEditar}
                alTomar={() => tomar(p)}
                alAvanzar={() => mover(p)}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          <h2 className="font-titulo mb-2.5 flex items-center gap-1.5 text-lg font-bold"><Gauge className="size-5" /> Máquinas</h2>
          {maquinasArea.length === 0 ? (
            <Tarjeta className="p-5 text-sm text-texto-suave">Esta área todavía no tiene máquinas registradas.</Tarjeta>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {maquinasArea.map((m) => (
                <Tarjeta key={m.id} className="p-5">
                  <div className="flex items-start justify-between gap-2.5">
                    <p className="font-semibold">{m.nombre}</p>
                    <Insignia tono={ESTADO_MAQUINA[m.estado].tono}>{ESTADO_MAQUINA[m.estado].texto}</Insignia>
                  </div>
                  <p className="font-titulo numeros mt-2.5 text-3xl font-extrabold">{formatoNumero(m.contador)}</p>
                  <p className="text-xs text-texto-suave">{m.unidad} acumulados</p>
                  {puedo('produccion', 'editar') && (
                    <Boton variante="fantasma" tamano="sm" className="mt-1.5 -ml-2.5" onClick={() => setLectura(m)}>
                      Registrar lectura
                    </Boton>
                  )}
                </Tarjeta>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="font-titulo mb-2.5 flex items-center gap-1.5 text-lg font-bold"><Truck className="size-5" /> Maquila externa</h2>
          <Tarjeta>
            {maquilaArea.length === 0 ? (
              <p className="p-5 text-sm text-texto-suave">Sin trabajos enviados a maquila.</p>
            ) : (
              <ul>
                {maquilaArea.map((m) => {
                  const pedido = porId(pedidos, m.pedidoId)
                  return (
                    <li key={m.id} className="border-b border-borde p-5 last:border-0">
                      <div className="flex items-start justify-between gap-2.5">
                        <div>
                          <p className="font-semibold">{m.proveedor}</p>
                          <p className="text-sm text-texto-suave">{m.descripcion}</p>
                        </div>
                        <Insignia tono={m.estado === 'recibido' ? 'lima' : 'azul'}>{ESTADO_MAQUILA[m.estado]}</Insignia>
                      </div>
                      <p className="mt-1.5 text-xs text-texto-suave">
                        {pedido && pedidoVisiblePara(pedido, usuario, rol) ? (
                          <Link href={`/pedidos/${pedido.id}`} className="font-semibold text-azul hover:underline">{pedido.folio}</Link>
                        ) : (
                          pedido?.folio
                        )}{' '}
                        · Enviado {formatoFechaCorta(m.fechaEnvio)} · Regresa {formatoFechaCorta(m.fechaRegreso)}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </Tarjeta>
        </section>
      </div>

      {agregando && (
        <ModalAgregarArea
          alCerrar={() => setAgregando(false)}
          alCrear={(id) => {
            setAgregando(false)
            setElegida(id)
          }}
        />
      )}
      {lectura && <ModalLectura maquina={lectura} alCerrar={() => setLectura(null)} />}
    </>
  )
}
