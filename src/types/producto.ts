// Productos del catálogo: lo que el cotizador sabe cobrar.

/**
 * Cómo se cobra un producto:
 * - `m2`: por metro cuadrado (se captura ancho × alto en metros).
 * - `pieza`: por pieza, con tamaños que suben o bajan el precio.
 * - `millar`: por millar (tarjetas, volantes).
 */
export type ModoPrecio = 'm2' | 'pieza' | 'millar'

/** Variante del producto (tamaño o material). `factor` multiplica el precio base: 1.35 = 35% más caro. */
export type OpcionTamano = { id: string; nombre: string; factor: number }

export type Acabado = {
  id: string
  nombre: string
  /** Costo extra por unidad cobrada (por m², por pieza o por millar). */
  precio: number
}

export type ProductoCatalogo = {
  id: string
  nombre: string
  areaId: string
  modo: ModoPrecio
  /** Precio de lista por unidad de cobro. */
  precio: number
  tamanos: OpcionTamano[]
  acabados: Acabado[]
  /** Pausado = no aparece en el cotizador, pero se conserva (útil para temporadas). */
  activo: boolean
}
