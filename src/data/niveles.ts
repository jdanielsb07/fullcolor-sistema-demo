import type { ConfigNiveles, NivelCliente } from '@/types'

// Beneficios por nivel de cliente. PROVISIONALES: el negocio todavía no los define.
// Se copian al store para poder cambiarlos desde la demo sin tocar código.
export const NIVELES_INICIALES: ConfigNiveles = {
  general: {
    nombre: 'General',
    descripcion: 'Clientes nuevos u ocasionales',
    descuento: 0,
    anticipo: 50,
  },
  frecuente: {
    nombre: 'Frecuente',
    descripcion: 'Compran seguido',
    descuento: 10,
    anticipo: 30,
  },
  preferente: {
    nombre: 'Preferente',
    descripcion: 'Los mejores clientes o mayoristas',
    descuento: 15,
    anticipo: 0,
  },
}

/**
 * Reglas para SUGERIR un cambio de nivel. El sistema solo sugiere; decide el administrador.
 * "Si un cliente de `desde` hizo al menos `pedidos` en los últimos `dias`, sugerir `hacia`."
 */
export const REGLAS_SUGERENCIA: { desde: NivelCliente; hacia: NivelCliente; pedidos: number; dias: number }[] = [
  { desde: 'general', hacia: 'frecuente', pedidos: 6, dias: 90 },
  { desde: 'frecuente', hacia: 'preferente', pedidos: 12, dias: 90 },
]
