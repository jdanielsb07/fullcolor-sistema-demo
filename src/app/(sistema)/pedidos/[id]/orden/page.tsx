'use client'

import Image from 'next/image'
import { useParams } from 'next/navigation'
import { ArrowLeft, Printer } from 'lucide-react'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { pedidoVisiblePara } from '@/lib/permisos'
import { nombreEstado } from '@/lib/flujo'
import { formatoFecha, formatoFechaHora, formatoNumero } from '@/lib/formato'
import { Boton, BotonLink } from '@/components/ui/Boton'

/**
 * Orden de trabajo imprimible. A propósito NO lleva precios: es la hoja que va al taller.
 * Al imprimir, el marco (barras) se oculta con la clase `no-imprimir`.
 */
export default function OrdenTrabajoPage() {
  const { id } = useParams<{ id: string }>()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const { pedidos, clientes, usuarios, areas } = useDemo((s) => s.datos)
  const pedido = porId(pedidos, id)

  if (!pedido || !pedidoVisiblePara(pedido, usuario, rol)) {
    return <p className="text-sm text-texto-suave">No se puede mostrar esta orden.</p>
  }

  const cliente = porId(clientes, pedido.clienteId)
  const area = porId(areas, pedido.areaId)
  const responsable = porId(usuarios, pedido.responsableId)

  return (
    <>
      <div className="no-imprimir mb-5 flex justify-between gap-2.5">
        <BotonLink href={`/pedidos/${pedido.id}`} variante="secundario"><ArrowLeft /> Volver al pedido</BotonLink>
        <Boton onClick={() => window.print()}><Printer /> Imprimir</Boton>
      </div>

      <article className="mx-auto max-w-3xl rounded-xl border border-borde bg-white p-10 shadow-suave print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-5 border-b-2 border-negro pb-5">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.webp" alt="FullColor" width={44} height={50} />
            <div>
              <p className="font-titulo text-xl font-black">ORDEN DE TRABAJO</p>
              <p className="text-xs text-texto-suave">FullColor Impresos y Promocionales</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-titulo text-3xl font-black">{pedido.folio}</p>
            <p className="text-xs text-texto-suave">Impresa el {formatoFechaHora(new Date().toISOString())}</p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-x-10 gap-y-2.5 py-5 text-sm sm:grid-cols-3">
          {[
            ['Cliente', cliente?.nombre ?? '—'],
            ['Contacto', cliente ? `${cliente.contacto} · ${cliente.telefono}` : '—'],
            ['Área', area?.nombre ?? pedido.areaId],
            ['Responsable', responsable?.nombre ?? 'Área completa'],
            ['Paso actual', nombreEstado(pedido.estado)],
            ['Entrega', formatoFecha(pedido.fechaEntrega)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <table className="w-full border-t border-borde text-sm">
          <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
            <tr>
              <th className="py-2.5 font-semibold">Producto y especificaciones</th>
              <th className="py-2.5 text-right font-semibold">Cantidad</th>
              <th className="w-24 py-2.5 text-center font-semibold">Listo</th>
            </tr>
          </thead>
          <tbody>
            {pedido.items.map((it) => (
              <tr key={it.id} className="border-t border-borde">
                <td className="py-2.5">
                  <p className="font-semibold">{it.producto}</p>
                  <p className="text-texto-suave">{it.descripcion}</p>
                </td>
                <td className="numeros py-2.5 text-right font-semibold">{formatoNumero(it.cantidad)}</td>
                <td className="py-2.5 text-center"><span className="inline-block size-5 rounded border-2 border-negro" /></td>
              </tr>
            ))}
          </tbody>
        </table>

        {area && (
          <section className="mt-5">
            <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Pasos del área</p>
            <ol className="mt-1.5 flex flex-wrap gap-2.5 text-sm">
              {area.pasos.map((paso, i) => (
                <li key={paso} className="flex items-center gap-1.5 rounded-lg border border-borde px-2.5 py-1.5">
                  <span className="inline-block size-4 rounded border-2 border-negro" /> {i + 1}. {paso}
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="mt-5">
          <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Notas</p>
          <p className="mt-1.5 min-h-15 rounded-lg border border-borde p-2.5 text-sm">{pedido.notas || ' '}</p>
        </section>

        <footer className="mt-10 grid grid-cols-2 gap-10 text-center text-xs text-texto-suave">
          <div className="border-t border-negro pt-1.5">Produjo</div>
          <div className="border-t border-negro pt-1.5">Revisó</div>
        </footer>
      </article>
    </>
  )
}
