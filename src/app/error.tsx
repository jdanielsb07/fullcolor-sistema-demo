'use client'

import { useEffect } from 'react'
import { Boton } from '@/components/ui/Boton'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const reiniciar = () => {
    localStorage.removeItem('fullcolor-demo')
    // Recarga completa (no navegación interna) para que el store arranque desde cero.
    window.location.replace(window.location.origin)
  }

  return (
    <main className="flex h-screen flex-col items-center justify-center gap-5 bg-superficie px-5 text-center">
      <h1 className="font-titulo text-2xl font-extrabold">Algo salió mal</h1>
      <p className="max-w-md text-sm text-texto-suave">
        Intenta de nuevo. Si sigue fallando, reinicia la demo para restaurar los datos de ejemplo.
      </p>
      <div className="flex gap-2.5">
        <Boton variante="secundario" onClick={reset}>Reintentar</Boton>
        <Boton variante="oscuro" onClick={reiniciar}>Reiniciar demo</Boton>
      </div>
    </main>
  )
}
