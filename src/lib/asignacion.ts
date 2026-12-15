import type { EstadoPedido, Pedido, Usuario } from '@/types'

// Quién queda a cargo cuando un pedido cambia de paso. Regla provisional para la demo:
// - Archivos y Aprobación → la persona de diseño.
// - Producción → el área completa (cualquiera del área lo "toma").
// - Empaque → se queda quien produjo.
// - Lo demás (cobros, avisos, entrega, investigación) → quien cotizó.

export const AREA_DISENO = 'diseno'

export const responsableParaPaso = (
  pedido: Pick<Pedido, 'responsableId' | 'cotizadoPorId'>,
  destino: EstadoPedido,
  usuarios: Usuario[],
): string | null => {
  switch (destino) {
    case 'archivos':
    case 'aprobacion':
      return usuarios.find((u) => u.activo && u.areaId === AREA_DISENO)?.id ?? pedido.cotizadoPorId
    case 'produccion':
      return null
    case 'empaque':
      return pedido.responsableId
    default:
      return pedido.cotizadoPorId
  }
}
