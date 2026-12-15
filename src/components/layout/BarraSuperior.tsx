'use client'

import { FlaskConical } from 'lucide-react'
import { Buscador } from './Buscador'
import { Campana } from './Campana'
import { SelectorUsuario } from './SelectorUsuario'

export const BarraSuperior = () => (
  <header className="no-imprimir sticky top-0 z-30 flex h-16 items-center gap-5 border-b border-borde bg-white/90 px-5 backdrop-blur lg:px-10">
    <Buscador />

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
