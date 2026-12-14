import Link from 'next/link'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

type Variante = 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'oscuro'
type Tamano = 'sm' | 'md'

const BASE =
  'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTES: Record<Variante, string> = {
  primario: 'bg-azul text-white hover:bg-azul-oscuro shadow-suave',
  secundario: 'bg-white text-texto border border-borde hover:bg-superficie shadow-suave',
  fantasma: 'text-texto-suave hover:bg-superficie hover:text-texto',
  peligro: 'bg-peligro text-white hover:bg-peligro/90 shadow-suave',
  oscuro: 'bg-negro text-white hover:bg-negro-suave shadow-suave',
}

const TAMANOS: Record<Tamano, string> = {
  sm: 'h-8 px-2.5 text-sm [&_svg]:size-4',
  md: 'h-10 px-5 text-sm [&_svg]:size-4',
}

type Estilo = { variante?: Variante; tamano?: Tamano }

export const clasesBoton = ({ variante = 'primario', tamano = 'md' }: Estilo = {}) =>
  cn(BASE, VARIANTES[variante], TAMANOS[tamano])

export const Boton = ({ variante, tamano, className, type = 'button', ...props }: ComponentProps<'button'> & Estilo) => (
  <button type={type} className={cn(clasesBoton({ variante, tamano }), className)} {...props} />
)

export const BotonLink = ({ variante, tamano, className, ...props }: ComponentProps<typeof Link> & Estilo) => (
  <Link className={cn(clasesBoton({ variante, tamano }), className)} {...props} />
)
