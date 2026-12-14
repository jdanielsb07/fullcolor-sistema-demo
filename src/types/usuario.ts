import type { MapaPermisos } from './permisos'

export type Usuario = {
  id: string
  nombre: string
  /** Puesto que se muestra en pantalla (ej. "Mostrador", "Operador DTF"). */
  puesto: string
  rolId: string
  /** Área a la que pertenece la persona, si trabaja en producción o diseño. */
  areaId: string | null
  /** Permisos extra dados a esta persona por encima de su rol. */
  permisosExtra: MapaPermisos
  activo: boolean
}
