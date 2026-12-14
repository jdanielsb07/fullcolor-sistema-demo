import { useEffect, type RefObject } from 'react'

/** Llama a `alSalir` cuando se hace clic fuera del elemento o se presiona Escape. */
export const useClickFuera = (ref: RefObject<HTMLElement | null>, activo: boolean, alSalir: () => void) => {
  useEffect(() => {
    if (!activo) return
    const clic = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) alSalir()
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alSalir()
    }
    document.addEventListener('mousedown', clic)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('mousedown', clic)
      document.removeEventListener('keydown', tecla)
    }
  }, [ref, activo, alSalir])
}
