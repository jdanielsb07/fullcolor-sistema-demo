import type { Rol } from '@/types'
import { armarPermisos } from '@/lib/permisos'

// Roles de arranque. Las personas tienen uno o varios roles; los permisos viven en el rol.
// "Producción" y "Encargado de área" no fijan un área (`areaId: null`): cada persona ve la
// suya. Así basta un solo rol para Impresión, DTF y Láser.

export const ROLES_INICIALES: Rol[] = [
  {
    id: 'rol-admin',
    nombre: 'Administrador',
    descripcion: 'Todo, incluida la configuración de roles.',
    permisos: armarPermisos({
      inicio: 'todo',
      'mis-trabajos': 'todo',
      pedidos: 'todo',
      cotizaciones: 'todo',
      clientes: 'todo',
      productos: 'todo',
      produccion: 'todo',
      solicitudes: 'todo',
      usuarios: 'todo',
      bitacora: 'todo',
      dinero: 'todo',
      compras: 'todo',
      reportes: 'todo',
      'punto-de-venta': 'todo',
    }),
    alcance: 'todos',
    areaId: null,
    esAdministrador: true,
  },
  {
    id: 'rol-atencion',
    nombre: 'Atención a cliente',
    descripcion: 'Clientes, cotizaciones, pedidos, punto de venta y cobros.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar', 'verMontos'],
      pedidos: ['ver', 'crear', 'editar', 'verMontos'],
      cotizaciones: ['ver', 'crear', 'editar', 'verMontos'],
      clientes: ['ver', 'crear', 'editar', 'verMontos'],
      productos: ['ver', 'verMontos'],
      'punto-de-venta': ['ver', 'crear', 'verMontos'],
      dinero: ['ver', 'verMontos'],
    }),
    alcance: 'todos',
    areaId: null,
    esAdministrador: false,
  },
  {
    id: 'rol-diseno',
    nombre: 'Diseño',
    descripcion: 'Sus trabajos de archivos y aprobaciones, sin precios.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar'],
      pedidos: ['ver', 'editar'],
    }),
    alcance: 'propios',
    areaId: null,
    esAdministrador: false,
  },
  {
    id: 'rol-encargado',
    nombre: 'Encargado de área',
    descripcion: 'Organiza su área: reparte trabajos, lleva máquinas y maquila, pide insumos. Sin precios.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar'],
      pedidos: ['ver', 'editar'],
      produccion: ['ver', 'editar'],
      solicitudes: ['ver', 'crear'],
      productos: ['ver'],
    }),
    alcance: 'area',
    areaId: null,
    esAdministrador: false,
  },
  {
    id: 'rol-produccion',
    nombre: 'Producción',
    descripcion: 'Tablero de su área y órdenes de trabajo, sin precios.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar'],
      pedidos: ['ver', 'editar'],
      produccion: ['ver', 'editar'],
      solicitudes: ['ver', 'crear'],
    }),
    alcance: 'area',
    areaId: null,
    esAdministrador: false,
  },
  {
    id: 'rol-contabilidad',
    nombre: 'Contabilidad',
    descripcion: 'Cobros, ventas y cuentas por pagar; aprueba las solicitudes de compra.',
    permisos: armarPermisos({
      inicio: ['ver', 'verMontos'],
      pedidos: ['ver', 'verMontos'],
      clientes: ['ver', 'verMontos'],
      productos: ['ver', 'verMontos'],
      solicitudes: 'todo',
      dinero: 'todo',
      compras: 'todo',
      reportes: ['ver', 'verMontos'],
    }),
    alcance: 'todos',
    areaId: null,
    esAdministrador: false,
  },
]
