// Módulos del sistema y permisos por módulo.
// Un rol guarda, por cada módulo, qué acciones puede hacer. El helper `puede()` de
// `lib/permisos.ts` es el único lugar que interpreta estos datos.

export type ModuloId =
  | 'inicio'
  | 'mis-trabajos'
  | 'pedidos'
  | 'cotizaciones'
  | 'clientes'
  | 'productos'
  | 'produccion'
  | 'solicitudes'
  | 'usuarios'
  | 'bitacora'
  // Módulos "próximamente": aparecen en la barra lateral para mostrar el alcance.
  | 'dinero'
  | 'compras'
  | 'reportes'
  | 'punto-de-venta'

export type Accion = 'ver' | 'crear' | 'editar' | 'eliminar' | 'verMontos'

export type PermisosModulo = Record<Accion, boolean>

/** Permisos de un rol: solo se listan los módulos a los que tiene acceso. */
export type MapaPermisos = Partial<Record<ModuloId, PermisosModulo>>

/**
 * Qué pedidos ve un rol:
 * - `todos`: todos los pedidos (Administrador, Atención a cliente, Contabilidad).
 * - `area`: los de su área (Producción solo ve lo de su área).
 * - `propios`: solo los asignados a la persona (Diseño).
 */
export type AlcancePedidos = 'todos' | 'area' | 'propios'

export type Rol = {
  id: string
  nombre: string
  descripcion: string
  permisos: MapaPermisos
  alcance: AlcancePedidos
  /**
   * Área a la que se limita el rol cuando `alcance` es `area` (ej. "Producción DTF" → dtf).
   * `null` con alcance `area` = el área de cada persona (un solo rol "Producción" para todas las áreas).
   */
  areaId: string | null
  /** El rol Administrador no se puede borrar ni quitarle la gestión de roles. */
  esAdministrador: boolean
}
