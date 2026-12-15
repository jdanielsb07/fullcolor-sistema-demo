import type { DatosDemo } from '@/types'
import { AREAS_INICIALES, MAQUINAS_INICIALES, crearMaquila } from './areas'
import { crearClientes } from './clientes'
import { NIVELES_INICIALES } from './niveles'
import { crearPedidos } from './pedidos'
import { PRODUCTOS_INICIALES } from './catalogo'
import { crearSolicitudes } from './solicitudes'
import { ROLES_INICIALES } from './roles'
import { USUARIOS_INICIALES } from './usuarios'

/**
 * Crea un juego completo de datos de ejemplo, con fechas relativas a `hoy`.
 * Lo usa el store al iniciar y el botón "Reiniciar demo".
 * `structuredClone` evita que la demo modifique las constantes originales.
 */
export const crearDatosDemo = (hoy = new Date()): DatosDemo => {
  const niveles = structuredClone(NIVELES_INICIALES)
  const clientes = crearClientes(hoy)
  const { pedidos, eventos } = crearPedidos({ hoy, clientes, niveles })

  return {
    usuarios: structuredClone(USUARIOS_INICIALES),
    roles: structuredClone(ROLES_INICIALES),
    areas: structuredClone(AREAS_INICIALES),
    maquinas: structuredClone(MAQUINAS_INICIALES),
    maquila: crearMaquila(hoy),
    clientes,
    pedidos,
    bitacora: eventos,
    niveles,
    solicitudes: crearSolicitudes(hoy),
    productos: structuredClone(PRODUCTOS_INICIALES),
  }
}

export { USUARIOS_DESTACADOS } from './usuarios'
