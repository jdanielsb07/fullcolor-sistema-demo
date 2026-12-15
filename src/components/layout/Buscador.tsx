'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ClipboardList, Search, UserRound } from 'lucide-react'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { pedidoVisiblePara } from '@/lib/permisos'
import { nombreEstado } from '@/lib/flujo'
import { useClickFuera } from '@/hooks/useClickFuera'
import { cn } from '@/lib/cn'

const MAXIMO = 8

/** Quita acentos y mayúsculas para comparar: "Güero" ≈ "guero". */
const normalizar = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Buscador de la barra superior: pedidos (folio, cliente, producto) y clientes, según permisos. */
export const Buscador = () => {
  const router = useRouter()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { pedidos, clientes } = useDemo((s) => s.datos)
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useClickFuera(ref, abierto, cerrar)

  const t = normalizar(texto.trim())
  const resultados =
    t.length < 2
      ? []
      : [
          ...(puedo('clientes')
            ? clientes
                .filter((c) => normalizar(`${c.nombre} ${c.contacto}`).includes(t))
                .map((c) => ({ id: c.id, icono: UserRound, titulo: c.nombre, detalle: `Cliente · ${c.contacto}`, ruta: `/clientes/${c.id}` }))
            : []),
          ...pedidos
            .filter((p) => pedidoVisiblePara(p, usuario, rol))
            .filter((p) => normalizar(`${p.folio} ${porId(clientes, p.clienteId)?.nombre ?? ''} ${p.items.map((i) => i.descripcion).join(' ')}`).includes(t))
            .sort((a, b) => Number(a.fechaCierre !== null) - Number(b.fechaCierre !== null))
            .map((p) => ({
              id: p.id,
              icono: ClipboardList,
              titulo: `${p.folio} · ${porId(clientes, p.clienteId)?.nombre ?? ''}`,
              detalle: `${p.fechaCierre ? 'Entregado' : nombreEstado(p.estado)} · ${p.items[0]?.descripcion ?? ''}`,
              ruta: `/pedidos/${p.id}`,
            })),
        ].slice(0, MAXIMO)

  const ir = (ruta: string) => {
    router.push(ruta)
    setTexto('')
    setAbierto(false)
  }

  return (
    <div ref={ref} className="relative max-w-md flex-1">
      <label className="relative flex items-center">
        <span className="sr-only">Buscar</span>
        <Search className="pointer-events-none absolute left-2.5 size-4 text-texto-tenue" />
        <input
          type="search"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAbierto(true)
            setActivo(0)
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActivo((i) => Math.min(i + 1, resultados.length - 1))
            if (e.key === 'ArrowUp') setActivo((i) => Math.max(i - 1, 0))
            if (e.key === 'Enter' && resultados[activo]) ir(resultados[activo].ruta)
          }}
          placeholder="Buscar pedido, folio o cliente…"
          className="h-10 w-full rounded-xl border border-borde bg-superficie pr-2.5 pl-10 text-sm outline-none placeholder:text-texto-tenue focus:border-azul focus:bg-white focus:ring-2 focus:ring-azul/15"
        />
      </label>

      {abierto && t.length >= 2 && (
        <div className="absolute top-full right-0 left-0 z-40 mt-1.5 rounded-xl border border-borde bg-white p-1.5 shadow-flotante">
          {resultados.length === 0 ? (
            <p className="px-2.5 py-5 text-center text-sm text-texto-suave">Sin resultados para “{texto.trim()}”.</p>
          ) : (
            <ul>
              {resultados.map((r, i) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActivo(i)}
                    onClick={() => ir(r.ruta)}
                    className={cn('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left', i === activo && 'bg-superficie')}
                  >
                    <r.icono className="size-4 shrink-0 text-texto-tenue" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{r.titulo}</span>
                      <span className="block truncate text-xs text-texto-suave">{r.detalle}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
