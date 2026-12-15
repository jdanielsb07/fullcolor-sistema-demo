'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useRolActual, useUsuarioActual } from '@/store/demo'
import { inicioDe, modulosVisibles } from '@/lib/navegacion'
import { moduloPorRuta, type DefModulo } from '@/lib/modulos'
import { cn } from '@/lib/cn'

const GRUPOS: { id: DefModulo['grupo']; titulo: string | null }[] = [
  { id: 'operacion', titulo: null },
  { id: 'administracion', titulo: 'Administración' },
  { id: 'proximamente', titulo: 'Próximamente' },
]

export const BarraLateral = () => {
  const pathname = usePathname()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const modulos = modulosVisibles(usuario, rol)
  const activo = moduloPorRuta(pathname)?.id

  return (
    <aside className="no-imprimir sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-negro text-white max-lg:w-18">
      <Link href={inicioDe(usuario, rol)} className="flex items-center gap-2.5 px-5 py-5 max-lg:justify-center max-lg:px-2.5">
        {/* Logo oficial tomado de la plantilla. Si llega una versión SVG, reemplazar public/logo.webp. */}
        <Image src="/logo.webp" alt="FullColor" width={40} height={46} priority className="shrink-0" />
        <div className="leading-none max-lg:hidden">
          <p className="font-titulo text-lg font-black tracking-wide text-lima">FULL COLOR</p>
          <p className="mt-1 text-[0.6875rem] tracking-wider text-white/50 uppercase">Impresos y Promocionales</p>
        </div>
      </Link>

      <nav aria-label="Módulos" className="flex-1 overflow-y-auto px-2.5 pb-5">
        {GRUPOS.map((grupo) => {
          const items = modulos.filter((m) => m.grupo === grupo.id)
          if (items.length === 0) return null
          return (
            <div key={grupo.id} className="mt-5 first:mt-0">
              {grupo.titulo && (
                <p className="px-2.5 pb-1.5 text-[0.6875rem] font-semibold tracking-wider text-white/40 uppercase max-lg:hidden">
                  {grupo.titulo}
                </p>
              )}
              <ul className="flex flex-col gap-1">
                {items.map((m) => {
                  const esActivo = activo === m.id
                  const Icono = m.icono
                  return (
                    <li key={m.id}>
                      <Link
                        href={m.ruta}
                        title={m.nombre}
                        aria-current={esActivo ? 'page' : undefined}
                        className={cn(
                          'relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors max-lg:justify-center',
                          esActivo ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white',
                          m.proximamente && !esActivo && 'text-white/40',
                        )}
                      >
                        {esActivo && <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r bg-lima" aria-hidden />}
                        <Icono className={cn('size-4.5 shrink-0', esActivo && 'text-lima')} />
                        <span className="truncate max-lg:hidden">{m.nombre}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
