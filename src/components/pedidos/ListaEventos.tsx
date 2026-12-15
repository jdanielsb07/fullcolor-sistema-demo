import Link from 'next/link'
import { Bot } from 'lucide-react'
import type { EventoBitacora, Usuario } from '@/types'
import { porId } from '@/store/demo'
import { formatoFechaHora, ocultarMontos } from '@/lib/formato'
import { Avatar } from '@/components/ui/Avatar'

/**
 * Lista de movimientos de la bitácora: "Ana López registró anticipo de $500.00 · 12 dic 11:40".
 * Si el rol no ve montos, las cantidades se ocultan.
 */
export const ListaEventos = ({
  eventos,
  usuarios,
  verMontos,
  conReferencia = false,
}: {
  eventos: EventoBitacora[]
  usuarios: Usuario[]
  verMontos: boolean
  conReferencia?: boolean
}) => (
  <ol className="flex flex-col">
    {eventos.map((e) => {
      const quien = porId(usuarios, e.usuarioId)
      const ruta =
        e.referencia?.tipo === 'pedido'
          ? `/pedidos/${e.referencia.id}`
          : e.referencia?.tipo === 'cliente'
            ? `/clientes/${e.referencia.id}`
            : e.referencia?.tipo === 'producto'
              ? '/productos'
              : null
      return (
        <li key={e.id} className="flex gap-2.5 border-b border-borde py-2.5 last:border-0">
          {quien ? (
            <Avatar nombre={quien.nombre} tamano="sm" />
          ) : (
            <span className="hexagono flex size-7 shrink-0 items-center justify-center bg-lima text-negro" title="Acción automática del sistema">
              <Bot className="size-3.5" />
            </span>
          )}
          <div className="min-w-0 flex-1 text-sm">
            <p>
              <b>{quien?.nombre ?? 'Sistema'}</b> {verMontos ? e.descripcion : ocultarMontos(e.descripcion)}
              {conReferencia && e.referencia && (
                <>
                  {' · '}
                  {ruta ? (
                    <Link href={ruta} className="font-semibold text-azul hover:underline">{e.referencia.etiqueta}</Link>
                  ) : (
                    <span className="font-semibold">{e.referencia.etiqueta}</span>
                  )}
                </>
              )}
            </p>
            <p className="text-xs text-texto-tenue">{formatoFechaHora(e.fecha)}</p>
          </div>
        </li>
      )
    })}
  </ol>
)
