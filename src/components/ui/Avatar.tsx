import { iniciales } from '@/lib/formato'
import { cn } from '@/lib/cn'

const TAMANOS = {
  sm: 'size-7 text-[0.6875rem]',
  md: 'size-9 text-xs',
  lg: 'size-14 text-lg',
}

/** Avatar hexagonal con iniciales (motivo gráfico de la marca). */
export const Avatar = ({
  nombre,
  tamano = 'md',
  oscuro = false,
  className,
}: {
  nombre: string
  tamano?: keyof typeof TAMANOS
  oscuro?: boolean
  className?: string
}) => (
  <span
    aria-hidden
    className={cn(
      'hexagono font-titulo inline-flex shrink-0 items-center justify-center font-bold tracking-wide',
      oscuro ? 'bg-lima text-negro' : 'bg-negro text-lima',
      TAMANOS[tamano],
      className,
    )}
  >
    {iniciales(nombre)}
  </span>
)
