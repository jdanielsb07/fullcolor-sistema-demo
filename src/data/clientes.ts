import type { Cliente } from '@/types'
import { relativa } from '@/lib/fechas'

// Clientes FICTICIOS para la demo (no son clientes reales de FullColor).
type Base = Omit<Cliente, 'clienteDesde' | 'excepciones' | 'notas' | 'ciudad'> & {
  meses: number
  ciudad?: string
  excepciones?: Cliente['excepciones']
  notas?: string
}

const BASE: Base[] = [
  { id: 'c01', nombre: 'Gimnasio Fuerza Total', tipo: 'gimnasio', contacto: 'Ricardo Peña', telefono: '33 1234 5501', correo: 'ricardo@fuerzatotal.ejemplo.com', nivel: 'frecuente', meses: 20 },
  { id: 'c02', nombre: 'Colegio Arboledas', tipo: 'escuela', contacto: 'Mtra. Silvia Navarro', telefono: '33 1234 5502', correo: 'direccion@colegioarboledas.ejemplo.com', nivel: 'preferente', meses: 36 },
  { id: 'c03', nombre: 'Tacos El Güero', tipo: 'restaurante', contacto: 'Martín Aguilar', telefono: '33 1234 5503', correo: 'tacoselguero@ejemplo.com', nivel: 'general', meses: 2 },
  { id: 'c04', nombre: 'Constructora Altavista', tipo: 'empresa', contacto: 'Ing. Paola Reyes', telefono: '33 1234 5504', correo: 'compras@altavista.ejemplo.com', nivel: 'frecuente', meses: 14, ciudad: 'Zapopan' },
  { id: 'c05', nombre: 'Mariscos La Perla', tipo: 'restaurante', contacto: 'Doña Lupita Ramos', telefono: '33 1234 5505', correo: 'laperla@ejemplo.com', nivel: 'general', meses: 5 },
  { id: 'c06', nombre: 'Café Los Portales', tipo: 'restaurante', contacto: 'Andrés Vega', telefono: '33 1234 5506', correo: 'hola@losportales.ejemplo.com', nivel: 'general', meses: 8, ciudad: 'Tlaquepaque' },
  { id: 'c07', nombre: 'Promocionales Jalisco Mayoreo', tipo: 'mayorista', contacto: 'Héctor Cervantes', telefono: '33 1234 5507', correo: 'pedidos@pjmayoreo.ejemplo.com', nivel: 'preferente', meses: 48 },
  { id: 'c08', nombre: 'Preparatoria Santa Fe', tipo: 'escuela', contacto: 'Lic. Óscar Delgado', telefono: '33 1234 5508', correo: 'odelgado@prepasantafe.ejemplo.com', nivel: 'frecuente', meses: 24, ciudad: 'Tlajomulco' },
  { id: 'c09', nombre: 'Laura Medina', tipo: 'particular', contacto: 'Laura Medina', telefono: '33 1234 5509', correo: 'lauram@ejemplo.com', nivel: 'general', meses: 1 },
  { id: 'c10', nombre: 'CrossBox Zapopan', tipo: 'gimnasio', contacto: 'Iván Robles', telefono: '33 1234 5510', correo: 'ivan@crossbox.ejemplo.com', nivel: 'general', meses: 4, ciudad: 'Zapopan' },
  { id: 'c11', nombre: 'Clínica Dental Sonríe', tipo: 'empresa', contacto: 'Dra. Karla Fuentes', telefono: '33 1234 5511', correo: 'recepcion@sonrie.ejemplo.com', nivel: 'frecuente', meses: 18 },
  { id: 'c12', nombre: 'Agencia Brío Eventos', tipo: 'empresa', contacto: 'Sofía Arriaga', telefono: '33 1234 5512', correo: 'produccion@brio.ejemplo.com', nivel: 'preferente', meses: 30 },
  { id: 'c13', nombre: 'Panadería La Espiga', tipo: 'restaurante', contacto: 'José Luis Prado', telefono: '33 1234 5513', correo: 'laespiga@ejemplo.com', nivel: 'general', meses: 3 },
  { id: 'c14', nombre: 'Miguel Ángel Ortega', tipo: 'particular', contacto: 'Miguel Ángel Ortega', telefono: '33 1234 5514', correo: 'maortega@ejemplo.com', nivel: 'general', meses: 0 },
  {
    id: 'c15', nombre: 'Transportes Bajío Occidente', tipo: 'empresa', contacto: 'Lic. Raúl Ibarra', telefono: '33 1234 5515', correo: 'ribarra@tbo.ejemplo.com', nivel: 'frecuente', meses: 26,
    excepciones: { descuento: null, anticipo: 0, nota: 'Paga a 15 días con orden de compra; autorizado por Roberto.' },
  },
  { id: 'c16', nombre: 'Escuela de Danza Arabesque', tipo: 'escuela', contacto: 'Valeria Soto', telefono: '33 1234 5516', correo: 'arabesque@ejemplo.com', nivel: 'general', meses: 6 },
  { id: 'c17', nombre: 'Hamburguesas Bros', tipo: 'restaurante', contacto: 'Diego Lara', telefono: '33 1234 5517', correo: 'diego@hbros.ejemplo.com', nivel: 'frecuente', meses: 12 },
  { id: 'c18', nombre: 'Inmobiliaria Horizonte', tipo: 'empresa', contacto: 'Arq. Lucía Montes', telefono: '33 1234 5518', correo: 'lmontes@horizonte.ejemplo.com', nivel: 'general', meses: 7 },
]

export const crearClientes = (hoy: Date): Cliente[] =>
  BASE.map(({ meses, ciudad, excepciones, notas, ...c }) => ({
    ...c,
    ciudad: ciudad ?? 'Guadalajara',
    excepciones: excepciones ?? null,
    notas: notas ?? '',
    clienteDesde: relativa(hoy, -Math.max(meses * 30, 10)),
  }))
