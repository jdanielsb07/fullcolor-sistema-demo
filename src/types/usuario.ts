import type { MapaPermisos } from './permisos'

export type Usuario = {
  id: string
  nombre: string
  /** Puesto que se muestra en pantalla (ej. "Atención a cliente", "Producción DTF"). */
  puesto: string
  /** Roles de la persona. Puede tener varios (ej. Atención a cliente + Diseño); sus permisos se suman. */
  rolIds: string[]
  /** Área a la que pertenece la persona, si trabaja en producción o diseño. */
  areaId: string | null
  /** Permisos extra dados a esta persona por encima de su rol. */
  permisosExtra: MapaPermisos
  activo: boolean
}
