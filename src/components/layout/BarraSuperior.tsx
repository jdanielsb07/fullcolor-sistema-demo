'use client'

import { FlaskConical, Search } from 'lucide-react'
import { Campana } from './Campana'
import { SelectorUsuario } from './SelectorUsuario'

export const BarraSuperior = () => (
  <header className="no-imprimir sticky top-0 z-30 flex h-16 items-center gap-5 border-b border-borde bg-white/90 px-5 backdrop-blur lg:px-10">
    <label className="relative flex max-w-md flex-1 items-center">
      <span className="sr-only">Buscar</span>
      <Search className="pointer-events-none absolute left-2.5 size-4 text-texto-tenue" />
      <input
        type="search"
        placeholder="Buscar pedido, folio o cliente…"
        className="h-10 w-full rounded-xl border border-borde bg-superficie pr-2.5 pl-10 text-sm outline-none placeholder:text-texto-tenue focus:border-azul focus:bg-white focus:ring-2 focus:ring-azul/15"
      />
    </label>

    <div className="ml-auto flex items-center gap-2.5">
      <span
        title="Datos de ejemplo. Los cambios se guardan solo en este navegador."
        className="inline-flex items-center gap-1.5 rounded-full border border-lima bg-lima-suave px-2.5 py-1 text-xs font-semibold text-lima-texto"
      >
        <FlaskConical className="size-3.5" /> Modo demo
      </span>
      <Campana />
      <SelectorUsuario />
    </div>
  </header>
)
