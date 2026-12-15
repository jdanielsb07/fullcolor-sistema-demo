// Formatos de pantalla en español de México.
// Moneda: $1,250.00 · Fecha: 14 dic 2026 · Fecha y hora: 14 dic 11:40

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const moneda = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatoMoneda = (monto: number) => moneda.format(monto)

const numero = new Intl.NumberFormat('es-MX')
export const formatoNumero = (valor: number) => numero.format(valor)

const dosDigitos = (n: number) => String(n).padStart(2, '0')

/** 14 dic 2026 */
export const formatoFecha = (iso: string) => {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`
}

/** 14 dic (sin año, para tarjetas) */
export const formatoFechaCorta = (iso: string) => {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES[d.getMonth()]}`
}

/** 14 dic 11:40 */
export const formatoFechaHora = (iso: string) => {
  const d = new Date(iso)
  return `${formatoFechaCorta(iso)} ${dosDigitos(d.getHours())}:${dosDigitos(d.getMinutes())}`
}

/** Iniciales para avatares: "Ana López" → "AL". */
export const iniciales = (nombre: string) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

/** Para roles sin permiso de ver montos: "registró anticipo de $500.00" → "registró anticipo de $ •••". */
export const ocultarMontos = (texto: string) => texto.replace(/\$\s?[\d,]+(\.\d{1,2})?/g, '$ •••')
