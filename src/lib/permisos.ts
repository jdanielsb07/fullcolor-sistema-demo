import type { Accion, AlcancePedidos, MapaPermisos, ModuloId, Pedido, PermisosModulo, Rol, Usuario } from '@/types'
import { ESTADOS_PRODUCCION } from './flujo'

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

/** Roles asignados a una persona, en el orden en que se le dieron. */
export const rolesDe = (usuario: Usuario, roles: Rol[]): Rol[] =>
  usuario.rolIds.map((id) => roles.find((r) => r.id === id)).filter((r): r is Rol => r !== undefined)

const AMPLITUD: Record<AlcancePedidos, number> = { propios: 0, area: 1, todos: 2 }

/**
 * Una persona puede tener varios roles. Para no cambiar ninguna regla, se combinan en un
 * solo "rol efectivo" que se pasa a `puede()`, `pedidoVisiblePara()`, etc.:
 * - permisos: se suman (si cualquiera de sus roles puede, puede);
 * - alcance: el más amplio (todos > área > propios);
 * - administrador: si cualquiera de sus roles lo es.
 */
export const rolEfectivo = (usuario: Usuario, roles: Rol[]): Rol | undefined => {
  const suyos = rolesDe(usuario, roles)
  if (suyos.length <= 1) return suyos[0]

  const permisos: MapaPermisos = {}
  for (const rol of suyos) {
    for (const [modulo, p] of Object.entries(rol.permisos) as [ModuloId, PermisosModulo][]) {
      const antes = permisos[modulo] ?? SIN_PERMISOS
      permisos[modulo] = {
        ver: antes.ver || p.ver,
        crear: antes.crear || p.crear,
        editar: antes.editar || p.editar,
        eliminar: antes.eliminar || p.eliminar,
        verMontos: antes.verMontos || p.verMontos,
      }
    }
  }
  const alcance = suyos.map((r) => r.alcance).reduce((a, b) => (AMPLITUD[b] > AMPLITUD[a] ? b : a))
  const areasFijas = [...new Set(suyos.filter((r) => r.alcance === 'area').map((r) => r.areaId))]

  return {
    id: suyos.map((r) => r.id).join('+'),
    nombre: suyos.map((r) => r.nombre).join(' + '),
    descripcion: suyos.map((r) => r.descripcion).join(' '),
    permisos,
    alcance,
    // Si sus roles de área apuntan a áreas distintas, se usa el área de la persona.
    areaId: alcance === 'area' && areasFijas.length === 1 ? (areasFijas[0] ?? null) : null,
    esAdministrador: suyos.some((r) => r.esAdministrador),
  }
}

/** Nombre de los roles para mostrar: "Atención a cliente + Diseño". */
export const nombreRoles = (usuario: Usuario, roles: Rol[]) =>
  rolesDe(usuario, roles).map((r) => r.nombre).join(' + ') || 'Sin rol'

/** Área que limita a la persona: la fija del rol o, si el rol no fija una, la de la persona. */
export const areaDeAlcance = (usuario: Usuario, rol: Rol | undefined) => rol?.areaId ?? usuario.areaId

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
      // Lo de su área que ya llegó al taller (Producción o Empaque) y lo que tenga a su nombre.
      // Así el operador no ve pedidos que todavía se están cotizando o diseñando.
      return (
        (pedido.areaId === areaDeAlcance(usuario, rol) && ESTADOS_PRODUCCION.includes(pedido.estado)) ||
        pedido.responsableId === usuario.id
      )
    default:
      return pedido.responsableId === usuario.id
  }
}

/**
 * ¿Es un trabajo "mío"? Pedidos activos asignados a la persona, o asignados al área completa
 * cuando la persona pertenece a esa área. Se usa en "Mis trabajos" (para todos los roles,
 * aunque su alcance sea `todos`: ahí solo importa lo que le toca hacer).
 */
export const esTrabajoDe = (pedido: Pedido, usuario: Usuario): boolean => {
  if (pedido.fechaCierre !== null) return false
  if (pedido.responsableId === usuario.id) return true
  return pedido.responsableId === null && usuario.areaId !== null && pedido.areaId === usuario.areaId
}

/** Solo el administrador decide niveles de clientes, excepciones y roles. */
export const esAdministrador = (rol: Rol | undefined) => rol?.esAdministrador === true
