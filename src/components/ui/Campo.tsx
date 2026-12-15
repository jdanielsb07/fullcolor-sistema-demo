import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

// Piezas de formulario con el mismo estilo en toda la demo.

const CONTROL =
  'h-10 w-full rounded-lg border border-borde bg-white px-2.5 text-sm outline-none transition-colors placeholder:text-texto-tenue focus:border-azul focus:ring-2 focus:ring-azul/15 disabled:bg-superficie disabled:text-texto-suave'

/** Etiqueta + control + ayuda opcional. */
export const Campo = ({ etiqueta, ayuda, children, className }: { etiqueta: string; ayuda?: ReactNode; children: ReactNode; className?: string }) => (
  <label className={cn('flex flex-col gap-1.5', className)}>
    <span className="text-xs font-semibold text-texto-suave">{etiqueta}</span>
    {children}
    {ayuda && <span className="text-xs text-texto-tenue">{ayuda}</span>}
  </label>
)

export const Entrada = ({ className, ...props }: ComponentProps<'input'>) => <input className={cn(CONTROL, className)} {...props} />

export const Selector = ({ className, ...props }: ComponentProps<'select'>) => (
  <select className={cn(CONTROL, 'cursor-pointer pr-1.5', className)} {...props} />
)

export const AreaTexto = ({ className, ...props }: ComponentProps<'textarea'>) => (
  <textarea className={cn(CONTROL, 'h-auto min-h-20 py-2 leading-relaxed', className)} {...props} />
)

/** Casilla con texto a la derecha. */
export const Casilla = ({ etiqueta, className, ...props }: ComponentProps<'input'> & { etiqueta: ReactNode }) => (
  <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm', props.disabled && 'cursor-not-allowed opacity-50', className)}>
    <input type="checkbox" className="size-4 cursor-pointer accent-azul disabled:cursor-not-allowed" {...props} />
    {etiqueta}
  </label>
)
