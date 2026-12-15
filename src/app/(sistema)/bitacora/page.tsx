'use client'

import { useState } from 'react'
import { History, Search } from 'lucide-react'
import type { TipoEvento } from '@/types'
import { useDemo } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { FILTROS_BITACORA } from '@/data/bitacora'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Entrada, Selector } from '@/components/ui/Campo'
import { Pestanas } from '@/components/ui/Pestanas'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { ListaEventos } from '@/components/pedidos/ListaEventos'

const POR_PAGINA = 40

/** Bitácora general: quién hizo qué, cuándo y en qué pedido o cliente. Incluye cambios de roles. */
export default function BitacoraPage() {
  const puedo = usePuede()
  const { bitacora, usuarios } = useDemo((s) => s.datos)
  const [tipo, setTipo] = useState<TipoEvento | 'todos'>('todos')
  const [persona, setPersona] = useState('todas')
  const [texto, setTexto] = useState('')
  const [mostrar, setMostrar] = useState(POR_PAGINA)

  const t = texto.trim().toLowerCase()
  const filtrados = bitacora
    .filter((e) => tipo === 'todos' || e.tipo === tipo)
    .filter((e) => persona === 'todas' || e.usuarioId === persona)
    .filter((e) => !t || `${e.descripcion} ${e.referencia?.etiqueta ?? ''}`.toLowerCase().includes(t))

  return (
    <>
      <EncabezadoPagina titulo="Bitácora" descripcion="Todo lo que pasa en el sistema queda registrado. Nada depende de la memoria de alguien." />

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <Pestanas
          valor={tipo}
          alCambiar={(v) => {
            setTipo(v)
            setMostrar(POR_PAGINA)
          }}
          opciones={FILTROS_BITACORA}
        />
        <Selector value={persona} onChange={(e) => setPersona(e.target.value)} className="w-auto" aria-label="Persona">
          <option value="todas">Todas las personas</option>
          <option value="sistema">Sistema (automático)</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>{u.nombre}</option>
          ))}
        </Selector>
        <label className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-2.5 size-4 text-texto-tenue" />
          <Entrada className="pl-10" placeholder="Buscar folio o acción…" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar en la bitácora" />
        </label>
      </div>

      <Tarjeta className="px-5 py-1.5">
        {filtrados.length === 0 ? (
          <EstadoVacio icono={History} titulo="Sin movimientos con esos filtros" />
        ) : (
          <ListaEventos eventos={filtrados.slice(0, mostrar)} usuarios={usuarios} verMontos={puedo('bitacora', 'verMontos')} conReferencia />
        )}
      </Tarjeta>
      {filtrados.length > mostrar && (
        <div className="mt-5 flex justify-center">
          <Boton variante="secundario" onClick={() => setMostrar((m) => m + POR_PAGINA)}>
            Ver más ({filtrados.length - mostrar} restantes)
          </Boton>
        </div>
      )}
    </>
  )
}
