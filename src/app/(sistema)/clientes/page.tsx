'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Search, Settings2, Sparkles, TrendingUp, Users } from 'lucide-react'
import type { NivelCliente } from '@/types'
import { useDemo, useRolActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { esAdministrador } from '@/lib/permisos'
import { condicionesCliente } from '@/lib/precios'
import { ORDEN_NIVELES, sugerenciaNivel, textoCondicion, totalComprado } from '@/lib/clientes'
import { formatoMoneda } from '@/lib/formato'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Entrada } from '@/components/ui/Campo'
import { Pestanas } from '@/components/ui/Pestanas'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { Insignia } from '@/components/ui/Insignia'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { ModalNiveles } from '@/components/clientes/ModalesCliente'

export default function ClientesPage() {
  const rol = useRolActual()
  const puedo = usePuede()
  const { clientes, pedidos, niveles } = useDemo((s) => s.datos)
  const [texto, setTexto] = useState('')
  const [nivel, setNivel] = useState<NivelCliente | 'todos'>('todos')
  const [configurar, setConfigurar] = useState(false)

  const verMontos = puedo('clientes', 'verMontos')
  const filas = clientes
    .map((c) => ({
      cliente: c,
      cond: condicionesCliente(c, niveles),
      total: totalComprado(c.id, pedidos),
      numPedidos: pedidos.filter((p) => p.clienteId === c.id).length,
      sugerencia: sugerenciaNivel(c, pedidos),
    }))
    .filter(({ cliente: c }) => nivel === 'todos' || c.nivel === nivel)
    .filter(({ cliente: c }) => {
      const t = texto.trim().toLowerCase()
      return !t || `${c.nombre} ${c.contacto} ${c.telefono}`.toLowerCase().includes(t)
    })
    .sort((a, b) => b.total - a.total)

  const conteo = (n: NivelCliente) => clientes.filter((c) => c.nivel === n).length

  return (
    <>
      <EncabezadoPagina
        titulo="Clientes"
        descripcion="Cada cliente tiene un nivel que define su precio y su condición de pago."
        acciones={
          esAdministrador(rol) && (
            <Boton variante="secundario" onClick={() => setConfigurar(true)}>
              <Settings2 /> Beneficios por nivel
            </Boton>
          )
        }
      />

      <div className="mb-5 grid gap-5 md:grid-cols-3">
        {ORDEN_NIVELES.map((n) => (
          <Tarjeta key={n} className="p-5">
            <div className="flex items-center justify-between">
              <InsigniaNivel nivel={n} className="text-sm" />
              <span className="font-titulo text-2xl font-extrabold">{conteo(n)}</span>
            </div>
            <p className="mt-1 text-xs text-texto-suave">{niveles[n].descripcion}</p>
            <p className="mt-1.5 text-sm font-semibold">{textoCondicion(niveles[n].descuento, niveles[n].anticipo)}</p>
          </Tarjeta>
        ))}
      </div>

      <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
        <Pestanas
          valor={nivel}
          alCambiar={setNivel}
          opciones={[{ id: 'todos', nombre: 'Todos', cuenta: clientes.length }, ...ORDEN_NIVELES.map((n) => ({ id: n, nombre: niveles[n].nombre, cuenta: conteo(n) }))]}
        />
        <label className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-2.5 size-4 text-texto-tenue" />
          <Entrada className="pl-10" placeholder="Buscar cliente o contacto…" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar cliente" />
        </label>
      </div>

      <Tarjeta className="overflow-x-auto">
        {filas.length === 0 ? (
          <EstadoVacio icono={Users} titulo="Sin clientes con ese filtro" />
        ) : (
          <table className="w-full text-sm">
            <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
              <tr className="border-b border-borde">
                <th className="px-5 py-2.5 font-semibold">Cliente</th>
                <th className="px-2.5 py-2.5 font-semibold">Contacto</th>
                <th className="px-2.5 py-2.5 font-semibold">Nivel</th>
                <th className="px-2.5 py-2.5 font-semibold">Condición de pago</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Pedidos</th>
                {verMontos && <th className="px-5 py-2.5 text-right font-semibold">Total comprado</th>}
              </tr>
            </thead>
            <tbody>
              {filas.map(({ cliente: c, cond, total, numPedidos, sugerencia }) => (
                <tr key={c.id} className="border-b border-borde last:border-0 hover:bg-superficie/60">
                  <td className="px-5 py-2.5">
                    <Link href={`/clientes/${c.id}`} className="font-semibold hover:text-azul">{c.nombre}</Link>
                    <p className="text-xs text-texto-suave capitalize">{c.tipo} · {c.ciudad}</p>
                  </td>
                  <td className="px-2.5 py-2.5">
                    <p>{c.contacto}</p>
                    <p className="text-xs text-texto-suave">{c.telefono}</p>
                  </td>
                  <td className="px-2.5 py-2.5">
                    <div className="flex flex-col items-start gap-1">
                      <InsigniaNivel nivel={c.nivel} />
                      {sugerencia && (
                        <Insignia tono="azul"><TrendingUp /> Podría subir</Insignia>
                      )}
                    </div>
                  </td>
                  <td className="px-2.5 py-2.5">
                    <span className="flex items-center gap-1">
                      {textoCondicion(cond.descuento, cond.anticipo)}
                      {cond.tieneExcepcion && (
                        <span title="Condición especial por encima de su nivel"><Sparkles className="size-4 text-alerta" /></span>
                      )}
                    </span>
                  </td>
                  <td className="numeros px-2.5 py-2.5 text-right">{numPedidos}</td>
                  {verMontos && <td className="numeros px-5 py-2.5 text-right font-semibold">{formatoMoneda(total)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Tarjeta>

      {configurar && <ModalNiveles alCerrar={() => setConfigurar(false)} />}
    </>
  )
}
