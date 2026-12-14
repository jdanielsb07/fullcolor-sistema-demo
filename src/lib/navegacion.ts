import type { Rol, Usuario } from '@/types'
import { MODULOS, type DefModulo } from './modulos'
import { puede } from './permisos'

/** Módulos que el usuario puede ver, en el orden de la barra lateral. */
export const modulosVisibles = (usuario: Usuario, rol: Rol | undefined): DefModulo[] =>
  MODULOS.filter((m) => puede(usuario, rol, m.id, 'ver'))

/**
 * Pantalla de arranque del usuario: el Administrador entra al panel de Inicio;
 * los demás roles van directo a "Mis trabajos".
 */
export const inicioDe = (usuario: Usuario, rol: Rol | undefined): string => {
  if (puede(usuario, rol, 'inicio', 'ver')) return '/'
  if (puede(usuario, rol, 'mis-trabajos', 'ver')) return '/mis-trabajos'
  return modulosVisibles(usuario, rol)[0]?.ruta ?? '/'
}
