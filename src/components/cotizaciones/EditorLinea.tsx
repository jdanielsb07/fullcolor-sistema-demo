'use client'

import { Trash2 } from 'lucide-react'
import type { ProductoCatalogo } from '@/types'
import { UNIDAD_MODO } from '@/data/catalogo'
import { calcularLinea, type LineaCotizacion } from '@/lib/cotizador'
import { formatoMoneda } from '@/lib/formato'
import { Campo, Casilla, Entrada, Selector } from '@/components/ui/Campo'
import { Insignia } from '@/components/ui/Insignia'
import { Tarjeta } from '@/components/ui/Tarjeta'

/** Una línea del cotizador: producto, tamaño, medidas, cantidad y acabados, con su precio calculado. */
export const EditorLinea = ({
  catalogo,
  producto,
  linea,
  numero,
  descuentoCliente,
  alCambiar,
  alQuitar,
}: {
  /** Productos que se pueden elegir (los activos). */
  catalogo: ProductoCatalogo[]
  producto: ProductoCatalogo
  linea: LineaCotizacion
  numero: number
  descuentoCliente: number
  alCambiar: (cambios: Partial<LineaCotizacion>) => void
  alQuitar?: () => void
}) => {
  const calc = calcularLinea(linea, producto, descuentoCliente)
  const unidad = UNIDAD_MODO[producto.modo]

  return (
    <Tarjeta className="p-5">
      <div className="mb-2.5 flex items-center justify-between gap-2.5">
        <span className="font-titulo text-sm font-bold text-texto-suave uppercase">Producto {numero}</span>
        {alQuitar && (
          <button type="button" onClick={alQuitar} aria-label="Quitar producto" className="rounded-md p-1.5 text-texto-tenue hover:bg-peligro-suave hover:text-peligro">
            <Trash2 className="size-4" />
          </button>
        )}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <Campo etiqueta="Tipo de producto">
          <Selector
            value={producto.id}
            onChange={(e) => {
              const nuevo = catalogo.find((p) => p.id === e.target.value) ?? producto
              alCambiar({ productoId: nuevo.id, tamanoId: nuevo.tamanos[0]?.id ?? '', acabados: [] })
            }}
          >
            {/* Si el producto se pausó a media cotización, se sigue mostrando en su línea. */}
            {(catalogo.some((p) => p.id === producto.id) ? catalogo : [producto, ...catalogo]).map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </Selector>
        </Campo>
        <Campo etiqueta={producto.modo === 'm2' ? 'Material' : 'Tamaño'}>
          <Selector value={linea.tamanoId} onChange={(e) => alCambiar({ tamanoId: e.target.value })}>
            {producto.tamanos.map((t) => (
              <option key={t.id} value={t.id}>{t.nombre}</option>
            ))}
          </Selector>
        </Campo>
        {producto.modo === 'm2' && (
          <>
            <Campo etiqueta="Ancho (m)">
              <Entrada type="number" min={0.1} step={0.1} value={linea.ancho} onChange={(e) => alCambiar({ ancho: Number(e.target.value) })} />
            </Campo>
            <Campo etiqueta="Alto (m)">
              <Entrada type="number" min={0.1} step={0.1} value={linea.alto} onChange={(e) => alCambiar({ alto: Number(e.target.value) })} />
            </Campo>
          </>
        )}
        <Campo etiqueta={`Cantidad (${unidad.cantidad})`}>
          <Entrada type="number" min={1} step={1} value={linea.cantidad} onChange={(e) => alCambiar({ cantidad: Math.max(0, Math.round(Number(e.target.value))) })} />
        </Campo>
        <Campo etiqueta="Descripción para el cliente">
          <Entrada placeholder="Ej. Lona para fachada con logo" value={linea.descripcion} onChange={(e) => alCambiar({ descripcion: e.target.value })} />
        </Campo>
      </div>

      {producto.acabados.length > 0 && (
        <fieldset className="mt-2.5">
          <legend className="mb-1.5 text-xs font-semibold text-texto-suave">Acabados</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5">
            {producto.acabados.map((a) => (
              <Casilla
                key={a.id}
                checked={linea.acabados.includes(a.id)}
                onChange={() =>
                  alCambiar({ acabados: linea.acabados.includes(a.id) ? linea.acabados.filter((x) => x !== a.id) : [...linea.acabados, a.id] })
                }
                etiqueta={
                  <span>
                    {a.nombre} <span className="text-texto-tenue">+{formatoMoneda(a.precio)}/{unidad.precio}</span>
                  </span>
                }
              />
            ))}
          </div>
        </fieldset>
      )}

      <div className="numeros mt-5 flex flex-wrap items-center justify-end gap-x-5 gap-y-1.5 border-t border-borde pt-2.5 text-sm">
        {calc.descuentoVolumen > 0 && <Insignia tono="azul">−{calc.descuentoVolumen}% por volumen</Insignia>}
        <span className="text-texto-suave">
          Lista {formatoMoneda(calc.precioLista)} · Cliente <b className="text-texto">{formatoMoneda(calc.precioUnitario)}</b> c/u
        </span>
        <span className="font-titulo text-lg font-bold">{formatoMoneda(calc.importe)}</span>
      </div>
    </Tarjeta>
  )
}
