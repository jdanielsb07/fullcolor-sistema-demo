import type { ProductoCatalogo } from '@/types'
import { crearId } from './ids'
import { formatoMoneda } from './formato'
import { redondear } from './precios'

// Reglas del catálogo de productos (pantalla Productos). El cálculo de precios vive en `cotizador.ts`.

/** Producto en blanco para "Agregar producto": una sola variante "Estándar" y sin acabados. */
export const productoVacio = (areaId: string): ProductoCatalogo => ({
  id: crearId('prd'),
  nombre: '',
  areaId,
  modo: 'pieza',
  precio: 0,
  tamanos: [{ id: crearId('tam'), nombre: 'Estándar', factor: 1 }],
  acabados: [],
  activo: true,
})

const normalizar = (texto: string) => texto.trim().toLowerCase()

/**
 * Revisa un producto antes de guardarlo. Devuelve la lista de problemas (vacía = se puede guardar).
 * Sin precio, sin variantes o con factores en cero, el cotizador daría precios absurdos.
 */
export const validarProducto = (producto: ProductoCatalogo, productos: ProductoCatalogo[]): string[] => {
  const errores: string[] = []
  const nombre = normalizar(producto.nombre)
  if (!nombre) errores.push('Escribe el nombre del producto.')
  else if (productos.some((p) => p.id !== producto.id && normalizar(p.nombre) === nombre)) {
    errores.push(`Ya existe un producto llamado "${producto.nombre.trim()}".`)
  }
  if (!(producto.precio > 0)) errores.push('El precio base debe ser mayor a $0.')
  if (producto.tamanos.length === 0) errores.push('Agrega al menos un tamaño o material.')
  if (producto.tamanos.some((t) => !t.nombre.trim())) errores.push('Hay un tamaño o material sin nombre.')
  if (producto.tamanos.some((t) => !(t.factor > 0))) errores.push('El factor de cada tamaño debe ser mayor a 0 (1 = precio base).')
  if (producto.acabados.some((a) => !a.nombre.trim())) errores.push('Hay un acabado sin nombre.')
  if (producto.acabados.some((a) => !(a.precio >= 0))) errores.push('El precio de un acabado no puede ser negativo.')
  return errores
}

/** Quita espacios sobrantes de los nombres antes de guardar. */
export const limpiarProducto = (producto: ProductoCatalogo): ProductoCatalogo => ({
  ...producto,
  nombre: producto.nombre.trim(),
  tamanos: producto.tamanos.map((t) => ({ ...t, nombre: t.nombre.trim() })),
  acabados: producto.acabados.map((a) => ({ ...a, nombre: a.nombre.trim() })),
})

/** Precio de una variante: precio base × factor. */
export const precioVariante = (producto: ProductoCatalogo, factor: number) => redondear(producto.precio * factor)

/** Rango de precios de lista sin acabados: "$120.00 – $180.00" o un solo precio. */
export const rangoPrecios = (producto: ProductoCatalogo) => {
  const precios = producto.tamanos.map((t) => precioVariante(producto, t.factor))
  if (precios.length === 0) return formatoMoneda(producto.precio)
  const min = Math.min(...precios)
  const max = Math.max(...precios)
  return min === max ? formatoMoneda(min) : `${formatoMoneda(min)} – ${formatoMoneda(max)}`
}

/** Qué cambió, en palabras, para la bitácora: "precio de $120.00 a $130.00, 1 acabado nuevo". */
export const describirCambiosProducto = (antes: ProductoCatalogo, despues: ProductoCatalogo): string => {
  const cambios: string[] = []
  if (antes.nombre !== despues.nombre) cambios.push(`nombre a "${despues.nombre}"`)
  if (antes.precio !== despues.precio) cambios.push(`precio base de ${formatoMoneda(antes.precio)} a ${formatoMoneda(despues.precio)}`)
  if (antes.modo !== despues.modo) cambios.push('forma de cobro')
  if (antes.areaId !== despues.areaId) cambios.push('área')
  if (JSON.stringify(antes.tamanos) !== JSON.stringify(despues.tamanos)) cambios.push('tamaños / materiales')
  if (JSON.stringify(antes.acabados) !== JSON.stringify(despues.acabados)) cambios.push('acabados')
  if (antes.activo !== despues.activo) cambios.push(despues.activo ? 'lo reactivó' : 'lo pausó')
  return cambios.length > 0 ? cambios.join(', ') : 'sin cambios'
}
