'use client'

import { CheckCircle2, Info, Lock, MessageCircle, X, XCircle } from 'lucide-react'
import { useDemo, type TipoAviso } from '@/store/demo'
import { cn } from '@/lib/cn'

const ESTILOS: Record<TipoAviso, { icono: typeof Info; clases: string }> = {
  exito: { icono: CheckCircle2, clases: 'text-lima-texto bg-lima-suave' },
  error: { icono: XCircle, clases: 'text-peligro bg-peligro-suave' },
  info: { icono: Info, clases: 'text-azul bg-azul-suave' },
  candado: { icono: Lock, clases: 'text-peligro bg-peligro-suave' },
  whatsapp: { icono: MessageCircle, clases: 'text-lima-texto bg-lima-suave' },
}

/** Avisos emergentes en la esquina inferior derecha. */
export const Avisos = () => {
  const avisos = useDemo((s) => s.avisos)
  const cerrar = useDemo((s) => s.cerrarAviso)

  return (
    <div aria-live="polite" className="no-imprimir pointer-events-none fixed right-5 bottom-5 z-[60] flex w-full max-w-sm flex-col gap-2.5">
      {avisos.map((a) => {
        const { icono: Icono, clases } = ESTILOS[a.tipo]
        return (
          <div key={a.id} className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-borde bg-white p-2.5 shadow-flotante">
            <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', clases)}>
              <Icono className="size-5" />
            </span>
            <div className="min-w-0 flex-1 py-0.5">
              <p className="text-sm font-semibold">{a.titulo}</p>
              {a.mensaje && <p className="mt-0.5 text-sm text-texto-suave">{a.mensaje}</p>}
            </div>
            <button type="button" onClick={() => cerrar(a.id)} aria-label="Cerrar aviso" className="rounded-md p-1 text-texto-tenue hover:bg-superficie hover:text-texto">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
