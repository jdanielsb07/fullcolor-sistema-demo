// Opciones de los filtros de fecha (tablero de pedidos y producción).
export type FiltroFecha = 'todas' | 'atrasados' | 'hoy' | 'semana'

export const FILTROS_FECHA: { id: FiltroFecha; nombre: string }[] = [
  { id: 'todas', nombre: 'Cualquier fecha' },
  { id: 'atrasados', nombre: 'Atrasados' },
  { id: 'hoy', nombre: 'Se entregan hoy' },
  { id: 'semana', nombre: 'Próximos 7 días' },
]
