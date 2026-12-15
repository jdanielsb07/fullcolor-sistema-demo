'use client'

import { useState } from 'react'
import { FilePlus2, Filter, Lock } from 'lucide-react'
import type { EstadoPedido } from '@/types'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { COLUMNAS_TABLERO } from '@/lib/flujo'
import { pedidoVisiblePara } from '@/lib/permisos'
import { cumpleFiltroFecha, porFechaEntrega } from '@/lib/panel'
import { cn } from '@/lib/cn'
import { FILTROS_FECHA, type FiltroFecha } from '@/data/filtros'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { BotonLink } from '@/components/ui/Boton'
import { Selector } from '@/components/ui/Campo'
import { TarjetaPedido } from '@/components/pedidos/TarjetaPedido'
import { useAccionesPedido } from '@/components/pedidos/useAccionesPedido'

/**
 * Tablero de pedidos: una columna por paso del flujo.
 * Las tarjetas se arrastran a otra columna; el cambio pasa por los candados de `lib/flujo.ts`,
 * así que arrastrar un pedido sin anticipo a "Archivos" muestra el aviso con candado.
 */
export default function PedidosPage() {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { pedidos, clientes, usuarios, areas } = useDemo((s) => s.datos)
  const { mover, exento, puedeEditar } = useAccionesPedido()

  const [area, setArea] = useState('todas')
  const [responsable, setResponsable] = useState('todos')
  const [fecha, setFecha] = useState<FiltroFecha>('todas')
  const [arrastrando, setArrastrando] = useState<string | null>(null)
  const [sobre, setSobre] = useState<EstadoPedido | null>(null)

  const verMontos = puedo('pedidos', 'verMontos')
  const visibles = pedidos.filter((p) => p.fechaCierre === null && pedidoVisiblePara(p, usuario, rol))
  const filtrados = visibles
    .filter((p) => area === 'todas' || p.areaId === area)
    .filter((p) => responsable === 'todos' || (responsable === 'area' ? p.responsableId === null : p.responsableId === responsable))
    .filter((p) => cumpleFiltroFecha(p, fecha))
    .sort(porFechaEntrega)

  const responsablesConTrabajo = usuarios.filter((u) => visibles.some((p) => p.responsableId === u.id))
  const hayFiltros = area !== 'todas' || responsable !== 'todos' || fecha !== 'todas'

  const soltar = (destino: EstadoPedido) => {
    const pedido = porId(pedidos, arrastrando)
    setArrastrando(null)
    setSobre(null)
    if (pedido && pedido.estado !== destino) mover(pedido, destino)
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Pedidos"
        descripcion={
          puedeEditar
            ? 'Arrastra una tarjeta a la siguiente columna para avanzarla. Los candados impiden empezar sin anticipo o producir sin aprobación.'
            : 'Tablero de pedidos por paso del flujo.'
        }
        acciones={
          puedo('cotizaciones', 'crear') && (
            <BotonLink href="/cotizaciones/nueva">
              <FilePlus2 /> Nueva cotización
            </BotonLink>
          )
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <Filter className="size-4 text-texto-tenue" />
        <Selector value={area} onChange={(e) => setArea(e.target.value)} className="w-auto" aria-label="Área">
          <option value="todas">Todas las áreas</option>
          {areas.map((a) => (
            <option key={a.id} value={a.id}>{a.nombre}</option>
          ))}
        </Selector>
        <Selector value={responsable} onChange={(e) => setResponsable(e.target.value)} className="w-auto" aria-label="Responsable">
          <option value="todos">Cualquier responsable</option>
          <option value="area">Asignados al área completa</option>
          {responsablesConTrabajo.map((u) => (
            <option key={u.id} value={u.id}>{u.nombre}</option>
          ))}
        </Selector>
        <Selector value={fecha} onChange={(e) => setFecha(e.target.value as FiltroFecha)} className="w-auto" aria-label="Fecha de entrega">
          {FILTROS_FECHA.map((f) => (
            <option key={f.id} value={f.id}>{f.nombre}</option>
          ))}
        </Selector>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              setArea('todas')
              setResponsable('todos')
              setFecha('todas')
            }}
            className="text-sm font-semibold text-azul hover:underline"
          >
            Quitar filtros
          </button>
        )}
        <span className="ml-auto text-sm text-texto-suave">
          {filtrados.length} de {visibles.length} pedidos activos
        </span>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 pb-5 lg:-mx-10 lg:px-10">
        <div className="flex gap-2.5">
          {COLUMNAS_TABLERO.map((col) => {
            const tarjetas = filtrados.filter((p) => p.estado === col.id)
            const candado = col.id === 'archivos' || col.id === 'produccion'
            return (
              <section
                key={col.id}
                aria-label={col.nombre}
                onDragOver={(e) => {
                  if (!arrastrando) return
                  e.preventDefault()
                  setSobre(col.id)
                }}
                onDragLeave={() => setSobre((s) => (s === col.id ? null : s))}
                onDrop={(e) => {
                  e.preventDefault()
                  soltar(col.id)
                }}
                className={cn(
                  'flex w-68 shrink-0 flex-col rounded-xl border p-1.5 transition-colors',
                  col.id === 'investigacion' ? 'border-dashed border-alerta/40 bg-alerta-suave/40' : 'border-transparent bg-borde/40',
                  sobre === col.id && 'border-azul bg-azul-suave',
                )}
              >
                <header className="flex items-center gap-1.5 px-1.5 pt-1 pb-2.5">
                  {col.numero && (
                    <span className="hexagono font-titulo flex size-5 items-center justify-center bg-negro text-[0.625rem] font-bold text-lima">{col.numero}</span>
                  )}
                  <h2 className="font-titulo truncate text-sm font-bold uppercase tracking-wide">{col.nombre}</h2>
                  {candado && (
                    <span title={col.id === 'archivos' ? 'Candado: sin anticipo no se empieza' : 'Candado: sin aprobación no se produce'}>
                      <Lock className="size-3.5 text-texto-tenue" />
                    </span>
                  )}
                  <span className="ml-auto rounded-full bg-white px-1.5 text-xs font-semibold text-texto-suave">{tarjetas.length}</span>
                </header>
                <div className="flex min-h-24 flex-col gap-1.5">
                  {tarjetas.map((p) => (
                    <TarjetaPedido
                      key={p.id}
                      pedido={p}
                      cliente={porId(clientes, p.clienteId)}
                      area={porId(areas, p.areaId)}
                      responsable={porId(usuarios, p.responsableId)}
                      verMontos={verMontos}
                      exento={exento(p)}
                      arrastrable={puedeEditar}
                      alArrastrar={setArrastrando}
                    />
                  ))}
                  {tarjetas.length === 0 && <p className="px-1.5 py-5 text-center text-xs text-texto-tenue">Sin pedidos</p>}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
