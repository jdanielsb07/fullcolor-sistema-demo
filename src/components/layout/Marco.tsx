'use client'

import { useEffect, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ShieldOff } from 'lucide-react'
import { useRolActual, useUsuarioActual } from '@/store/demo'
import { moduloPorRuta } from '@/lib/modulos'
import { puede } from '@/lib/permisos'
import { inicioDe } from '@/lib/navegacion'
import { BarraLateral } from './BarraLateral'
import { BarraSuperior } from './BarraSuperior'
import { AvisoDatosViejos } from './AvisoDatosViejos'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { BotonLink } from '@/components/ui/Boton'
import { Avisos } from '@/components/ui/Avisos'

/**
 * Marco de la app: barra lateral + barra superior + contenido.
 * También es el "guardia" de permisos: si el rol no puede ver el módulo de la ruta
 * actual, muestra "Sin acceso" en lugar de la pantalla.
 */
export const Marco = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname()
  const router = useRouter()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const modulo = moduloPorRuta(pathname)
  const permitido = !modulo || puede(usuario, rol, modulo.id, 'ver')
  // "/" es la entrada de todos (logo, Reiniciar demo): quien no tiene panel de Inicio
  // se manda a su pantalla de arranque en lugar de mostrarle "Sin acceso".
  const redirigir = modulo?.id === 'inicio' && !permitido

  useEffect(() => {
    if (redirigir) router.replace(inicioDe(usuario, rol))
  }, [redirigir, router, usuario, rol])

  return (
    <div className="flex min-h-screen bg-superficie">
      <BarraLateral />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior />
        <main className="flex-1 px-5 py-10 lg:px-10">
          <AvisoDatosViejos />
          {redirigir ? null : permitido ? (
            children
          ) : (
            <EstadoVacio
              icono={ShieldOff}
              titulo="Sin acceso a este módulo"
              descripcion={`El rol "${rol?.nombre ?? '—'}" no tiene permiso para ver "${modulo.nombre}". Así se ve cuando alguien intenta entrar a algo que no le toca.`}
            >
              <BotonLink href={inicioDe(usuario, rol)}>Ir a mi inicio</BotonLink>
            </EstadoVacio>
          )}
        </main>
      </div>
      <Avisos />
    </div>
  )
}
