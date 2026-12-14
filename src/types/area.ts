export type Area = {
  id: string
  nombre: string
  /** Nombre corto para tarjetas y filtros. */
  corto: string
  /** Pasos internos del área (configurables, sin programar). */
  pasos: string[]
}

export type Maquina = {
  id: string
  nombre: string
  areaId: string
  /** Qué mide su contador: impresiones, metros, horas de láser, etc. */
  unidad: string
  contador: number
  estado: 'operando' | 'mantenimiento' | 'detenida'
}

export type TrabajoMaquila = {
  id: string
  pedidoId: string
  proveedor: string
  descripcion: string
  areaId: string
  fechaEnvio: string
  fechaRegreso: string
  estado: 'enviado' | 'en-proceso' | 'recibido'
}
