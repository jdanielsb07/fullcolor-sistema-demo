'use client'

import { useState } from 'react'
import { ArrowRight, KeyRound, Trash2 } from 'lucide-react'
import type { Accion, ModuloId, Usuario } from '@/types'
import { porId, useDemo } from '@/store/demo'
import { ACCIONES, MODULOS_EDITABLES, alternarPermiso } from '@/lib/roles'
import { puede, rolEfectivo } from '@/lib/permisos'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { Campo, Casilla, Selector } from '@/components/ui/Campo'

/** Dar un permiso extra a UNA persona, por encima de su rol (ej. que Luis vea Producción). */
export const ModalPermisoExtra = ({ usuario, alCerrar }: { usuario: Usuario; alCerrar: () => void }) => {
  const actualizarUsuario = useDemo((s) => s.actualizarUsuario)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [extras, setExtras] = useState(() => structuredClone(usuario.permisosExtra))
  const [modulo, setModulo] = useState<ModuloId>('produccion')

  const nombreModulo = (id: string) => MODULOS_EDITABLES.find((m) => m.id === id)?.nombre ?? id
  const activos = Object.entries(extras).filter(([, p]) => p?.ver)

  const guardar = () => {
    const limpio = Object.fromEntries(Object.entries(extras).filter(([, p]) => p?.ver))
    actualizarUsuario(usuario.id, { permisosExtra: limpio })
    registrarEvento({
      tipo: 'rol',
      descripcion:
        Object.keys(limpio).length === 0
          ? `quitó los permisos extra de ${usuario.nombre}`
          : `dio permisos extra a ${usuario.nombre}: ${Object.keys(limpio).map(nombreModulo).join(', ')}`,
      referencia: { tipo: 'usuario', id: usuario.id, etiqueta: usuario.nombre },
    })
    mostrarAviso({ tipo: 'exito', titulo: 'Permisos extra guardados' })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Permiso extra · ${usuario.nombre}`}
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton onClick={guardar}><KeyRound /> Guardar</Boton>
        </>
      }
    >
      <p className="mb-5 text-sm text-texto-suave">Se suma a lo que ya le da su rol, solo para esta persona.</p>
      <Campo etiqueta="Módulo">
        <Selector value={modulo} onChange={(e) => setModulo(e.target.value as ModuloId)}>
          {MODULOS_EDITABLES.map((m) => (
            <option key={m.id} value={m.id}>{m.nombre}</option>
          ))}
        </Selector>
      </Campo>
      <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5">
        {ACCIONES.map((a) => (
          <Casilla
            key={a.id}
            etiqueta={a.nombre}
            checked={extras[modulo]?.[a.id] ?? false}
            onChange={() => setExtras({ ...extras, [modulo]: alternarPermiso(extras[modulo], a.id as Accion) })}
          />
        ))}
      </div>

      {activos.length > 0 && (
        <div className="mt-5 border-t border-borde pt-2.5">
          <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Permisos extra de esta persona</p>
          <ul className="mt-1.5">
            {activos.map(([id, p]) => (
              <li key={id} className="flex items-center justify-between gap-2.5 py-1 text-sm">
                <span>
                  <b>{nombreModulo(id)}</b>:{' '}
                  {ACCIONES.filter((a) => p?.[a.id]).map((a) => a.nombre.toLowerCase()).join(', ')}
                </span>
                <button
                  type="button"
                  aria-label={`Quitar ${nombreModulo(id)}`}
                  onClick={() => setExtras(Object.fromEntries(Object.entries(extras).filter(([k]) => k !== id)))}
                  className="rounded-md p-1 text-texto-tenue hover:bg-peligro-suave hover:text-peligro"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  )
}

/** "Reasignar trabajos": cuando alguien falta, pasa todos sus pedidos activos a otra persona. */
export const ModalReasignarTrabajos = ({ usuario, alCerrar }: { usuario: Usuario; alCerrar: () => void }) => {
  const { usuarios, roles, pedidos } = useDemo((s) => s.datos)
  const actualizarPedido = useDemo((s) => s.actualizarPedido)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const trabajos = pedidos.filter((p) => p.fechaCierre === null && p.responsableId === usuario.id)
  const candidatos = usuarios.filter((u) => {
    const rol = rolEfectivo(u, roles)
    return u.id !== usuario.id && u.activo && (puede(u, rol, 'pedidos', 'editar') || puede(u, rol, 'mis-trabajos', 'editar'))
  })
  // Sugerir primero a alguien con el mismo puesto.
  const sugerido = candidatos.find((u) => u.puesto === usuario.puesto) ?? candidatos[0]
  const [destino, setDestino] = useState(sugerido?.id ?? '')
  const nuevo = porId(usuarios, destino)

  const reasignar = () => {
    if (!nuevo) return
    for (const p of trabajos) {
      actualizarPedido(p.id, { responsableId: nuevo.id })
      registrarEvento({
        tipo: 'pedido',
        descripcion: `reasignó el pedido de ${usuario.nombre} a ${nuevo.nombre}`,
        referencia: { tipo: 'pedido', id: p.id, etiqueta: p.folio },
      })
    }
    registrarEvento({
      tipo: 'usuario',
      descripcion: `pasó ${trabajos.length} trabajos de ${usuario.nombre} a ${nuevo.nombre}`,
      referencia: { tipo: 'usuario', id: usuario.id, etiqueta: usuario.nombre },
    })
    mostrarAviso({ tipo: 'exito', titulo: `${trabajos.length} trabajos reasignados`, mensaje: `Ahora aparecen en "Mis trabajos" de ${nuevo.nombre}.` })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Reasignar trabajos de ${usuario.nombre}`}
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton disabled={!nuevo || trabajos.length === 0} onClick={reasignar}>
            Pasar {trabajos.length} trabajos <ArrowRight />
          </Boton>
        </>
      }
    >
      {trabajos.length === 0 ? (
        <p className="text-sm text-texto-suave">{usuario.nombre} no tiene trabajos activos asignados.</p>
      ) : (
        <>
          <p className="text-sm text-texto-suave">Trabajos activos a su nombre:</p>
          <ul className="mt-1.5 mb-5 flex flex-wrap gap-1.5">
            {trabajos.map((p) => (
              <li key={p.id} className="rounded-md bg-superficie px-1.5 py-0.5 text-sm font-semibold">{p.folio}</li>
            ))}
          </ul>
          <Campo etiqueta="Pasarlos a">
            <Selector value={destino} onChange={(e) => setDestino(e.target.value)}>
              {candidatos.map((u) => (
                <option key={u.id} value={u.id}>{u.nombre} · {u.puesto}</option>
              ))}
            </Selector>
          </Campo>
        </>
      )}
    </Modal>
  )
}
