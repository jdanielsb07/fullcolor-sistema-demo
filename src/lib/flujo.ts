import type { EstadoPedido } from '@/types'

// Flujo del pedido: 9 pasos en orden + el estado aparte "En investigación".
// Es la fuente de verdad del orden; el tablero, el detalle y los candados leen de aquí.

export type PasoFlujo = {
  id: EstadoPedido
  numero: number | null
  nombre: string
  descripcion: string
}

export const PASOS_FLUJO: PasoFlujo[] = [
  { id: 'recepcion', numero: 1, nombre: 'Recepción', descripcion: 'Llega por mostrador o WhatsApp.' },
  { id: 'cotizacion', numero: 2, nombre: 'Cotización', descripcion: 'Queda registrado quién la hizo.' },
  { id: 'anticipo', numero: 3, nombre: 'Anticipo', descripcion: 'Según la condición del cliente.' },
  { id: 'archivos', numero: 4, nombre: 'Archivos / diseño', descripcion: 'Diseño completo o solo preparación.' },
  { id: 'aprobacion', numero: 5, nombre: 'Aprobación', descripcion: 'El cliente aprueba con evidencia.' },
  { id: 'produccion', numero: 6, nombre: 'Producción', descripcion: 'En su área: impresión, DTF o láser.' },
  { id: 'empaque', numero: 7, nombre: 'Empaque', descripcion: 'Se empaca y revisa.' },
  { id: 'aviso', numero: 8, nombre: 'Aviso al cliente', descripcion: 'Mensaje automático de "listo".' },
  { id: 'entrega', numero: 9, nombre: 'Entrega y liquidación', descripcion: 'Se cobra el saldo.' },
]

export const PASO_INVESTIGACION: PasoFlujo = {
  id: 'investigacion',
  numero: null,
  nombre: 'En investigación',
  descripcion: 'Producto que no manejamos; a cargo de quien cotizó, con fecha de respuesta.',
}

export const nombreEstado = (estado: EstadoPedido) =>
  estado === 'investigacion'
    ? PASO_INVESTIGACION.nombre
    : (PASOS_FLUJO.find((p) => p.id === estado)?.nombre ?? estado)

/** Siguiente paso del flujo, o `null` si ya está en el último. */
export const siguienteEstado = (estado: EstadoPedido): EstadoPedido | null => {
  if (estado === 'investigacion') return 'cotizacion'
  const i = PASOS_FLUJO.findIndex((p) => p.id === estado)
  return PASOS_FLUJO[i + 1]?.id ?? null
}
