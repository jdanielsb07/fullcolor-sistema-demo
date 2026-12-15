import type { Area, Maquina, TrabajoMaquila } from './area'
import type { EventoBitacora } from './bitacora'
import type { Cliente, ConfigNiveles } from './cliente'
import type { SolicitudCompra } from './compras'
import type { Pedido } from './pedido'
import type { ProductoCatalogo } from './producto'
import type { Rol } from './permisos'
import type { Usuario } from './usuario'

/**
 * Todo lo que la demo guarda. Es la forma que tendría la base de datos:
 * cuando exista el sistema real, cada lista será una colección/tabla.
 */
export type DatosDemo = {
  usuarios: Usuario[]
  roles: Rol[]
  areas: Area[]
  maquinas: Maquina[]
  maquila: TrabajoMaquila[]
  clientes: Cliente[]
  pedidos: Pedido[]
  bitacora: EventoBitacora[]
  niveles: ConfigNiveles
  solicitudes: SolicitudCompra[]
  productos: ProductoCatalogo[]
}
