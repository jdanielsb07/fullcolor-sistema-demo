'use client'

import { useCallback, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, Clock, Lock, Truck } from 'lucide-react'
import { useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { useClickFuera } from '@/hooks/useClickFuera'
import { diasHasta, esHoy } from '@/lib/fechas'
import { pedidoVisiblePara } from '@/lib/permisos'
import { anticipoRegistrado } from '@/lib/precios'
import { cn } from '@/lib/cn'

/** Campana de avisos: atrasados, detenidos por anticipo y entregas de hoy. */
export const Campana = () => {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const pedidos = useDemo((s) => s.datos.pedidos)
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useClickFuera(ref, abierto, cerrar)

  const activos = pedidos.filter((p) => p.fechaCierre === null && pedidoVisiblePara(p, usuario, rol))

  const avisos = [
    ...activos
      .filter((p) => p.estado !== 'investigacion' && diasHasta(p.fechaEntrega) < 0)
      .map((p) => ({ id: `${p.id}-a`, pedidoId: p.id, icono: Clock, tono: 'text-peligro', texto: `${p.folio} va atrasado` })),
    ...activos
      .filter((p) => p.estado === 'anticipo' && anticipoRegistrado(p) === 0 && diasHasta(p.fechaCreacion) <= -2)
      .map((p) => ({ id: `${p.id}-b`, pedidoId: p.id, icono: Lock, tono: 'text-alerta', texto: `${p.folio} sigue sin anticipo` })),
    ...activos
      .filter((p) => p.estado !== 'investigacion' && esHoy(p.fechaEntrega))
      .map((p) => ({ id: `${p.id}-c`, pedidoId: p.id, icono: Truck, tono: 'text-azul', texto: `${p.folio} se entrega hoy` })),
  ]

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-label={`Avisos (${avisos.length})`}
        className="relative flex size-10 items-center justify-center rounded-xl text-texto-suave hover:bg-superficie hover:text-texto"
      >
        <Bell className="size-5" />
        {avisos.length > 0 && (
          <span className="absolute top-1 right-1 flex min-w-4.5 items-center justify-center rounded-full bg-peligro px-1 text-[0.625rem] font-bold text-white">
            {avisos.length}
          </span>
        )}
      </button>

      {abierto && (
        <div className="absolute top-full right-0 z-40 mt-1.5 w-80 rounded-xl border border-borde bg-white p-1.5 shadow-flotante">
          <p className="px-2.5 pt-1.5 pb-1 text-[0.6875rem] font-semibold tracking-wider text-texto-tenue uppercase">Avisos</p>
          {avisos.length === 0 ? (
            <p className="px-2.5 py-5 text-center text-sm text-texto-suave">Sin avisos por ahora.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {avisos.map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/pedidos/${a.pedidoId}`}
                    onClick={cerrar}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm hover:bg-superficie"
                  >
                    <a.icono className={cn('size-4 shrink-0', a.tono)} />
                    {a.texto}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
