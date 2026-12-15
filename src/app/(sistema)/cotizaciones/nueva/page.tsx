'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, FileText, Info, Package, Plus, Sparkles } from 'lucide-react'
import type { CanalPedido, Pedido, ProductoCatalogo, TipoTrabajoArchivos } from '@/types'
import { porId, useDemo, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { calcularLinea, describirLinea, resumenCotizacion, type LineaCotizacion } from '@/lib/cotizador'
import { condicionesCliente, redondear } from '@/lib/precios'
import { textoCondicion } from '@/lib/clientes'
import { formatoMoneda } from '@/lib/formato'
import { crearId, siguienteFolio } from '@/lib/ids'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Campo, Entrada, Selector } from '@/components/ui/Campo'
import { InsigniaNivel } from '@/components/clientes/InsigniaNivel'
import { EditorLinea } from '@/components/cotizaciones/EditorLinea'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { VistaPreviaPDF } from '@/components/cotizaciones/VistaPreviaPDF'

/** Línea nueva con el producto pedido (o el primero del catálogo activo). */
const lineaNueva = (catalogo: ProductoCatalogo[], productoId?: string): LineaCotizacion => {
  const producto = catalogo.find((p) => p.id === productoId) ?? catalogo[0]
  return { id: crearId('lin'), productoId: producto?.id ?? '', tamanoId: producto?.tamanos[0]?.id ?? '', ancho: 2, alto: 1, cantidad: 1, acabados: [], descripcion: '' }
}

/** "aaaa-mm-dd" de dentro de `dias` días, para el campo de fecha. */
const fechaCampo = (dias: number) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Cotizador: al elegir cliente se aplican SU descuento y SU anticipo (nivel o excepción);
 * cada producto se calcula con tamaño, cantidad y acabados. "Convertir en pedido" lo manda al tablero.
 */
export default function NuevaCotizacionPage() {
  const router = useRouter()
  const usuario = useUsuarioActual()
  const puedo = usePuede()
  const { clientes, niveles, pedidos, productos } = useDemo((s) => s.datos)
  // Solo los productos activos se ofrecen; se editan en la pantalla Productos.
  const catalogo = productos.filter((p) => p.activo)
  const agregarPedido = useDemo((s) => s.agregarPedido)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [clienteId, setClienteId] = useState('')
  const [lineas, setLineas] = useState<LineaCotizacion[]>(() => [lineaNueva(catalogo, 'lona')])
  const [canal, setCanal] = useState<CanalPedido>('mostrador')
  const [entrega, setEntrega] = useState(() => fechaCampo(5))
  const [tipoArchivos, setTipoArchivos] = useState<TipoTrabajoArchivos>('solo-preparacion')
  const [vistaPrevia, setVistaPrevia] = useState(false)

  const cliente = porId(clientes, clienteId)
  const cond = cliente ? condicionesCliente(cliente, niveles) : { descuento: 0, anticipo: niveles.general.anticipo, tieneExcepcion: false }
  const calculadas = lineas.flatMap((l) => {
    // Si alguien pausa o borra el producto a media cotización, la línea cae al primero disponible.
    const producto = productos.find((p) => p.id === l.productoId) ?? catalogo[0]
    if (!producto) return []
    return { linea: l, producto, calc: calcularLinea(l, producto, cond.descuento) }
  })
  const resumen = resumenCotizacion(calculadas.map((c) => c.calc), cond.anticipo)
  const valida = cliente !== undefined && calculadas.length > 0 && resumen.total > 0 && calculadas.every((c) => c.linea.cantidad > 0)
  const renglones = calculadas.map(({ linea, producto, calc }) => ({
    producto: producto.nombre,
    descripcion: [linea.descripcion, describirLinea(linea, producto)].filter(Boolean).join(' — '),
    cantidad: linea.cantidad,
    precioUnitario: calc.precioUnitario,
    importe: calc.importe,
  }))

  const cambiarLinea = (id: string, cambios: Partial<LineaCotizacion>) =>
    setLineas((ls) => ls.map((l) => (l.id === id ? { ...l, ...cambios } : l)))

  const convertir = () => {
    if (!cliente || !valida) return
    const ahora = new Date().toISOString()
    const [a, m, d] = entrega.split('-').map(Number)
    const fechaEntrega = new Date(a ?? 2026, (m ?? 1) - 1, d ?? 1, 17).toISOString()
    const folio = siguienteFolio(pedidos.map((p) => p.folio), 'FC')
    const pedido: Pedido = {
      id: `p-${folio.replace('FC-', '')}-${crearId('n').slice(-4)}`,
      folio,
      clienteId: cliente.id,
      canal,
      estado: 'anticipo',
      items: calculadas.map(({ linea, producto, calc }, i) => ({
        id: `${folio}-${i + 1}`,
        producto: producto.nombre,
        descripcion: renglones[i]?.descripcion ?? producto.nombre,
        cantidad: linea.cantidad,
        precioUnitario: calc.precioUnitario,
      })),
      total: redondear(resumen.total),
      pagos: [],
      areaId: calculadas[0]?.producto.areaId ?? 'impresion',
      responsableId: usuario.id,
      cotizadoPorId: usuario.id,
      tipoArchivos,
      aprobacion: null,
      rechazos: 0,
      fechaCreacion: ahora,
      fechaEntrega,
      fechaRespuesta: null,
      fechaCierre: null,
      notas: '',
    }
    agregarPedido(pedido)
    const ref = { tipo: 'pedido' as const, id: pedido.id, etiqueta: folio }
    registrarEvento({ tipo: 'pedido', descripcion: `registró el pedido (llegó por ${canal === 'whatsapp' ? 'WhatsApp' : 'mostrador'})`, referencia: ref })
    registrarEvento({ tipo: 'pedido', descripcion: `hizo la cotización por ${formatoMoneda(resumen.total)} y la convirtió en pedido`, referencia: ref })
    mostrarAviso({
      tipo: 'exito',
      titulo: `Pedido ${folio} creado`,
      mensaje: cond.anticipo === 0 ? 'Cliente exento de anticipo: puede pasar directo a Archivos.' : `Queda en Anticipo hasta recibir ${formatoMoneda(resumen.anticipo)}.`,
    })
    router.push(`/pedidos/${pedido.id}`)
  }

  const enviar = (medio: 'whatsapp' | 'correo') => {
    if (!cliente) return
    registrarEvento({
      tipo: 'cliente',
      descripcion: `envió una cotización por ${formatoMoneda(resumen.total)} por ${medio === 'whatsapp' ? 'WhatsApp' : 'correo'}`,
      referencia: { tipo: 'cliente', id: cliente.id, etiqueta: cliente.nombre },
    })
    mostrarAviso({
      tipo: medio === 'whatsapp' ? 'whatsapp' : 'exito',
      titulo: medio === 'whatsapp' ? 'Cotización enviada por WhatsApp' : 'Cotización enviada por correo',
      mensaje: medio === 'whatsapp' ? `PDF enviado a ${cliente.contacto} (${cliente.telefono}).` : `PDF enviado a ${cliente.correo}.`,
    })
    setVistaPrevia(false)
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Nueva cotización"
        descripcion="Elige al cliente: el sistema aplica su nivel, su precio y su condición de pago. El precio de cada producto se calcula solo."
      />

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Tarjeta className="p-5">
            <Campo etiqueta="Cliente">
              <Selector value={clienteId} onChange={(e) => setClienteId(e.target.value)} autoFocus>
                <option value="">Elige un cliente…</option>
                {[...clientes]
                  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} · {niveles[c.nivel].nombre}
                    </option>
                  ))}
              </Selector>
            </Campo>
            {cliente ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5 rounded-lg bg-superficie p-2.5 text-sm">
                <InsigniaNivel nivel={cliente.nivel} />
                <span className="text-texto-suave">·</span>
                <span className="font-semibold">{textoCondicion(cond.descuento, cond.anticipo)}</span>
                {cliente.excepciones && (
                  <span className="flex items-center gap-1 text-alerta">
                    <Sparkles className="size-4" /> Condición especial: {cliente.excepciones.nota}
                  </span>
                )}
              </div>
            ) : (
              <p className="mt-2.5 flex items-center gap-1.5 text-sm text-texto-suave">
                <Info className="size-4" /> Sin cliente se muestra el precio de lista.
              </p>
            )}
          </Tarjeta>

          {catalogo.length === 0 && (
            <Tarjeta>
              <EstadoVacio icono={Package} titulo="No hay productos activos" descripcion="Agrega o reactiva productos en la pantalla Productos para poder cotizar." />
            </Tarjeta>
          )}
          {calculadas.map(({ linea: l, producto }, i) => (
            <EditorLinea
              key={l.id}
              catalogo={catalogo}
              producto={producto}
              linea={l}
              numero={i + 1}
              descuentoCliente={cond.descuento}
              alCambiar={(c) => cambiarLinea(l.id, c)}
              alQuitar={lineas.length > 1 ? () => setLineas((ls) => ls.filter((x) => x.id !== l.id)) : undefined}
            />
          ))}
          <Boton variante="secundario" className="self-start" onClick={() => setLineas((ls) => [...ls, lineaNueva(catalogo, 'playera')])}>
            <Plus /> Agregar producto
          </Boton>
        </div>

        <Tarjeta className="sticky top-20 p-5">
          <h2 className="font-titulo text-lg font-bold">Resumen</h2>
          <dl className="numeros mt-2.5 text-sm">
            <div className="flex justify-between py-1">
              <dt className="text-texto-suave">Subtotal (precio de lista)</dt>
              <dd>{formatoMoneda(resumen.subtotal)}</dd>
            </div>
            <div className="flex justify-between py-1">
              <dt className="text-texto-suave">Descuentos (volumen y nivel)</dt>
              <dd className="text-lima-texto">−{formatoMoneda(resumen.descuentos)}</dd>
            </div>
            <div className="mt-1.5 flex items-end justify-between border-t border-borde pt-2.5">
              <dt className="font-semibold">Total</dt>
              <dd className="font-titulo text-3xl font-extrabold">{formatoMoneda(resumen.total)}</dd>
            </div>
            <div className="mt-2.5 flex justify-between rounded-lg bg-azul-suave px-2.5 py-1.5">
              <dt className="font-semibold text-azul">Anticipo requerido ({cond.anticipo}%)</dt>
              <dd className="font-bold text-azul">{cond.anticipo === 0 ? 'Exento' : formatoMoneda(resumen.anticipo)}</dd>
            </div>
            <div className="flex justify-between px-2.5 py-1.5">
              <dt className="text-texto-suave">Saldo al entregar</dt>
              <dd className="font-semibold">{formatoMoneda(resumen.saldo)}</dd>
            </div>
          </dl>

          <div className="mt-5 grid gap-2.5 border-t border-borde pt-5">
            <Campo etiqueta="Llegó por">
              <Selector value={canal} onChange={(e) => setCanal(e.target.value as CanalPedido)}>
                <option value="mostrador">Mostrador</option>
                <option value="whatsapp">WhatsApp</option>
              </Selector>
            </Campo>
            <Campo etiqueta="Archivos">
              <Selector value={tipoArchivos} onChange={(e) => setTipoArchivos(e.target.value as TipoTrabajoArchivos)}>
                <option value="solo-preparacion">El cliente trae archivo (solo preparación)</option>
                <option value="diseno-completo">Diseño completo</option>
              </Selector>
            </Campo>
            <Campo etiqueta="Fecha de entrega">
              <Entrada type="date" value={entrega} min={fechaCampo(0)} onChange={(e) => setEntrega(e.target.value)} />
            </Campo>
          </div>

          <div className="mt-5 grid gap-2.5">
            {puedo('pedidos', 'crear') && (
              <Boton disabled={!valida} onClick={convertir}>
                Convertir en pedido <ArrowRight />
              </Boton>
            )}
            <Boton variante="secundario" disabled={!valida} onClick={() => setVistaPrevia(true)}>
              <FileText /> Enviar PDF por WhatsApp / correo
            </Boton>
            {!cliente && <p className="text-center text-xs text-texto-tenue">Elige un cliente para continuar.</p>}
          </div>
        </Tarjeta>
      </div>

      {vistaPrevia && cliente && (
        <VistaPreviaPDF
          cliente={cliente}
          renglones={renglones}
          resumen={resumen}
          condicion={cond}
          fecha={new Date().toISOString()}
          atendio={usuario.nombre}
          alEnviar={enviar}
          alCerrar={() => setVistaPrevia(false)}
        />
      )}
    </>
  )
}
