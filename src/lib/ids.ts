/** Identificador único para registros nuevos de la demo (en el sistema real lo da la base de datos). */
export const crearId = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** Siguiente folio a partir de los existentes: ["FC-1222", "FC-1223"] → "FC-1224". */
export const siguienteFolio = (folios: string[], prefijo: string) => {
  const max = folios.reduce((m, f) => Math.max(m, Number(f.replace(/\D/g, '')) || 0), 0)
  return `${prefijo}-${String(max + 1).padStart(3, '0')}`
}
