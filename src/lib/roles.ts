import type { Accion, ModuloId, PermisosModulo, Rol, Usuario } from '@/types'
import { MODULOS } from './modulos'
import { rolesDe, SIN_PERMISOS } from './permisos'

// Reglas del editor de roles y de la gestión de personas.

export const ACCIONES: { id: Accion; nombre: string }[] = [
  { id: 'ver', nombre: 'Ver' },
  { id: 'crear', nombre: 'Crear' },
  { id: 'editar', nombre: 'Editar' },
  { id: 'eliminar', nombre: 'Eliminar' },
  { id: 'verMontos', nombre: 'Precios y montos' },
]

export const ALCANCES: { id: Rol['alcance']; nombre: string; descripcion: string }[] = [
  { id: 'todos', nombre: 'Todos los pedidos', descripcion: 'Ve todos los pedidos del negocio.' },
  { id: 'area', nombre: 'Solo su área', descripcion: 'Ve lo de su área que ya está en Producción o Empaque.' },
  { id: 'propios', nombre: 'Solo los suyos', descripcion: 'Ve únicamente los pedidos asignados a la persona.' },
]

const esAdmin = (usuario: Usuario, roles: Rol[]) => rolesDe(usuario, roles).some((r) => r.esAdministrador)

/** Cuántas personas activas tienen un rol de administrador. */
export const cuantosAdministradores = (usuarios: Usuario[], roles: Rol[]) =>
  usuarios.filter((u) => u.activo && esAdmin(u, roles)).length

/**
 * Candados al cambiar los roles de una persona:
 * - debe quedarle al menos un rol;
 * - siempre debe quedar al menos un administrador.
 * Devuelve el mensaje del candado, o `null` si el cambio se puede hacer.
 */
export const validarRolesPersona = (usuario: Usuario, nuevosRolIds: string[], usuarios: Usuario[], roles: Rol[]): string | null => {
  if (nuevosRolIds.length === 0) return `${usuario.nombre} debe tener al menos un rol.`
  const loEra = esAdmin(usuario, roles)
  const loSera = esAdmin({ ...usuario, rolIds: nuevosRolIds }, roles)
  if (loEra && !loSera && cuantosAdministradores(usuarios, roles) <= 1) {
    return `${usuario.nombre} es el único administrador. Primero da el rol de Administrador a otra persona.`
  }
  return null
}

/** Agrega o quita un rol de la lista de una persona, sin repetir. */
export const alternarRol = (rolIds: string[], rolId: string) =>
  rolIds.includes(rolId) ? rolIds.filter((id) => id !== rolId) : [...rolIds, rolId]

/**
 * Al editar permisos: el rol Administrador nunca pierde el acceso a "Usuarios y roles",
 * para que nadie se quede fuera de la configuración.
 */
export const esPermisoBloqueado = (rol: Rol, modulo: ModuloId, accion: Accion) =>
  rol.esAdministrador && modulo === 'usuarios' && (accion === 'ver' || accion === 'editar')

/** Cambia una casilla del editor respetando que "ver" es requisito de las demás. */
export const alternarPermiso = (actual: PermisosModulo | undefined, accion: Accion): PermisosModulo => {
  const p = { ...(actual ?? SIN_PERMISOS) }
  p[accion] = !p[accion]
  if (accion === 'ver' && !p.ver) return { ...SIN_PERMISOS }
  if (accion !== 'ver' && p[accion]) p.ver = true
  return p
}

/** Copia de un rol para crear uno nuevo a partir de él ("Duplicar rol"). */
export const duplicarRol = (rol: Rol, nuevoId: string): Rol => ({
  ...structuredClone(rol),
  id: nuevoId,
  nombre: `${rol.nombre} (copia)`,
  esAdministrador: false,
})

/** Módulos que aparecen en el editor de roles (todos, en el orden de la barra lateral). */
export const MODULOS_EDITABLES = MODULOS

/** Resumen corto de un rol: "6 módulos · sin montos". */
export const resumenRol = (rol: Rol) => {
  const modulos = Object.values(rol.permisos).filter((p) => p?.ver)
  const montos = modulos.some((p) => p?.verMontos)
  return `${modulos.length} módulos · ${montos ? 've montos' : 'sin montos'}`
}
