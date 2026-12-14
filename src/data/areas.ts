import type { Area, Maquina, TrabajoMaquila } from '@/types'
import { relativa } from '@/lib/fechas'

// Áreas de producción. Los pasos internos son de ejemplo (pendiente definirlos con el negocio).
export const AREAS_INICIALES: Area[] = [
  {
    id: 'impresion',
    nombre: 'Impresión general',
    corto: 'Impresión',
    pasos: ['Preparar archivo', 'Imprimir', 'Laminar / cortar', 'Revisión'],
  },
  {
    id: 'dtf',
    nombre: 'DTF',
    corto: 'DTF',
    pasos: ['Imprimir film', 'Curar', 'Planchar en prenda', 'Revisión'],
  },
  {
    id: 'laser',
    nombre: 'Láser (grabado y corte)',
    corto: 'Láser',
    pasos: ['Preparar vector', 'Grabar / cortar', 'Limpieza', 'Revisión'],
  },
]

export const MAQUINAS_INICIALES: Maquina[] = [
  { id: 'm-imp-1', nombre: 'Impresora láser color', areaId: 'impresion', unidad: 'impresiones', contador: 184_532, estado: 'operando' },
  { id: 'm-imp-2', nombre: 'Plotter de impresión 1.60 m', areaId: 'impresion', unidad: 'metros', contador: 12_874, estado: 'operando' },
  { id: 'm-imp-3', nombre: 'Plotter de corte', areaId: 'impresion', unidad: 'metros', contador: 6_210, estado: 'mantenimiento' },
  { id: 'm-dtf-1', nombre: 'Impresora DTF 60 cm', areaId: 'dtf', unidad: 'metros', contador: 3_948, estado: 'operando' },
  { id: 'm-dtf-2', nombre: 'Prensa térmica 40×50', areaId: 'dtf', unidad: 'planchados', contador: 21_405, estado: 'operando' },
  { id: 'm-las-1', nombre: 'Láser CO₂ 100 W', areaId: 'laser', unidad: 'horas', contador: 1_732, estado: 'operando' },
  { id: 'm-las-2', nombre: 'Láser de fibra 50 W', areaId: 'laser', unidad: 'horas', contador: 864, estado: 'operando' },
]

export const crearMaquila = (hoy: Date): TrabajoMaquila[] => [
  {
    id: 'mq-1',
    pedidoId: 'p-1223',
    proveedor: 'Litografía del Valle',
    descripcion: 'Tarjetas de presentación en offset, 10,000 pzs',
    areaId: 'impresion',
    fechaEnvio: relativa(hoy, -2, 12),
    fechaRegreso: relativa(hoy, 3, 12),
    estado: 'en-proceso',
  },
  {
    id: 'mq-2',
    pedidoId: 'p-1214',
    proveedor: 'Bordados Artesanales GDL',
    descripcion: 'Bordado de logo en 50 gorras (complemento del DTF)',
    areaId: 'dtf',
    fechaEnvio: relativa(hoy, -1, 16),
    fechaRegreso: relativa(hoy, 2, 12),
    estado: 'enviado',
  },
  {
    id: 'mq-3',
    pedidoId: 'p-1206',
    proveedor: 'Sublimados Occidente',
    descripcion: 'Termos sin grabar, 150 pzs (compra de insumo)',
    areaId: 'laser',
    fechaEnvio: relativa(hoy, -5, 10),
    fechaRegreso: relativa(hoy, -1, 17),
    estado: 'recibido',
  },
]
