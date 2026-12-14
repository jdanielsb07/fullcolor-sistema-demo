import type { ReactNode } from 'react'

export const EncabezadoPagina = ({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string
  descripcion?: ReactNode
  acciones?: ReactNode
}) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
    <div className="min-w-0">
      <h1 className="font-titulo text-3xl font-extrabold tracking-tight text-negro">{titulo}</h1>
      {descripcion && <p className="mt-1.5 max-w-2xl text-sm text-texto-suave">{descripcion}</p>}
    </div>
    {acciones && <div className="flex flex-wrap items-center gap-2.5">{acciones}</div>}
  </div>
)
