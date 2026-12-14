// Utilidades de fechas. Los datos de ejemplo se generan relativos a "hoy", así la demo
// siempre tiene pedidos atrasados, entregas del día, etc., sin importar cuándo se presente.

/** Devuelve la fecha ISO de `hoy` + `dias`, a la hora indicada. */
export const relativa = (hoy: Date, dias: number, hora = 10, minuto = 0) => {
  const d = new Date(hoy)
  d.setDate(d.getDate() + dias)
  d.setHours(hora, minuto, 0, 0)
  return d.toISOString()
}

const inicioDelDia = (fecha: Date) => {
  const d = new Date(fecha)
  d.setHours(0, 0, 0, 0)
  return d
}

/** Días completos entre hoy y la fecha (negativo = ya pasó). */
export const diasHasta = (iso: string, hoy = new Date()) => {
  const ms = inicioDelDia(new Date(iso)).getTime() - inicioDelDia(hoy).getTime()
  return Math.round(ms / 86_400_000)
}

export const esHoy = (iso: string, hoy = new Date()) => diasHasta(iso, hoy) === 0
