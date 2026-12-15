'use client'

import { TrendingUp } from 'lucide-react'
import type { Cliente } from '@/types'
import { useDemo } from '@/store/demo'
import { textoPeriodo, type SugerenciaNivel } from '@/lib/clientes'
import { Boton } from '@/components/ui/Boton'

/** "Este cliente podría subir a Frecuente (8 pedidos en 3 meses)". Solo el administrador acepta. */
export const AvisoSugerencia = ({ cliente, sugerencia, puedeDecidir }: { cliente: Cliente; sugerencia: SugerenciaNivel; puedeDecidir: boolean }) => {
  const niveles = useDemo((s) => s.datos.niveles)
  const actualizarCliente = useDemo((s) => s.actualizarCliente)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const destino = niveles[sugerencia.hacia].nombre

  const aceptar = () => {
    actualizarCliente(cliente.id, { nivel: sugerencia.hacia })
    registrarEvento({
      tipo: 'cliente',
      descripcion: `aceptó la sugerencia y subió a ${cliente.nombre} a nivel ${destino}`,
      referencia: { tipo: 'cliente', id: cliente.id, etiqueta: cliente.nombre },
    })
    mostrarAviso({ tipo: 'exito', titulo: `${cliente.nombre} ahora es ${destino}`, mensaje: 'Sus siguientes cotizaciones ya llevan los beneficios del nivel.' })
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-azul/30 bg-azul-suave p-2.5 pl-5">
      <TrendingUp className="size-5 text-azul" />
      <p className="min-w-0 flex-1 text-sm">
        <b>Este cliente podría subir a {destino}</b> ({sugerencia.pedidos} pedidos en {textoPeriodo(sugerencia.dias)}).
        {!puedeDecidir && <span className="text-texto-suave"> Lo decide el administrador.</span>}
      </p>
      {puedeDecidir && (
        <Boton tamano="sm" onClick={aceptar}>
          Subir a {destino}
        </Boton>
      )}
    </div>
  )
}
