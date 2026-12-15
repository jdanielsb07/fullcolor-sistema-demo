import type { Cliente, ConfigNiveles, Pedido } from '@/types'
import { diasHasta, esHoy } from './fechas'
import { anticipoRegistrado, condicionesCliente, redondear } from './precios'

// Cálculos del panel de Inicio y de los avisos. Funciones puras: reciben los datos y devuelven números.

export const esActivo = (p: Pedido) => p.fechaCierre === null

/** Atrasado: activo, con fecha de entrega vencida y que no está en investigación. */
export const esAtrasado = (p: Pedido) => esActivo(p) && p.estado !== 'investigacion' && diasHasta(p.fechaEntrega) < 0

export const seEntregaHoy = (p: Pedido) => esActivo(p) && p.estado !== 'investigacion' && esHoy(p.fechaEntrega)

/** Detenido en el paso de Anticipo porque el cliente no ha pagado (y no está exento). */
export const esperaAnticipo = (p: Pedido, clientes: Cliente[], niveles: ConfigNiveles) => {
  if (!esActivo(p) || p.estado !== 'anticipo' || anticipoRegistrado(p) > 0) return false
  const cliente = clientes.find((c) => c.id === p.clienteId)
  return !cliente || condicionesCliente(cliente, niveles).anticipo > 0
}

export const esperaAprobacion = (p: Pedido) => esActivo(p) && p.estado === 'aprobacion' && p.aprobacion === null

/**
 * Ventas cobradas entre dos días relativos a hoy (ej. -6 a 0 = últimos 7 días):
 * suma de anticipos y liquidaciones recibidos. Es dinero que ya entró, no solo cotizado.
 */
export const ventasEntre = (pedidos: Pedido[], desdeDias: number, hastaDias = 0) =>
  redondear(
    pedidos
      .flatMap((p) => p.pagos)
      .filter((pago) => {
        const d = diasHasta(pago.fecha)
        return d >= desdeDias && d <= hastaDias
      })
      .reduce((s, pago) => s + pago.monto, 0),
  )

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** Ventas por semana de las últimas `semanas`, de la más antigua a la actual. */
export const ventasPorSemana = (pedidos: Pedido[], semanas = 12) =>
  Array.from({ length: semanas }, (_, i) => {
    const hasta = -7 * (semanas - 1 - i)
    const desde = hasta - 6
    const inicio = new Date()
    inicio.setDate(inicio.getDate() + desde)
    return {
      semana: i === semanas - 1 ? 'Esta' : `${inicio.getDate()} ${MESES[inicio.getMonth()]}`,
      ventas: ventasEntre(pedidos, desde, hasta),
    }
  })

/** Filtro de fecha de entrega del tablero y de producción. */
export const cumpleFiltroFecha = (p: Pedido, filtro: 'todas' | 'atrasados' | 'hoy' | 'semana') => {
  if (filtro === 'todas') return true
  if (filtro === 'atrasados') return esAtrasado(p)
  if (filtro === 'hoy') return seEntregaHoy(p)
  const d = diasHasta(p.fechaEntrega)
  return d >= 0 && d <= 7
}

/** Orden de trabajo: primero los atrasados y luego por fecha de entrega. */
export const porFechaEntrega = (a: Pedido, b: Pedido) => new Date(a.fechaEntrega).getTime() - new Date(b.fechaEntrega).getTime()
