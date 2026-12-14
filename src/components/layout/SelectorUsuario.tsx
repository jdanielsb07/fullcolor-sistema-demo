'use client'

import { useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ChevronDown, RotateCcw } from 'lucide-react'
import { useDemo, useUsuarioActual } from '@/store/demo'
import { USUARIOS_DESTACADOS } from '@/data'
import { inicioDe } from '@/lib/navegacion'
import { useClickFuera } from '@/hooks/useClickFuera'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { cn } from '@/lib/cn'

/**
 * "Entrar como": cambia de persona para mostrar qué ve cada rol.
 * Es la pieza clave de la presentación. En el sistema real esto será el inicio de sesión.
 */
export const SelectorUsuario = () => {
  const router = useRouter()
  const usuario = useUsuarioActual()
  const { usuarios, roles } = useDemo((s) => s.datos)
  const cambiarUsuario = useDemo((s) => s.cambiarUsuario)
  const reiniciarDemo = useDemo((s) => s.reiniciarDemo)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [abierto, setAbierto] = useState(false)
  const [confirmarReinicio, setConfirmarReinicio] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const cerrar = useCallback(() => setAbierto(false), [])
  useClickFuera(ref, abierto, cerrar)

  const rolDe = (rolId: string) => roles.find((r) => r.id === rolId)
  const destacados = USUARIOS_DESTACADOS.map((id) => usuarios.find((u) => u.id === id)).filter((u) => u !== undefined)
  const otros = usuarios.filter((u) => !USUARIOS_DESTACADOS.includes(u.id))

  const entrarComo = (id: string) => {
    const nuevo = usuarios.find((u) => u.id === id)
    if (!nuevo) return
    cambiarUsuario(id)
    setAbierto(false)
    router.push(inicioDe(nuevo, rolDe(nuevo.rolId)))
    if (id !== usuario.id) {
      mostrarAviso({ tipo: 'info', titulo: `Ahora estás como ${nuevo.nombre}`, mensaje: `Rol: ${rolDe(nuevo.rolId)?.nombre ?? '—'}` })
    }
  }

  const opcion = (u: (typeof usuarios)[number]) => (
    <li key={u.id}>
      <button
        type="button"
        onClick={() => entrarComo(u.id)}
        className={cn('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left hover:bg-superficie', u.id === usuario.id && 'bg-azul-suave')}
      >
        <Avatar nombre={u.nombre} tamano="sm" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{u.nombre}</span>
          <span className="block truncate text-xs text-texto-suave">{rolDe(u.rolId)?.nombre}</span>
        </span>
        {u.id === usuario.id && <Check className="size-4 text-azul" />}
      </button>
    </li>
  )

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-xl border border-borde bg-white py-1 pr-2.5 pl-1 shadow-suave hover:bg-superficie"
      >
        <Avatar nombre={usuario.nombre} tamano="sm" />
        <span className="text-left leading-tight max-md:hidden">
          <span className="block text-sm font-semibold">{usuario.nombre}</span>
          <span className="block text-xs text-texto-suave">{rolDe(usuario.rolId)?.nombre}</span>
        </span>
        <ChevronDown className="size-4 text-texto-tenue" />
      </button>

      {abierto && (
        <div role="menu" className="absolute top-full right-0 z-40 mt-1.5 w-80 rounded-xl border border-borde bg-white p-1.5 shadow-flotante">
          <p className="px-2.5 pt-1.5 pb-1 text-[0.6875rem] font-semibold tracking-wider text-texto-tenue uppercase">Entrar como</p>
          <ul>{destacados.map(opcion)}</ul>
          <p className="mt-1.5 border-t border-borde px-2.5 pt-2.5 pb-1 text-[0.6875rem] font-semibold tracking-wider text-texto-tenue uppercase">Más personas</p>
          <ul className="max-h-48 overflow-y-auto">{otros.map(opcion)}</ul>
          <div className="mt-1.5 border-t border-borde pt-1.5">
            <button
              type="button"
              onClick={() => {
                setAbierto(false)
                setConfirmarReinicio(true)
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-texto-suave hover:bg-superficie hover:text-texto"
            >
              <RotateCcw className="size-4" /> Reiniciar demo
            </button>
          </div>
        </div>
      )}

      <Modal
        abierto={confirmarReinicio}
        alCerrar={() => setConfirmarReinicio(false)}
        titulo="¿Reiniciar la demo?"
        ancho="sm"
        pie={
          <>
            <Boton variante="secundario" onClick={() => setConfirmarReinicio(false)}>Cancelar</Boton>
            <Boton
              variante="oscuro"
              onClick={() => {
                reiniciarDemo()
                setConfirmarReinicio(false)
                router.push('/')
              }}
            >
              <RotateCcw /> Reiniciar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-texto-suave">
          Se borran todos los cambios hechos durante la presentación (pedidos movidos, cotizaciones, roles) y se
          restauran los datos de ejemplo.
        </p>
      </Modal>
    </div>
  )
}
