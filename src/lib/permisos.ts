import type { Accion, MapaPermisos, ModuloId, Pedido, PermisosModulo, Rol, Usuario } from '@/types'

// Reglas de permisos. TODA pantalla pregunta aquí antes de mostrar algo; así, cuando
// exista el sistema real, la misma función se puede usar también en el servidor.

export const SIN_PERMISOS: PermisosModulo = {
  ver: false,
  crear: false,
  editar: false,
  eliminar: false,
  verMontos: false,
}

export const TODOS_LOS_PERMISOS: PermisosModulo = {
  ver: true,
  crear: true,
  editar: true,
  eliminar: true,
  verMontos: true,
}

/** Permisos efectivos de un usuario en un módulo: los de su rol + sus permisos extra. */
export const permisosEn = (usuario: Usuario, rol: Rol | undefined, modulo: ModuloId): PermisosModulo => {
  const delRol = rol?.permisos[modulo] ?? SIN_PERMISOS
  const extra = usuario.permisosExtra[modulo]
  if (!extra) return delRol
  return {
    ver: delRol.ver || extra.ver,
    crear: delRol.crear || extra.crear,
    editar: delRol.editar || extra.editar,
    eliminar: delRol.eliminar || extra.eliminar,
    verMontos: delRol.verMontos || extra.verMontos,
  }
}

/**
 * ¿Puede este usuario hacer esta acción en este módulo?
 * Cualquier acción exige además poder "ver" el módulo.
 */
export const puede = (usuario: Usuario, rol: Rol | undefined, modulo: ModuloId, accion: Accion): boolean => {
  const p = permisosEn(usuario, rol, modulo)
  if (!p.ver) return false
  return p[accion]
}

/** ¿Puede ver montos en alguna pantalla? Se usa en vistas que mezclan módulos. */
export const puedeVerMontos = (usuario: Usuario, rol: Rol | undefined, modulo: ModuloId = 'pedidos') =>
  puede(usuario, rol, modulo, 'verMontos')

/** Construye un mapa de permisos rápido: `permisos({ pedidos: 'ver,crear' })`. */
export const armarPermisos = (definicion: Partial<Record<ModuloId, Accion[] | 'todo'>>): MapaPermisos => {
  const mapa: MapaPermisos = {}
  for (const [modulo, acciones] of Object.entries(definicion) as [ModuloId, Accion[] | 'todo'][]) {
    mapa[modulo] =
      acciones === 'todo'
        ? { ...TODOS_LOS_PERMISOS }
        : { ...SIN_PERMISOS, ...Object.fromEntries(acciones.map((a) => [a, true])) }
  }
  return mapa
}

/** ¿Este pedido entra en lo que el usuario puede ver, según el alcance de su rol? */
export const pedidoVisiblePara = (pedido: Pedido, usuario: Usuario, rol: Rol | undefined): boolean => {
  if (!puede(usuario, rol, 'pedidos', 'ver') && !puede(usuario, rol, 'mis-trabajos', 'ver')) return false
  switch (rol?.alcance) {
    case 'todos':
      return true
    case 'area':
      // Lo de su área (asignado a él o al área completa) y lo que tenga asignado a su nombre.
      return pedido.areaId === rol.areaId || pedido.responsableId === usuario.id
    default:
      return pedido.responsableId === usuario.id
  }
}
