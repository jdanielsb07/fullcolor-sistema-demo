'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Ventana modal con fondo oscuro. Se cierra con Escape, con la X o al hacer clic fuera. */
export const Modal = ({
  abierto,
  alCerrar,
  titulo,
  children,
  pie,
  ancho = 'md',
}: {
  abierto: boolean
  alCerrar: () => void
  titulo: string
  children: ReactNode
  pie?: ReactNode
  ancho?: 'sm' | 'md' | 'lg'
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!abierto) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar()
    document.addEventListener('keydown', tecla)
    ref.current?.focus()
    return () => document.removeEventListener('keydown', tecla)
  }, [abierto, alCerrar])

  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-negro/50 p-5 backdrop-blur-[2px]" onMouseDown={alCerrar}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()}
        className={cn(
          'w-full rounded-2xl bg-white shadow-flotante outline-none',
          ancho === 'sm' && 'max-w-md',
          ancho === 'md' && 'max-w-lg',
          ancho === 'lg' && 'max-w-3xl',
        )}
      >
        <div className="flex items-center justify-between gap-5 border-b border-borde px-5 py-2.5">
          <h2 className="font-titulo text-lg font-bold">{titulo}</h2>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="rounded-md p-1.5 text-texto-tenue hover:bg-superficie hover:text-texto">
            <X className="size-4" />
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
        {pie && <div className="flex justify-end gap-2.5 border-t border-borde bg-superficie/60 px-5 py-2.5 rounded-b-2xl">{pie}</div>}
      </div>
    </div>
  )
}
