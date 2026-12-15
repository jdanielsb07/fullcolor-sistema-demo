import type { Usuario } from '@/types'

// Personas de arranque de la demo (lista dada por Daniel). Solo nombres de pila.
// `areaId`: el área donde trabaja la persona. Con el rol "Producción" o "Encargado de área"
// es lo que limita qué pedidos ve. 'diseno' marca a quien recibe los pasos de Archivos y Aprobación.
const u = (id: string, nombre: string, puesto: string, rolIds: string[], areaId: string | null = null): Usuario => ({
  id,
  nombre,
  puesto,
  rolIds,
  areaId,
  permisosExtra: {},
  activo: true,
})

export const USUARIOS_INICIALES: Usuario[] = [
  u('u-jose', 'José', 'Administrador', ['rol-admin']),
  u('u-jacky', 'Jacky', 'Atención a cliente y diseño', ['rol-atencion', 'rol-diseno'], 'diseno'),
  u('u-esmeralda', 'Esmeralda', 'Contabilidad', ['rol-contabilidad']),
  u('u-samuel', 'Samuel', 'Encargado de Impresión', ['rol-encargado'], 'impresion'),
  u('u-mario', 'Mario', 'Encargado de DTF', ['rol-encargado'], 'dtf'),
  u('u-javier', 'Javier', 'Producción · Impresión', ['rol-produccion'], 'impresion'),
  u('u-salvador', 'Salvador', 'Producción · DTF', ['rol-produccion'], 'dtf'),
  u('u-daniel', 'Daniel', 'Producción · Láser', ['rol-produccion'], 'laser'),
]

/** Personas que aparecen primero en el selector "Entrar como" (las del guion de la presentación). */
export const USUARIOS_DESTACADOS = ['u-jose', 'u-jacky', 'u-esmeralda', 'u-samuel', 'u-salvador']
