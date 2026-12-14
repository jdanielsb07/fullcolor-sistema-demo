import type { Cliente, ConfigNiveles, Pago, Pedido } from '@/types'

// Reglas de precio por nivel de cliente. El cotizador (fase 3) se apoya en estas funciones.

/** Condiciones efectivas del cliente: las de su nivel, salvo que tenga una excepción. */
export const condicionesCliente = (cliente: Cliente, niveles: ConfigNiveles) => {
  const nivel = niveles[cliente.nivel]
  return {
    descuento: cliente.excepciones?.descuento ?? nivel.descuento,
    anticipo: cliente.excepciones?.anticipo ?? nivel.anticipo,
    tieneExcepcion: cliente.excepciones !== null,
  }
}

export const redondear = (monto: number) => Math.round(monto * 100) / 100

/** Precio unitario con el descuento del cliente aplicado. */
export const precioConDescuento = (precioLista: number, descuento: number) =>
  redondear(precioLista * (1 - descuento / 100))

export const totalPagado = (pagos: Pago[]) => redondear(pagos.reduce((s, p) => s + p.monto, 0))

export const anticipoRegistrado = (pedido: Pedido) =>
  totalPagado(pedido.pagos.filter((p) => p.tipo === 'anticipo'))

export const saldoPedido = (pedido: Pedido) => redondear(pedido.total - totalPagado(pedido.pagos))

/** Anticipo que se le pide a este cliente para un total dado. */
export const anticipoRequerido = (total: number, porcentajeAnticipo: number) =>
  redondear((total * porcentajeAnticipo) / 100)
