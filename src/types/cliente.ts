export type NivelCliente = 'general' | 'frecuente' | 'preferente'

/** Beneficios de cada nivel. Valores provisionales y configurables desde el store. */
export type ConfigNivel = {
  nombre: string
  descripcion: string
  /** Descuento sobre precio de lista, en porcentaje (10 = 10%). */
  descuento: number
  /** Anticipo requerido, en porcentaje del total. 0 = exento de anticipo. */
  anticipo: number
}

export type ConfigNiveles = Record<NivelCliente, ConfigNivel>

export type TipoCliente = 'empresa' | 'escuela' | 'restaurante' | 'gimnasio' | 'particular' | 'mayorista'

export type Cliente = {
  id: string
  nombre: string
  tipo: TipoCliente
  contacto: string
  telefono: string
  correo: string
  ciudad: string
  nivel: NivelCliente
  /** Condiciones especiales por encima de su nivel. `null` = usa lo de su nivel. */
  excepciones: {
    descuento: number | null
    anticipo: number | null
    nota: string
  } | null
  clienteDesde: string
  notas: string
}
