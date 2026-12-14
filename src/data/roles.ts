import type { Rol } from '@/types'
import { armarPermisos } from '@/lib/permisos'

// Roles de arranque. Las personas se asignan a un rol; los permisos viven en el rol.
// "Producción" se divide por área: cada una es el mismo rol duplicado y limitado a su área.

const permisosProduccion = armarPermisos({
  'mis-trabajos': ['ver', 'editar'],
  pedidos: ['ver', 'editar'],
  produccion: ['ver', 'editar'],
})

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
      produccion: 'todo',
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
    id: 'rol-mostrador',
    nombre: 'Mostrador',
    descripcion: 'Clientes, cotizaciones, pedidos, punto de venta y cobros.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar', 'verMontos'],
      pedidos: ['ver', 'crear', 'editar', 'verMontos'],
      cotizaciones: ['ver', 'crear', 'editar', 'verMontos'],
      clientes: ['ver', 'crear', 'editar', 'verMontos'],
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
    id: 'rol-prod-impresion',
    nombre: 'Producción Impresión',
    descripcion: 'Tablero de impresión general y órdenes de trabajo, sin precios.',
    permisos: permisosProduccion,
    alcance: 'area',
    areaId: 'impresion',
    esAdministrador: false,
  },
  {
    id: 'rol-prod-dtf',
    nombre: 'Producción DTF',
    descripcion: 'Tablero de DTF y órdenes de trabajo, sin precios.',
    permisos: permisosProduccion,
    alcance: 'area',
    areaId: 'dtf',
    esAdministrador: false,
  },
  {
    id: 'rol-prod-laser',
    nombre: 'Producción Láser',
    descripcion: 'Tablero de láser y órdenes de trabajo, sin precios.',
    permisos: permisosProduccion,
    alcance: 'area',
    areaId: 'laser',
    esAdministrador: false,
  },
  {
    id: 'rol-compras',
    nombre: 'Compras',
    descripcion: 'Insumos, proveedores, solicitudes y cuentas por pagar.',
    permisos: armarPermisos({
      'mis-trabajos': ['ver', 'editar'],
      compras: 'todo',
    }),
    alcance: 'propios',
    areaId: null,
    esAdministrador: false,
  },
]
