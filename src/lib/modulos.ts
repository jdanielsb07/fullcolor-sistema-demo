import {
  Banknote,
  BarChart3,
  ClipboardList,
  Factory,
  FileText,
  History,
  LayoutDashboard,
  ListChecks,
  Package,
  PackagePlus,
  ShoppingCart,
  Store,
  Users,
  UserCog,
  type LucideIcon,
} from 'lucide-react'
import type { ModuloId } from '@/types'

// Módulos de la barra lateral. El orden aquí es el orden en pantalla.
// `proximamente` = se muestra pero abre la pantalla de "En desarrollo".

export type DefModulo = {
  id: ModuloId
  nombre: string
  ruta: string
  icono: LucideIcon
  grupo: 'operacion' | 'administracion' | 'proximamente'
  proximamente?: { descripcion: string; incluye: string[] }
}

export const MODULOS: DefModulo[] = [
  { id: 'inicio', nombre: 'Inicio', ruta: '/', icono: LayoutDashboard, grupo: 'operacion' },
  { id: 'mis-trabajos', nombre: 'Mis trabajos', ruta: '/mis-trabajos', icono: ListChecks, grupo: 'operacion' },
  { id: 'pedidos', nombre: 'Pedidos', ruta: '/pedidos', icono: ClipboardList, grupo: 'operacion' },
  { id: 'cotizaciones', nombre: 'Nueva cotización', ruta: '/cotizaciones/nueva', icono: FileText, grupo: 'operacion' },
  { id: 'clientes', nombre: 'Clientes', ruta: '/clientes', icono: Users, grupo: 'operacion' },
  { id: 'productos', nombre: 'Productos', ruta: '/productos', icono: Package, grupo: 'operacion' },
  { id: 'produccion', nombre: 'Producción', ruta: '/produccion', icono: Factory, grupo: 'operacion' },
  { id: 'solicitudes', nombre: 'Solicitudes de compra', ruta: '/solicitudes', icono: PackagePlus, grupo: 'operacion' },
  { id: 'usuarios', nombre: 'Usuarios y roles', ruta: '/roles', icono: UserCog, grupo: 'administracion' },
  { id: 'bitacora', nombre: 'Bitácora', ruta: '/bitacora', icono: History, grupo: 'administracion' },
  {
    id: 'dinero',
    nombre: 'Dinero',
    ruta: '/proximamente/dinero',
    icono: Banknote,
    grupo: 'proximamente',
    proximamente: {
      descripcion: 'Control del dinero del negocio en un solo lugar.',
      incluye: ['Caja y corte del día', 'Facturación CFDI', 'Gastos por categoría', 'Presupuesto por área'],
    },
  },
  {
    id: 'compras',
    nombre: 'Compras e inventario',
    ruta: '/proximamente/compras',
    icono: ShoppingCart,
    grupo: 'proximamente',
    proximamente: {
      descripcion: 'Que nunca falte material y que cada compra tenga autorización.',
      incluye: [
        'Proveedores y cuentas por pagar',
        'Insumos y consumibles',
        'Almacén',
        'Solicitudes de compra (los operadores piden, Compras aprueba)',
        'Alerta de insumos por acabarse',
      ],
    },
  },
  {
    id: 'reportes',
    nombre: 'Reportes',
    ruta: '/proximamente/reportes',
    icono: BarChart3,
    grupo: 'proximamente',
    proximamente: {
      descripcion: 'Números claros para decidir.',
      incluye: ['Ventas', 'Productos más vendidos', 'Clientes', 'Utilidad'],
    },
  },
  {
    id: 'punto-de-venta',
    nombre: 'Punto de venta',
    ruta: '/proximamente/punto-de-venta',
    icono: Store,
    grupo: 'proximamente',
    proximamente: {
      descripcion: 'Venta rápida de mostrador, para dejar Admiprint.',
      incluye: ['Venta de mostrador', 'Cobro con efectivo, tarjeta o transferencia', 'Ticket', 'Corte de caja'],
    },
  },
]

export const moduloPorId = (id: ModuloId) => MODULOS.find((m) => m.id === id)

/** Encuentra el módulo al que pertenece una ruta (para marcar el activo y revisar acceso). */
export const moduloPorRuta = (pathname: string): DefModulo | undefined => {
  if (pathname === '/') return moduloPorId('inicio')
  if (pathname.startsWith('/cotizaciones')) return moduloPorId('cotizaciones')
  return MODULOS.filter((m) => m.ruta !== '/').find(
    (m) => pathname === m.ruta || pathname.startsWith(`${m.ruta}/`),
  )
}
