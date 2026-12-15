/** Solicitud de compra: un operador pide un insumo y Compras la aprueba o la rechaza. */
export type EstadoSolicitud = 'pendiente' | 'aprobada' | 'rechazada'

export type SolicitudCompra = {
  id: string
  folio: string
  /** Quién la pidió. */
  usuarioId: string
  areaId: string | null
  insumo: string
  cantidad: number
  unidad: string
  motivo: string
  urgente: boolean
  fecha: string
  estado: EstadoSolicitud
  /** Quién la aprobó o rechazó, y cuándo. */
  resueltaPorId: string | null
  fechaResolucion: string | null
  nota: string
}
