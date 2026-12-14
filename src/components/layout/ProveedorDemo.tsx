'use client'

import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { useDemo } from '@/store/demo'

/**
 * Carga el estado guardado en localStorage ANTES de pintar la app.
 * El servidor no conoce localStorage; si pintáramos de inmediato, la primera imagen
 * podría no coincidir con los datos guardados. Por eso se espera a la hidratación.
 */
export const ProveedorDemo = ({ children }: { children: ReactNode }) => {
  // En el servidor siempre es `false`; en el navegador se vuelve `true` al terminar de leer localStorage.
  const listo = useSyncExternalStore(
    (avisar) => useDemo.persist.onFinishHydration(avisar),
    () => useDemo.persist.hasHydrated(),
    () => false,
  )

  useEffect(() => {
    // Al terminar de leer, se guarda de inmediato: así la primera visita deja los datos
    // de ejemplo fijos en localStorage y no se regeneran en cada recarga.
    void Promise.resolve(useDemo.persist.rehydrate()).then(() => useDemo.setState({}))
  }, [])

  if (!listo) {
    return (
      <div className="flex h-screen items-center justify-center bg-superficie">
        <span className="hexagono size-12 animate-pulse bg-negro" aria-label="Cargando demo" />
      </div>
    )
  }

  return <>{children}</>
}
