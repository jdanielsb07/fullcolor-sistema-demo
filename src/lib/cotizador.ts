import type { ProductoCatalogo } from '@/types'
import { ESCALAS_VOLUMEN } from '@/data/catalogo'
import { anticipoRequerido, redondear } from './precios'

// Cotizador automático: tipo de producto + tamaño + cantidad + acabados → precio.
// Orden del cálculo (igual al que se haría a mano en mostrador):
//   1. Precio de lista por unidad: (precio base × factor de tamaño + acabados) × m² si se cobra por metro.
//   2. Descuento por volumen según la cantidad.
//   3. Descuento del nivel del cliente.

export type LineaCotizacion = {
  id: string
  productoId: string
  tamanoId: string
  /** Solo para productos por m²: medidas de cada pieza, en metros. */
  ancho: number
  alto: number
  cantidad: number
  acabados: string[]
  descripcion: string
}

export type LineaCalculada = {
  /** Precio de lista de UNA pieza / millar, sin descuentos. */
  precioLista: number
  descuentoVolumen: number
  /** Precio final de una pieza, con descuento por volumen y del cliente. */
  precioUnitario: number
  importeLista: number
  importe: number
}

export const descuentoPorVolumen = (cantidad: number) =>
  ESCALAS_VOLUMEN.filter((e) => cantidad >= e.desde).reduce((max, e) => Math.max(max, e.descuento), 0)

export const calcularLinea = (
  linea: LineaCotizacion,
  producto: ProductoCatalogo,
  descuentoCliente: number,
): LineaCalculada => {
  const factor = producto.tamanos.find((t) => t.id === linea.tamanoId)?.factor ?? 1
  const extras = producto.acabados.filter((a) => linea.acabados.includes(a.id)).reduce((s, a) => s + a.precio, 0)
  const porUnidad = producto.precio * factor + extras
  const metros = producto.modo === 'm2' ? Math.max(linea.ancho, 0) * Math.max(linea.alto, 0) : 1
  const precioLista = redondear(porUnidad * metros)

  const cantidad = Math.max(linea.cantidad, 0)
  const descuentoVolumen = descuentoPorVolumen(cantidad)
  const precioUnitario = redondear(precioLista * (1 - descuentoVolumen / 100) * (1 - descuentoCliente / 100))

  return {
    precioLista,
    descuentoVolumen,
    precioUnitario,
    importeLista: redondear(precioLista * cantidad),
    importe: redondear(precioUnitario * cantidad),
  }
}

/** Resumen de la cotización: subtotal a precio de lista, descuentos, total, anticipo y saldo. */
export const resumenCotizacion = (lineas: LineaCalculada[], porcentajeAnticipo: number) => {
  const subtotal = redondear(lineas.reduce((s, l) => s + l.importeLista, 0))
  const total = redondear(lineas.reduce((s, l) => s + l.importe, 0))
  const anticipo = anticipoRequerido(total, porcentajeAnticipo)
  return { subtotal, descuentos: redondear(subtotal - total), total, anticipo, saldo: redondear(total - anticipo) }
}

/** Texto corto de la línea para guardar en el pedido: "Lona 13 oz · 3 × 1 m · Ojillos". */
export const describirLinea = (linea: LineaCotizacion, producto: ProductoCatalogo) => {
  const partes = [producto.tamanos.find((t) => t.id === linea.tamanoId)?.nombre]
  if (producto.modo === 'm2') partes.push(`${linea.ancho} × ${linea.alto} m`)
  partes.push(...producto.acabados.filter((a) => linea.acabados.includes(a.id)).map((a) => a.nombre))
  return partes.filter(Boolean).join(' · ')
}
