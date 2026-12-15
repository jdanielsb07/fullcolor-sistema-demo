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

/** Pasos en los que el pedido está "en el taller": es lo que ve Producción. */
export const ESTADOS_PRODUCCION: EstadoPedido[] = ['produccion', 'empaque']

/** Columnas del tablero: los 9 pasos y al final "En investigación". */
export const COLUMNAS_TABLERO: PasoFlujo[] = [...PASOS_FLUJO, PASO_INVESTIGACION]

export const pasoDe = (estado: EstadoPedido): PasoFlujo =>
  COLUMNAS_TABLERO.find((p) => p.id === estado) ?? PASO_INVESTIGACION

/* ------------------------------------------------------------------ */
/* Candados del flujo                                                  */
/* ------------------------------------------------------------------ */

export type ResultadoCambio =
  | { ok: true }
  | {
      ok: false
      /** `true` = lo frena uno de los dos candados del negocio (se muestra con candado). */
      candado: boolean
      titulo: string
      mensaje: string
    }

/** Lo que el flujo necesita saber del pedido para decidir. */
export type DatosCambio = {
  estado: EstadoPedido
  /** Monto de anticipo ya registrado. */
  anticipo: number
  /** El cliente no paga anticipo (por su nivel o por una excepción). */
  exentoAnticipo: boolean
  tieneAprobacion: boolean
}

/**
 * ¿Se puede mover el pedido de su estado actual a `destino`?
 * Aquí viven los DOS CANDADOS del negocio:
 *  1. Sin anticipo no se empieza: de Anticipo no pasa a Archivos sin anticipo (salvo exentos).
 *  2. Sin aprobación no se produce: no entra a Producción sin evidencia de aprobación.
 * Movimientos permitidos: avanzar un paso; regresar de Aprobación a Archivos ("no, se corrige");
 * mandar a investigación desde Recepción o Cotización; y salir de investigación a Cotización.
 */
export const validarCambioEstado = (p: DatosCambio, destino: EstadoPedido): ResultadoCambio => {
  if (destino === p.estado) return { ok: false, candado: false, titulo: 'Sin cambios', mensaje: 'El pedido ya está en ese paso.' }

  const esSiguiente = siguienteEstado(p.estado) === destino
  const esRechazo = p.estado === 'aprobacion' && destino === 'archivos'
  const aInvestigacion = destino === 'investigacion' && (p.estado === 'recepcion' || p.estado === 'cotizacion')

  if (!esSiguiente && !esRechazo && !aInvestigacion) {
    return {
      ok: false,
      candado: false,
      titulo: 'Ese paso no sigue',
      mensaje: `De "${nombreEstado(p.estado)}" no se puede pasar a "${nombreEstado(destino)}". Los pedidos avanzan un paso a la vez.`,
    }
  }

  if (p.estado === 'anticipo' && destino === 'archivos' && p.anticipo <= 0 && !p.exentoAnticipo) {
    return {
      ok: false,
      candado: true,
      titulo: 'Sin anticipo no se empieza',
      mensaje: 'Registra el anticipo del cliente antes de pasar a Archivos. Solo los clientes exentos pasan directo.',
    }
  }

  if (destino === 'produccion' && !p.tieneAprobacion) {
    return {
      ok: false,
      candado: true,
      titulo: 'Sin aprobación no se produce',
      mensaje: 'Adjunta la evidencia de que el cliente aprobó (captura de WhatsApp o link) antes de mandar a Producción.',
    }
  }

  return { ok: true }
}

/** Texto del botón para avanzar desde un estado (ej. "Pasar a Empaque"). */
export const textoAvanzar = (estado: EstadoPedido): string => {
  if (estado === 'entrega') return 'Entregar y liquidar'
  if (estado === 'investigacion') return 'Ya se puede cotizar'
  const sig = siguienteEstado(estado)
  return sig ? `Pasar a ${nombreEstado(sig)}` : 'Avanzar'
}
