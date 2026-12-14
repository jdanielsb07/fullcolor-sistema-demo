'use client'

import { use } from 'react'
import { notFound } from 'next/navigation'
import { CheckCircle2, Construction } from 'lucide-react'
import { MODULOS } from '@/lib/modulos'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Insignia } from '@/components/ui/Insignia'

/** Pantalla "En desarrollo" para los módulos que muestran el alcance completo del sistema. */
export default function ProximamentePage({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = use(params)
  const def = MODULOS.find((m) => m.ruta === `/proximamente/${modulo}`)
  if (!def?.proximamente) notFound()

  return (
    <>
      <EncabezadoPagina titulo={def.nombre} descripcion={def.proximamente.descripcion} />
      <Tarjeta className="flex flex-col gap-10 p-10 md:flex-row md:items-center">
        <span className="hexagono flex size-24 shrink-0 items-center justify-center bg-negro text-lima">
          <def.icono className="size-10" />
        </span>
        <div>
          <Insignia tono="alerta"><Construction /> En desarrollo</Insignia>
          <h2 className="font-titulo mt-2.5 text-2xl font-extrabold">Este módulo llega en una siguiente etapa</h2>
          <p className="mt-1.5 text-sm text-texto-suave">Lo que va a incluir:</p>
          <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            {def.proximamente.incluye.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-lima-texto" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </Tarjeta>
    </>
  )
}
