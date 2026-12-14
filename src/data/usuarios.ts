import type { Usuario } from '@/types'

// Personas FICTICIAS para la demo (no son empleados reales).
const u = (id: string, nombre: string, puesto: string, rolId: string, areaId: string | null = null): Usuario => ({
  id,
  nombre,
  puesto,
  rolId,
  areaId,
  permisosExtra: {},
  activo: true,
})

export const USUARIOS_INICIALES: Usuario[] = [
  u('u-roberto', 'Roberto Salinas', 'Administrador', 'rol-admin'),
  u('u-ana', 'Ana López', 'Mostrador', 'rol-mostrador'),
  u('u-luis', 'Luis Hernández', 'Mostrador', 'rol-mostrador'),
  u('u-mariana', 'Mariana Ruiz', 'Diseño', 'rol-diseno'),
  u('u-jorge', 'Jorge Ramírez', 'Impresión general', 'rol-prod-impresion', 'impresion'),
  u('u-carlos', 'Carlos Méndez', 'Impresión general', 'rol-prod-impresion', 'impresion'),
  u('u-daniela', 'Daniela Torres', 'Operadora DTF', 'rol-prod-dtf', 'dtf'),
  u('u-fernando', 'Fernando Castillo', 'Operador láser', 'rol-prod-laser', 'laser'),
  u('u-patricia', 'Patricia Gómez', 'Compras', 'rol-compras'),
]

/** Personas que aparecen primero en el selector "Entrar como" (las del guion de la presentación). */
export const USUARIOS_DESTACADOS = ['u-roberto', 'u-ana', 'u-mariana', 'u-daniela', 'u-patricia']
