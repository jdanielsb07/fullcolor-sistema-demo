import type { TipoEvento } from '@/types'

// Filtros de la bitácora general.
export const FILTROS_BITACORA: { id: TipoEvento | 'todos'; nombre: string }[] = [
  { id: 'todos', nombre: 'Todo' },
  { id: 'pedido', nombre: 'Pedidos' },
  { id: 'cliente', nombre: 'Clientes' },
  { id: 'rol', nombre: 'Roles y permisos' },
  { id: 'usuario', nombre: 'Personas' },
  { id: 'produccion', nombre: 'Producción' },
  { id: 'compras', nombre: 'Compras' },
  { id: 'producto', nombre: 'Productos' },
]
