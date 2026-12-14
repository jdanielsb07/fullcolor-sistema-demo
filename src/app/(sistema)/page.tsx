'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ClipboardList, History, Users, UserCog } from 'lucide-react'
import { useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { puede } from '@/lib/permisos'
import { inicioDe } from '@/lib/navegacion'
import { EnConstruccion } from '@/components/ui/EnConstruccion'
import { Tarjeta } from '@/components/ui/Tarjeta'

export default function InicioPage() {
  const router = useRouter()
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const datos = useDemo((s) => s.datos)
  const esPanel = puede(usuario, rol, 'inicio', 'ver')

  // Los roles sin panel de inicio van directo a "Mis trabajos".
  useEffect(() => {
    if (!esPanel) router.replace(inicioDe(usuario, rol))
  }, [esPanel, router, usuario, rol])

  if (!esPanel) return null

  const resumen = [
    { icono: UserCog, etiqueta: 'Personas', valor: datos.usuarios.length },
    { icono: Users, etiqueta: 'Clientes', valor: datos.clientes.length },
    { icono: ClipboardList, etiqueta: 'Pedidos activos', valor: datos.pedidos.filter((p) => p.fechaCierre === null).length },
    { icono: History, etiqueta: 'Movimientos en bitácora', valor: datos.bitacora.length },
  ]

  return (
    <>
      <EnConstruccion titulo={`Hola, ${usuario.nombre.split(' ')[0]}`} fase={6} />
      <p className="mt-10 mb-2.5 text-xs font-semibold tracking-wider text-texto-tenue uppercase">Datos de ejemplo cargados (Fase 1)</p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {resumen.map((r) => (
          <Tarjeta key={r.etiqueta} className="flex items-center gap-5 p-5">
            <span className="hexagono flex size-11 items-center justify-center bg-negro text-lima">
              <r.icono className="size-5" />
            </span>
            <div>
              <p className="font-titulo text-3xl font-extrabold leading-none">{r.valor}</p>
              <p className="mt-1 text-sm text-texto-suave">{r.etiqueta}</p>
            </div>
          </Tarjeta>
        ))}
      </div>
    </>
  )
}
