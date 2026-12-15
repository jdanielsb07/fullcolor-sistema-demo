'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, FilePlus2, Mail, MapPin, Phone, Sparkles, UserRound } from 'lucide-react'
import type { NivelCliente } from '@/types'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { esAdministrador, pedidoVisiblePara } from '@/lib/permisos'
import { condicionesCliente } from '@/lib/precios'
import { ORDEN_NIVELES, pedidosDeCliente, sugerenciaNivel, textoCondicion, totalComprado } from '@/lib/clientes'
import { formatoFecha, formatoMoneda } from '@/lib/formato'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton, BotonLink } from '@/components/ui/Boton'
import { Selector } from '@/components/ui/Campo'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { AvisoSugerencia } from '@/components/clientes/AvisoSugerencia'
import { ModalExcepcion } from '@/components/clientes/ModalesCliente'
import { InsigniaEstado } from '@/components/pedidos/InsigniaEstado'

export default function FichaClientePage() {
  const { id } = useParams<{ id: string }>()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { clientes, pedidos, niveles } = useDemo((s) => s.datos)
  const actualizarCliente = useDemo((s) => s.actualizarCliente)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [excepcion, setExcepcion] = useState(false)

  const cliente = porId(clientes, id)
  if (!cliente) {
    return (
      <Tarjeta>
        <EstadoVacio icono={UserRound} titulo="No encontramos ese cliente">
          <BotonLink href="/clientes" variante="secundario"><ArrowLeft /> Volver a clientes</BotonLink>
        </EstadoVacio>
      </Tarjeta>
    )
  }

  const admin = esAdministrador(rol)
  const verMontos = puedo('clientes', 'verMontos')
  const cond = condicionesCliente(cliente, niveles)
  const historial = pedidosDeCliente(cliente.id, pedidos)
  const sugerencia = sugerenciaNivel(cliente, pedidos)
  const total = totalComprado(cliente.id, pedidos)
  const cerrados = historial.filter((p) => p.fechaCierre !== null)

  const cambiarNivel = (nivel: NivelCliente) => {
    if (nivel === cliente.nivel) return
    actualizarCliente(cliente.id, { nivel })
    registrarEvento({
      tipo: 'cliente',
      descripcion: `cambió el nivel de ${cliente.nombre} de ${niveles[cliente.nivel].nombre} a ${niveles[nivel].nombre}`,
      referencia: { tipo: 'cliente', id: cliente.id, etiqueta: cliente.nombre },
    })
    mostrarAviso({ tipo: 'exito', titulo: `Nivel cambiado a ${niveles[nivel].nombre}` })
  }

  return (
    <>
      <Link href="/clientes" className="mb-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-texto-suave hover:text-azul">
        <ArrowLeft className="size-4" /> Clientes
      </Link>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="font-titulo text-3xl font-extrabold tracking-tight">{cliente.nombre}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2.5 text-sm text-texto-suave">
            <InsigniaNivel nivel={cliente.nivel} />
            <span className="capitalize">{cliente.tipo}</span>· Cliente desde {formatoFecha(cliente.clienteDesde)}
          </p>
        </div>
        {puedo('cotizaciones', 'crear') && (
          <BotonLink href="/cotizaciones/nueva"><FilePlus2 /> Nueva cotización</BotonLink>
        )}
      </div>

      {sugerencia && (
        <div className="mb-5">
          <AvisoSugerencia cliente={cliente} sugerencia={sugerencia} puedeDecidir={admin} />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5">
          <Tarjeta className="p-5">
            <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Contacto</p>
            <ul className="mt-2.5 flex flex-col gap-2.5 text-sm">
              <li className="flex items-center gap-2.5"><UserRound className="size-4 text-texto-tenue" /> {cliente.contacto}</li>
              <li className="flex items-center gap-2.5"><Phone className="size-4 text-texto-tenue" /> {cliente.telefono}</li>
              <li className="flex items-center gap-2.5"><Mail className="size-4 text-texto-tenue" /> {cliente.correo}</li>
              <li className="flex items-center gap-2.5"><MapPin className="size-4 text-texto-tenue" /> {cliente.ciudad}, Jal.</li>
            </ul>
          </Tarjeta>

          <Tarjeta className="p-5">
            <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Nivel y condición de pago</p>
            {admin ? (
              <Selector className="mt-2.5" value={cliente.nivel} onChange={(e) => cambiarNivel(e.target.value as NivelCliente)} aria-label="Nivel">
                {ORDEN_NIVELES.map((n) => (
                  <option key={n} value={n}>{niveles[n].nombre}</option>
                ))}
              </Selector>
            ) : (
              <p className="mt-2.5"><InsigniaNivel nivel={cliente.nivel} className="text-sm" /></p>
            )}
            <p className="mt-2.5 text-sm font-semibold">{textoCondicion(cond.descuento, cond.anticipo)}</p>
            {cliente.excepciones ? (
              <div className="mt-2.5 rounded-lg border border-alerta/30 bg-alerta-suave p-2.5 text-sm">
                <p className="flex items-center gap-1.5 font-semibold text-alerta"><Sparkles className="size-4" /> Condición especial</p>
                <p className="mt-0.5 text-texto-suave">{cliente.excepciones.nota || 'Sin nota.'}</p>
              </div>
            ) : (
              <p className="mt-1 text-xs text-texto-suave">Usa los beneficios de su nivel.</p>
            )}
            {admin && (
              <Boton variante="secundario" tamano="sm" className="mt-2.5" onClick={() => setExcepcion(true)}>
                <Sparkles /> {cliente.excepciones ? 'Editar condición especial' : 'Dar condición especial'}
              </Boton>
            )}
          </Tarjeta>

          <Tarjeta className="grid grid-cols-2 gap-5 p-5">
            <div>
              <p className="font-titulo text-3xl font-extrabold">{cerrados.length}</p>
              <p className="text-xs text-texto-suave">Pedidos entregados</p>
            </div>
            {verMontos && (
              <div>
                <p className="font-titulo numeros text-2xl font-extrabold">{formatoMoneda(total)}</p>
                <p className="text-xs text-texto-suave">Total comprado</p>
              </div>
            )}
          </Tarjeta>
        </div>

        <Tarjeta className="overflow-x-auto lg:col-span-2">
          <h2 className="font-titulo border-b border-borde px-5 py-2.5 text-lg font-bold">Historial de compras</h2>
          {historial.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-texto-suave">Todavía no tiene pedidos.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Folio</th>
                  <th className="px-2.5 py-2.5 font-semibold">Fecha</th>
                  <th className="px-2.5 py-2.5 font-semibold">Producto</th>
                  <th className="px-2.5 py-2.5 font-semibold">Estado</th>
                  {verMontos && <th className="px-5 py-2.5 text-right font-semibold">Total</th>}
                </tr>
              </thead>
              <tbody>
                {historial.map((p) => (
                  <tr key={p.id} className="border-t border-borde">
                    <td className="px-5 py-2.5 font-semibold">
                      {pedidoVisiblePara(p, usuario, rol) ? (
                        <Link href={`/pedidos/${p.id}`} className="text-azul hover:underline">{p.folio}</Link>
                      ) : (
                        p.folio
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 whitespace-nowrap">{formatoFecha(p.fechaCreacion)}</td>
                    <td className="max-w-64 truncate px-2.5 py-2.5">{p.items[0]?.producto}</td>
                    <td className="px-2.5 py-2.5"><InsigniaEstado estado={p.estado} cerrado={p.fechaCierre !== null} /></td>
                    {verMontos && <td className="numeros px-5 py-2.5 text-right">{formatoMoneda(p.total)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Tarjeta>
      </div>

      {excepcion && <ModalExcepcion cliente={cliente} alCerrar={() => setExcepcion(false)} />}
    </>
  )
}
