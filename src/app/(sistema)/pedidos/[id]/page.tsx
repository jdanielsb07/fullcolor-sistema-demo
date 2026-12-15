'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Lock,
  Printer,
  RotateCcw,
  ShieldOff,
  UserCheck,
  Wallet,
} from 'lucide-react'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { pedidoVisiblePara } from '@/lib/permisos'
import { nombreEstado, textoAvanzar } from '@/lib/flujo'
import { anticipoRegistrado, condicionesCliente, saldoPedido, totalPagado } from '@/lib/precios'
import { formatoFecha, formatoFechaHora, formatoMoneda, formatoNumero } from '@/lib/formato'
import { esAtrasado } from '@/lib/panel'
import { textoCondicion } from '@/lib/clientes'
import { cn } from '@/lib/cn'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton, BotonLink } from '@/components/ui/Boton'
import { Insignia } from '@/components/ui/Insignia'
import { Avatar } from '@/components/ui/Avatar'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { IconoCanal, InsigniaEstado } from '@/components/pedidos/InsigniaEstado'
import { LineaPasos } from '@/components/pedidos/LineaPasos'
import { ListaEventos } from '@/components/pedidos/ListaEventos'
import { ModalAnticipo, ModalAprobacion, ModalReasignar } from '@/components/pedidos/ModalesPedido'
import { useAccionesPedido } from '@/components/pedidos/useAccionesPedido'
import { textoEntrega } from '@/components/pedidos/TarjetaPedido'

type ModalAbierto = 'anticipo' | 'aprobacion' | 'reasignar' | null

const Dato = ({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-5 py-1.5 text-sm">
    <span className="text-texto-suave">{etiqueta}</span>
    <span className="text-right font-medium">{children}</span>
  </div>
)

export default function DetallePedidoPage() {
  const { id } = useParams<{ id: string }>()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { pedidos, clientes, usuarios, areas, bitacora, niveles } = useDemo((s) => s.datos)
  const { mover, exento, puedeEditar, puedeCobrar } = useAccionesPedido()
  const [modal, setModal] = useState<ModalAbierto>(null)

  const pedido = porId(pedidos, id)
  if (!pedido) {
    return (
      <Tarjeta>
        <EstadoVacio icono={FileSearch} titulo="No encontramos ese pedido" descripcion="Puede que se haya borrado al reiniciar la demo.">
          <BotonLink href="/pedidos" variante="secundario"><ArrowLeft /> Volver al tablero</BotonLink>
        </EstadoVacio>
      </Tarjeta>
    )
  }
  if (!pedidoVisiblePara(pedido, usuario, rol)) {
    return (
      <Tarjeta>
        <EstadoVacio
          icono={ShieldOff}
          titulo="Este pedido no te toca"
          descripcion={`Con el rol "${rol?.nombre ?? '—'}" solo ves los pedidos de tu alcance. Así nadie se distrae con trabajos ajenos.`}
        >
          <BotonLink href="/mis-trabajos" variante="secundario">Ir a mis trabajos</BotonLink>
        </EstadoVacio>
      </Tarjeta>
    )
  }

  const verMontos = puedo('pedidos', 'verMontos')
  const cliente = porId(clientes, pedido.clienteId)
  const area = porId(areas, pedido.areaId)
  const responsable = porId(usuarios, pedido.responsableId)
  const cotizo = porId(usuarios, pedido.cotizadoPorId)
  const cerrado = pedido.fechaCierre !== null
  const atrasado = esAtrasado(pedido)
  const eventos = bitacora.filter((e) => e.referencia?.tipo === 'pedido' && e.referencia.id === pedido.id)
  const cond = cliente ? condicionesCliente(cliente, niveles) : null
  const anticipo = anticipoRegistrado(pedido)
  const esExento = exento(pedido)
  const faltaAnticipo = pedido.estado === 'anticipo' && anticipo === 0 && !esExento
  const faltaAprobacion = pedido.estado === 'aprobacion' && pedido.aprobacion === null

  return (
    <>
      <Link href="/pedidos" className="no-imprimir mb-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-texto-suave hover:text-azul">
        <ArrowLeft className="size-4" /> Tablero de pedidos
      </Link>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-titulo text-3xl font-extrabold tracking-tight">{pedido.folio}</h1>
            <InsigniaEstado estado={pedido.estado} cerrado={cerrado} />
            {atrasado && <Insignia tono="peligro">Atrasado</Insignia>}
            {pedido.rechazos > 0 && <Insignia tono="alerta"><RotateCcw /> {pedido.rechazos} corrección{pedido.rechazos > 1 ? 'es' : ''}</Insignia>}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-texto-suave">
            <IconoCanal canal={pedido.canal} /> Llegó por {pedido.canal === 'whatsapp' ? 'WhatsApp' : 'mostrador'} el {formatoFechaHora(pedido.fechaCreacion)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {puedeEditar && !cerrado && (
            <Boton variante="secundario" onClick={() => setModal('reasignar')}>
              <UserCheck /> Reasignar
            </Boton>
          )}
          <BotonLink href={`/pedidos/${pedido.id}/orden`} variante="secundario">
            <Printer /> Orden de trabajo
          </BotonLink>
          {puedeEditar && !cerrado && (
            <Boton onClick={() => mover(pedido)}>
              {textoAvanzar(pedido.estado)} <ArrowRight />
            </Boton>
          )}
        </div>
      </div>

      <Tarjeta className="mb-5 p-5">
        <LineaPasos estado={pedido.estado} cerrado={cerrado} />
      </Tarjeta>

      {/* Lo que falta para avanzar: aquí se ven los dos candados. */}
      {!cerrado && (faltaAnticipo || faltaAprobacion || pedido.estado === 'investigacion' || (pedido.estado === 'anticipo' && esExento)) && (
        <div
          className={cn(
            'mb-5 flex flex-wrap items-center gap-5 rounded-xl border p-5',
            faltaAnticipo || faltaAprobacion ? 'border-peligro/30 bg-peligro-suave' : 'border-lima bg-lima-suave',
          )}
        >
          <span className={cn('hexagono flex size-11 shrink-0 items-center justify-center', faltaAnticipo || faltaAprobacion ? 'bg-peligro text-white' : 'bg-negro text-lima')}>
            {faltaAnticipo || faltaAprobacion ? <Lock className="size-5" /> : <CheckCircle2 className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            {faltaAnticipo && (
              <>
                <p className="font-titulo text-lg font-bold">Sin anticipo no se empieza</p>
                <p className="text-sm text-texto-suave">
                  Este pedido no puede pasar a Archivos hasta registrar el anticipo
                  {verMontos && cond ? ` (${cond.anticipo}% = ${formatoMoneda((pedido.total * cond.anticipo) / 100)})` : ''}.
                </p>
              </>
            )}
            {faltaAprobacion && (
              <>
                <p className="font-titulo text-lg font-bold">Sin aprobación no se produce</p>
                <p className="text-sm text-texto-suave">Adjunta la evidencia de que el cliente aprobó el diseño antes de mandarlo a Producción.</p>
              </>
            )}
            {pedido.estado === 'anticipo' && esExento && (
              <>
                <p className="font-titulo text-lg font-bold">Cliente exento de anticipo</p>
                <p className="text-sm text-texto-suave">Por su nivel o condición especial, este pedido puede pasar directo a Archivos.</p>
              </>
            )}
            {pedido.estado === 'investigacion' && (
              <>
                <p className="font-titulo text-lg font-bold">En investigación</p>
                <p className="text-sm text-texto-suave">
                  A cargo de {cotizo?.nombre ?? 'quien cotizó'}. Hay que responder al cliente a más tardar el{' '}
                  {pedido.fechaRespuesta ? formatoFecha(pedido.fechaRespuesta) : '—'}.
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {faltaAnticipo && puedeCobrar && (
              <Boton onClick={() => setModal('anticipo')}>
                <Wallet /> Registrar anticipo
              </Boton>
            )}
            {faltaAprobacion && puedeEditar && (
              <>
                <Boton variante="secundario" onClick={() => mover(pedido, 'archivos')}>
                  <RotateCcw /> No aprobó, se corrige
                </Boton>
                <Boton onClick={() => setModal('aprobacion')}>Registrar aprobación</Boton>
              </>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Tarjeta>
            <h2 className="font-titulo border-b border-borde px-5 py-2.5 text-lg font-bold">Productos</h2>
            <table className="w-full text-sm">
              <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Producto</th>
                  <th className="px-2.5 py-2.5 text-right font-semibold">Cantidad</th>
                  {verMontos && <th className="px-2.5 py-2.5 text-right font-semibold">Precio</th>}
                  {verMontos && <th className="px-5 py-2.5 text-right font-semibold">Importe</th>}
                </tr>
              </thead>
              <tbody className="numeros">
                {pedido.items.map((it) => (
                  <tr key={it.id} className="border-t border-borde">
                    <td className="px-5 py-2.5">
                      <p className="font-semibold">{it.producto}</p>
                      <p className="text-xs text-texto-suave">{it.descripcion}</p>
                    </td>
                    <td className="px-2.5 py-2.5 text-right">{formatoNumero(it.cantidad)}</td>
                    {verMontos && <td className="px-2.5 py-2.5 text-right">{formatoMoneda(it.precioUnitario)}</td>}
                    {verMontos && <td className="px-5 py-2.5 text-right font-semibold">{formatoMoneda(it.cantidad * it.precioUnitario)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="font-titulo mb-2.5 text-lg font-bold">Evidencia de aprobación</h2>
            {pedido.aprobacion ? (
              <div className="flex flex-wrap items-start gap-5">
                {pedido.aprobacion.tipo === 'captura' ? (
                  // eslint-disable-next-line @next/next/no-img-element -- imagen local de ejemplo
                  <img src={pedido.aprobacion.url} alt="Captura de WhatsApp con la aprobación del cliente" className="max-h-60 rounded-lg border border-borde" />
                ) : (
                  <a href={pedido.aprobacion.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-semibold text-azul hover:underline">
                    <ExternalLink className="size-4" /> {pedido.aprobacion.url}
                  </a>
                )}
                <div className="text-sm">
                  <Insignia tono="lima"><CheckCircle2 /> Aprobado por el cliente</Insignia>
                  <p className="mt-1.5 text-texto-suave">
                    Registró {porId(usuarios, pedido.aprobacion.usuarioId)?.nombre ?? '—'} · {formatoFechaHora(pedido.aprobacion.fecha)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-texto-suave">
                Todavía no hay evidencia. Se adjunta en el paso de Aprobación (captura de WhatsApp o link).
              </p>
            )}
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="font-titulo mb-1.5 text-lg font-bold">Historial del pedido</h2>
            {eventos.length === 0 ? (
              <p className="text-sm text-texto-suave">Sin movimientos.</p>
            ) : (
              <ListaEventos eventos={eventos} usuarios={usuarios} verMontos={verMontos} />
            )}
          </Tarjeta>
        </div>

        <div className="flex flex-col gap-5">
          {cliente && (
            <Tarjeta className="p-5">
              <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Cliente</p>
              <Link href={puedo('clientes') ? `/clientes/${cliente.id}` : '#'} className="font-titulo mt-1 block text-xl font-bold hover:text-azul">
                {cliente.nombre}
              </Link>
              <InsigniaNivel nivel={cliente.nivel} />
              <div className="mt-2.5 border-t border-borde pt-2.5">
                <Dato etiqueta="Contacto">{cliente.contacto}</Dato>
                <Dato etiqueta="Teléfono">{cliente.telefono}</Dato>
                {verMontos && cond && <Dato etiqueta="Condición">{textoCondicion(cond.descuento, cond.anticipo)}</Dato>}
              </div>
            </Tarjeta>
          )}

          {verMontos && (
            <Tarjeta className="p-5">
              <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Montos</p>
              <div className="numeros mt-1.5">
                <Dato etiqueta="Total">{formatoMoneda(pedido.total)}</Dato>
                <Dato etiqueta="Anticipo">{anticipo > 0 ? formatoMoneda(anticipo) : esExento ? 'Exento' : 'Pendiente'}</Dato>
                <Dato etiqueta="Pagado">{formatoMoneda(totalPagado(pedido.pagos))}</Dato>
              </div>
              <div className="mt-1.5 flex items-center justify-between border-t border-borde pt-2.5">
                <span className="text-sm font-semibold">Saldo</span>
                <span className="font-titulo numeros text-2xl font-extrabold">{formatoMoneda(saldoPedido(pedido))}</span>
              </div>
              {puedeCobrar && !cerrado && anticipo === 0 && !esExento && ['recepcion', 'cotizacion'].includes(pedido.estado) && (
                <Boton variante="secundario" className="mt-2.5 w-full" onClick={() => setModal('anticipo')}>
                  <Wallet /> Registrar anticipo
                </Boton>
              )}
            </Tarjeta>
          )}

          <Tarjeta className="p-5">
            <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Trabajo</p>
            <div className="mt-1.5">
              <Dato etiqueta="Paso actual">{cerrado ? 'Entregado' : nombreEstado(pedido.estado)}</Dato>
              <Dato etiqueta="Área">{area?.nombre ?? pedido.areaId}</Dato>
              <Dato etiqueta="Responsable">
                {responsable ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Avatar nombre={responsable.nombre} tamano="sm" className="size-5 text-[0.5rem]" /> {responsable.nombre}
                  </span>
                ) : (
                  'Área completa'
                )}
              </Dato>
              <Dato etiqueta="Cotizó">{cotizo?.nombre ?? '—'}</Dato>
              <Dato etiqueta="Archivos">{pedido.tipoArchivos === 'diseno-completo' ? 'Diseño completo' : 'Solo preparación'}</Dato>
              <Dato etiqueta="Entrega">
                <span className={cn(atrasado && 'text-peligro')}>
                  {formatoFecha(pedido.fechaEntrega)}
                  {!cerrado && ` · ${textoEntrega(pedido.fechaEntrega)}`}
                </span>
              </Dato>
              {cerrado && pedido.fechaCierre && <Dato etiqueta="Entregado">{formatoFecha(pedido.fechaCierre)}</Dato>}
            </div>
            {pedido.notas && <p className="mt-2.5 rounded-lg bg-superficie p-2.5 text-sm text-texto-suave">{pedido.notas}</p>}
          </Tarjeta>
        </div>
      </div>

      {modal === 'anticipo' && <ModalAnticipo pedido={pedido} alCerrar={() => setModal(null)} />}
      {modal === 'aprobacion' && <ModalAprobacion pedido={pedido} alCerrar={() => setModal(null)} />}
      {modal === 'reasignar' && <ModalReasignar pedido={pedido} alCerrar={() => setModal(null)} />}
    </>
  )
}
