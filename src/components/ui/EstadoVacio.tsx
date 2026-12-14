import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/** Mensaje para pantallas o listas sin contenido, con el hexágono de la marca. */
export const EstadoVacio = ({
  icono: Icono,
  titulo,
  descripcion,
  children,
}: {
  icono: LucideIcon
  titulo: string
  descripcion?: ReactNode
  children?: ReactNode
}) => (
  <div className="flex flex-col items-center justify-center px-5 py-15 text-center">
    <span className="hexagono flex size-16 items-center justify-center bg-negro text-lima">
      <Icono className="size-7" />
    </span>
    <h2 className="font-titulo mt-5 text-xl font-bold">{titulo}</h2>
    {descripcion && <p className="mt-1.5 max-w-md text-sm text-texto-suave">{descripcion}</p>}
    {children && <div className="mt-5 flex flex-wrap justify-center gap-2.5">{children}</div>}
  </div>
)
