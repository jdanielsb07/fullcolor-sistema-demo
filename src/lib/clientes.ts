import type { Cliente, ConfigNiveles, NivelCliente, Pedido } from '@/types'
import { REGLAS_SUGERENCIA } from '@/data/niveles'
import { diasHasta } from './fechas'
import { redondear } from './precios'

/** Pedidos del cliente (activos y cerrados), del más reciente al más antiguo. */
export const pedidosDeCliente = (clienteId: string, pedidos: Pedido[]) =>
  pedidos
    .filter((p) => p.clienteId === clienteId)
    .sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime())

/** Total comprado: suma de pedidos ya cerrados (entregados y liquidados). */
export const totalComprado = (clienteId: string, pedidos: Pedido[]) =>
  redondear(pedidos.filter((p) => p.clienteId === clienteId && p.fechaCierre !== null).reduce((s, p) => s + p.total, 0))

export type SugerenciaNivel = { hacia: NivelCliente; pedidos: number; dias: number }

/**
 * ¿Conviene subir de nivel a este cliente? Solo SUGIERE: la decisión es del administrador.
 * Ej.: "Este cliente podría subir a Frecuente (8 pedidos en 3 meses)".
 */
export const sugerenciaNivel = (cliente: Cliente, pedidos: Pedido[]): SugerenciaNivel | null => {
  const regla = REGLAS_SUGERENCIA.find((r) => r.desde === cliente.nivel)
  if (!regla) return null
  const recientes = pedidos.filter((p) => p.clienteId === cliente.id && diasHasta(p.fechaCreacion) >= -regla.dias).length
  return recientes >= regla.pedidos ? { hacia: regla.hacia, pedidos: recientes, dias: regla.dias } : null
}

/** "3 meses" a partir de 90 días, para los textos. */
export const textoPeriodo = (dias: number) => (dias % 30 === 0 ? `${dias / 30} meses` : `${dias} días`)

/** Condición de pago en palabras: "Anticipo del 30% · 10% de descuento". */
export const textoCondicion = (descuento: number, anticipo: number) =>
  [anticipo === 0 ? 'Sin anticipo' : `Anticipo del ${anticipo}%`, descuento > 0 ? `${descuento}% de descuento` : 'Precio normal'].join(' · ')

export const ORDEN_NIVELES: NivelCliente[] = ['general', 'frecuente', 'preferente']

export const nombreNivel = (nivel: NivelCliente, niveles: ConfigNiveles) => niveles[nivel].nombre
