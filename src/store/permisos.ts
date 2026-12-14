'use client'

import type { Accion, ModuloId } from '@/types'
import { puede } from '@/lib/permisos'
import { useRolActual, useUsuarioActual } from './demo'

/**
 * Hook para pantallas: `const puedo = usePuede(); puedo('pedidos', 'verMontos')`.
 * Envuelve la regla pura `puede()` de `lib/permisos.ts` con el usuario actual.
 */
export const usePuede = () => {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  return (modulo: ModuloId, accion: Accion = 'ver') => puede(usuario, rol, modulo, accion)
}
