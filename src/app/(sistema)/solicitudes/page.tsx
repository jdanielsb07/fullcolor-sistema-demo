'use client'

import { useState } from 'react'
import { Check, PackagePlus, Plus, X, Zap } from 'lucide-react'
import type { SolicitudCompra } from '@/types'
import { porId, useDemo, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { INSUMOS_COMUNES } from '@/data/solicitudes'
import { crearId, siguienteFolio } from '@/lib/ids'
import { formatoFechaHora, formatoNumero } from '@/lib/formato'
import { cn } from '@/lib/cn'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Modal } from '@/components/ui/Modal'
import { AreaTexto, Campo, Casilla, Entrada } from '@/components/ui/Campo'
import { Insignia, type TonoInsignia } from '@/components/ui/Insignia'
import { Avatar } from '@/components/ui/Avatar'
import { EstadoVacio } from '@/components/ui/EstadoVacio'

const ESTADO: Record<SolicitudCompra['estado'], { texto: string; tono: TonoInsignia }> = {
  pendiente: { texto: 'Pendiente', tono: 'alerta' },
  aprobada: { texto: 'Aprobada', tono: 'lima' },
  rechazada: { texto: 'Rechazada', tono: 'peligro' },
}

/** Solicitudes de compra: los operadores piden un insumo y Compras lo aprueba o rechaza. */
export default function SolicitudesPage() {
  const usuario = useUsuarioActual()
  const puedo = usePuede()
  const { solicitudes, usuarios, areas } = useDemo((s) => s.datos)
  const guardarSolicitud = useDemo((s) => s.guardarSolicitud)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [nueva, setNueva] = useState(false)
  const [resolver, setResolver] = useState<{ solicitud: SolicitudCompra; aprobar: boolean } | null>(null)

  // Quien aprueba ve todas; los demás, solo las suyas.
  const resuelve = puedo('solicitudes', 'editar')
  const visibles = solicitudes.filter((s) => resuelve || s.usuarioId === usuario.id)
  const pendientes = visibles.filter((s) => s.estado === 'pendiente')
  const resueltas = visibles.filter((s) => s.estado !== 'pendiente')

  const fila = (s: SolicitudCompra) => {
    const quien = porId(usuarios, s.usuarioId)
    const resolvio = porId(usuarios, s.resueltaPorId)
    return (
      <li key={s.id} className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-b border-borde p-5 last:border-0">
        <div className="min-w-0 flex-1 basis-72">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-titulo font-bold">{s.folio}</span>
            <Insignia tono={ESTADO[s.estado].tono}>{ESTADO[s.estado].texto}</Insignia>
            {s.urgente && s.estado === 'pendiente' && <Insignia tono="peligro"><Zap /> Urgente</Insignia>}
          </div>
          <p className="mt-0.5 font-semibold">
            {formatoNumero(s.cantidad)} {s.unidad} · {s.insumo}
          </p>
          <p className="text-sm text-texto-suave">{s.motivo}</p>
          {s.nota && (
            <p className="mt-1 text-sm">
              <b>{resolvio?.nombre.split(' ')[0] ?? 'Compras'}:</b> {s.nota}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2.5 text-sm text-texto-suave">
          {quien && <Avatar nombre={quien.nombre} tamano="sm" />}
          <span>
            <span className="block font-semibold text-texto">{quien?.nombre}</span>
            <span className="block text-xs">{porId(areas, s.areaId)?.nombre ?? '—'} · {formatoFechaHora(s.fecha)}</span>
          </span>
        </div>
        {resuelve && s.estado === 'pendiente' && (
          <div className="flex gap-1.5">
            <Boton variante="secundario" tamano="sm" onClick={() => setResolver({ solicitud: s, aprobar: false })}><X /> Rechazar</Boton>
            <Boton tamano="sm" onClick={() => setResolver({ solicitud: s, aprobar: true })}><Check /> Aprobar</Boton>
          </div>
        )}
      </li>
    )
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Solicitudes de compra"
        descripcion={resuelve ? 'Los operadores piden lo que les falta; tú apruebas o rechazas.' : 'Pide aquí el material que te falta; Compras lo aprueba.'}
        acciones={
          puedo('solicitudes', 'crear') && (
            <Boton onClick={() => setNueva(true)}>
              <Plus /> Nueva solicitud
            </Boton>
          )
        }
      />

      <h2 className="font-titulo mb-2.5 text-lg font-bold">Pendientes · {pendientes.length}</h2>
      <Tarjeta className="mb-10">
        {pendientes.length === 0 ? (
          <EstadoVacio icono={PackagePlus} titulo="Nada pendiente" descripcion="Todas las solicitudes están resueltas." />
        ) : (
          <ul>{pendientes.sort((a, b) => Number(b.urgente) - Number(a.urgente)).map(fila)}</ul>
        )}
      </Tarjeta>

      {resueltas.length > 0 && (
        <>
          <h2 className="font-titulo mb-2.5 text-lg font-bold">Resueltas</h2>
          <Tarjeta>
            <ul>{resueltas.map(fila)}</ul>
          </Tarjeta>
        </>
      )}

      {nueva && (
        <ModalNuevaSolicitud
          alCerrar={() => setNueva(false)}
          alGuardar={(datos) => {
            const solicitud: SolicitudCompra = {
              ...datos,
              id: crearId('sc'),
              folio: siguienteFolio(solicitudes.map((s) => s.folio), 'SC'),
              usuarioId: usuario.id,
              areaId: usuario.areaId,
              fecha: new Date().toISOString(),
              estado: 'pendiente',
              resueltaPorId: null,
              fechaResolucion: null,
              nota: '',
            }
            guardarSolicitud(solicitud)
            registrarEvento({ tipo: 'compras', descripcion: `pidió ${solicitud.cantidad} ${solicitud.unidad} de ${solicitud.insumo} (${solicitud.folio})`, referencia: null })
            mostrarAviso({ tipo: 'exito', titulo: `Solicitud ${solicitud.folio} enviada`, mensaje: 'Compras la verá en su lista de pendientes.' })
            setNueva(false)
          }}
        />
      )}

      {resolver && (
        <ModalResolver
          {...resolver}
          alCerrar={() => setResolver(null)}
          alConfirmar={(nota) => {
            const { solicitud, aprobar } = resolver
            guardarSolicitud({
              ...solicitud,
              estado: aprobar ? 'aprobada' : 'rechazada',
              resueltaPorId: usuario.id,
              fechaResolucion: new Date().toISOString(),
              nota,
            })
            registrarEvento({
              tipo: 'compras',
              descripcion: `${aprobar ? 'aprobó' : 'rechazó'} la solicitud ${solicitud.folio} (${solicitud.insumo}) de ${porId(usuarios, solicitud.usuarioId)?.nombre ?? '—'}`,
              referencia: null,
            })
            mostrarAviso({ tipo: aprobar ? 'exito' : 'info', titulo: `${solicitud.folio} ${aprobar ? 'aprobada' : 'rechazada'}` })
            setResolver(null)
          }}
        />
      )}
    </>
  )
}

type DatosNueva = Pick<SolicitudCompra, 'insumo' | 'cantidad' | 'unidad' | 'motivo' | 'urgente'>

const ModalNuevaSolicitud = ({ alCerrar, alGuardar }: { alCerrar: () => void; alGuardar: (d: DatosNueva) => void }) => {
  const usuario = useUsuarioActual()
  const sugeridos = INSUMOS_COMUNES.filter((i) => !usuario.areaId || i.areaId === usuario.areaId)
  const primero = sugeridos[0] ?? INSUMOS_COMUNES[0]!
  const [insumo, setInsumo] = useState(primero.nombre)
  const [cantidad, setCantidad] = useState('1')
  const [unidad, setUnidad] = useState(primero.unidad)
  const [motivo, setMotivo] = useState('')
  const [urgente, setUrgente] = useState(false)
  const valida = insumo.trim() !== '' && Number(cantidad) > 0 && unidad.trim() !== ''

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo="Nueva solicitud de compra"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton
            disabled={!valida}
            onClick={() => alGuardar({ insumo: insumo.trim(), cantidad: Number(cantidad), unidad: unidad.trim(), motivo: motivo.trim() || 'Sin motivo.', urgente })}
          >
            Enviar a Compras
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2.5">
        <Campo etiqueta="Insumo" className="col-span-2">
          <Entrada
            list="insumos-comunes"
            value={insumo}
            onChange={(e) => {
              setInsumo(e.target.value)
              const conocido = INSUMOS_COMUNES.find((i) => i.nombre === e.target.value)
              if (conocido) setUnidad(conocido.unidad)
            }}
            autoFocus
          />
          <datalist id="insumos-comunes">
            {INSUMOS_COMUNES.map((i) => (
              <option key={i.nombre} value={i.nombre} />
            ))}
          </datalist>
        </Campo>
        <Campo etiqueta="Cantidad">
          <Entrada type="number" min={1} value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
        </Campo>
        <Campo etiqueta="Unidad">
          <Entrada value={unidad} onChange={(e) => setUnidad(e.target.value)} />
        </Campo>
        <Campo etiqueta="¿Para qué?" className="col-span-2">
          <AreaTexto value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej. Se acaba con el pedido de gorras." />
        </Campo>
        <Casilla etiqueta="Es urgente" checked={urgente} onChange={() => setUrgente((u) => !u)} />
      </div>
    </Modal>
  )
}

const ModalResolver = ({
  solicitud,
  aprobar,
  alCerrar,
  alConfirmar,
}: {
  solicitud: SolicitudCompra
  aprobar: boolean
  alCerrar: () => void
  alConfirmar: (nota: string) => void
}) => {
  const [nota, setNota] = useState('')
  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`${aprobar ? 'Aprobar' : 'Rechazar'} ${solicitud.folio}`}
      ancho="sm"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton variante={aprobar ? 'primario' : 'peligro'} onClick={() => alConfirmar(nota.trim())}>
            {aprobar ? 'Aprobar' : 'Rechazar'}
          </Boton>
        </>
      }
    >
      <p className={cn('mb-2.5 text-sm font-semibold')}>
        {formatoNumero(solicitud.cantidad)} {solicitud.unidad} · {solicitud.insumo}
      </p>
      <Campo etiqueta="Nota para quien pidió (opcional)">
        <AreaTexto value={nota} onChange={(e) => setNota(e.target.value)} placeholder={aprobar ? 'Ej. Llega el jueves.' : 'Ej. Hay existencia en almacén.'} autoFocus />
      </Campo>
    </Modal>
  )
}
