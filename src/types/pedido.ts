/**
 * Los 9 pasos del flujo, en orden, más el estado aparte "investigacion".
 * El orden real y los nombres visibles viven en `lib/flujo.ts`.
 */
export type EstadoPedido =
  | 'recepcion'
  | 'cotizacion'
  | 'anticipo'
  | 'archivos'
  | 'aprobacion'
  | 'produccion'
  | 'empaque'
  | 'aviso'
  | 'entrega'
  | 'investigacion'

export type CanalPedido = 'mostrador' | 'whatsapp'

export type TipoTrabajoArchivos = 'diseno-completo' | 'solo-preparacion'

export type ItemPedido = {
  id: string
  producto: string
  descripcion: string
  cantidad: number
  /** Precio unitario ya con el descuento del cliente aplicado. */
  precioUnitario: number
}

export type Pago = {
  id: string
  tipo: 'anticipo' | 'liquidacion'
  monto: number
  fecha: string
  usuarioId: string
}

export type EvidenciaAprobacion = {
  tipo: 'captura' | 'link'
  /** Ruta de imagen (captura de WhatsApp) o link compartido. */
  url: string
  fecha: string
  usuarioId: string
}

export type Pedido = {
  id: string
  folio: string
  clienteId: string
  canal: CanalPedido
  estado: EstadoPedido
  items: ItemPedido[]
  total: number
  pagos: Pago[]
  areaId: string
  /** Persona responsable del paso actual. `null` = asignado al área completa. */
  responsableId: string | null
  /** Quién hizo la cotización (queda registrado). */
  cotizadoPorId: string
  tipoArchivos: TipoTrabajoArchivos
  aprobacion: EvidenciaAprobacion | null
  /** Veces que el cliente pidió correcciones ("no, se corrige"). */
  rechazos: number
  fechaCreacion: string
  fechaEntrega: string
  /** Solo en investigación: fecha comprometida para responder al cliente. */
  fechaRespuesta: string | null
  /** Se llena cuando el pedido se entregó y liquidó por completo. */
  fechaCierre: string | null
  notas: string
}
