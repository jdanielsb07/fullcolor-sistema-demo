'use client'

import { useState } from 'react'
import { Copy, Crown, Lock, Save } from 'lucide-react'
import type { Rol } from '@/types'
import { useDemo } from '@/store/demo'
import { ACCIONES, ALCANCES, MODULOS_EDITABLES, alternarPermiso, esPermisoBloqueado } from '@/lib/roles'
import { crearId } from '@/lib/ids'
import { duplicarRol } from '@/lib/roles'
import { cn } from '@/lib/cn'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Campo, Entrada, Selector } from '@/components/ui/Campo'
import { Avatar } from '@/components/ui/Avatar'
import { Insignia } from '@/components/ui/Insignia'

/**
 * Editor de un rol: nombre → módulos con acceso → por módulo ver/crear/editar/eliminar/montos
 * → limitar a un área. Los cambios se guardan juntos con "Guardar".
 * Se monta con `key={rol.id}`: al elegir otro rol, el borrador empieza de cero.
 */
export const EditorRol = ({ rol, editable, alDuplicar }: { rol: Rol; editable: boolean; alDuplicar: (id: string) => void }) => {
  const { usuarios, areas } = useDemo((s) => s.datos)
  const guardarRol = useDemo((s) => s.guardarRol)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [borrador, setBorrador] = useState<Rol>(() => structuredClone(rol))

  const cambios = JSON.stringify(borrador) !== JSON.stringify(rol)
  const personas = usuarios.filter((u) => u.rolIds.includes(rol.id))
  const ref = (r: Rol) => ({ tipo: 'rol' as const, id: r.id, etiqueta: r.nombre })

  const guardar = () => {
    const limpio: Rol = { ...borrador, nombre: borrador.nombre.trim() || rol.nombre, areaId: borrador.alcance === 'area' ? borrador.areaId : null }
    guardarRol(limpio)
    const modulos = MODULOS_EDITABLES.filter((m) => limpio.permisos[m.id]?.ver).length
    registrarEvento({
      tipo: 'rol',
      descripcion: `actualizó el rol "${limpio.nombre}": ${modulos} módulos, alcance "${ALCANCES.find((a) => a.id === limpio.alcance)?.nombre}"`,
      referencia: ref(limpio),
    })
    mostrarAviso({ tipo: 'exito', titulo: 'Rol guardado', mensaje: `Las ${personas.length} personas con este rol ya ven los cambios.` })
  }

  const duplicar = () => {
    const copia = duplicarRol(rol, crearId('rol'))
    guardarRol(copia)
    registrarEvento({ tipo: 'rol', descripcion: `creó el rol "${copia.nombre}" duplicando "${rol.nombre}"`, referencia: ref(copia) })
    mostrarAviso({ tipo: 'exito', titulo: 'Rol duplicado', mensaje: 'Ajusta el nombre y los permisos de la copia.' })
    alDuplicar(copia.id)
  }

  return (
    <Tarjeta className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-titulo text-xl font-bold">{rol.nombre}</h2>
          {rol.esAdministrador && <Insignia tono="oscuro"><Crown /> Administrador</Insignia>}
        </div>
        {editable && (
          <div className="flex gap-2.5">
            <Boton variante="secundario" tamano="sm" onClick={duplicar}><Copy /> Duplicar rol</Boton>
            <Boton tamano="sm" disabled={!cambios} onClick={guardar}><Save /> Guardar</Boton>
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-2.5 md:grid-cols-2">
        <Campo etiqueta="Nombre del rol">
          <Entrada value={borrador.nombre} disabled={!editable} onChange={(e) => setBorrador({ ...borrador, nombre: e.target.value })} />
        </Campo>
        <Campo etiqueta="Descripción">
          <Entrada value={borrador.descripcion} disabled={!editable} onChange={(e) => setBorrador({ ...borrador, descripcion: e.target.value })} />
        </Campo>
        <Campo etiqueta="Qué pedidos ve" ayuda={ALCANCES.find((a) => a.id === borrador.alcance)?.descripcion}>
          <Selector
            value={borrador.alcance}
            disabled={!editable || rol.esAdministrador}
            onChange={(e) => setBorrador({ ...borrador, alcance: e.target.value as Rol['alcance'] })}
          >
            {ALCANCES.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </Selector>
        </Campo>
        {borrador.alcance === 'area' && (
          <Campo etiqueta="Limitar al área">
            <Selector value={borrador.areaId ?? ''} disabled={!editable} onChange={(e) => setBorrador({ ...borrador, areaId: e.target.value || null })}>
              <option value="">La de cada persona</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </Selector>
          </Campo>
        )}
      </div>

      <div className="mt-5 overflow-x-auto rounded-lg border border-borde">
        <table className="w-full text-sm">
          <thead className="font-titulo bg-superficie text-xs tracking-wide text-texto-suave uppercase">
            <tr>
              <th className="px-2.5 py-2.5 text-left font-semibold">Módulo</th>
              {ACCIONES.map((a) => (
                <th key={a.id} className="px-1.5 py-2.5 text-center font-semibold">{a.nombre}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULOS_EDITABLES.map((m) => {
              const p = borrador.permisos[m.id]
              return (
                <tr key={m.id} className={cn('border-t border-borde', !p?.ver && 'text-texto-suave')}>
                  <td className="px-2.5 py-1.5">
                    <span className="flex items-center gap-1.5">
                      <m.icono className="size-4 shrink-0" /> {m.nombre}
                      {m.proximamente && <span className="text-xs text-texto-tenue">(próximamente)</span>}
                    </span>
                  </td>
                  {ACCIONES.map((a) => {
                    const bloqueado = esPermisoBloqueado(rol, m.id, a.id)
                    return (
                      <td key={a.id} className="px-1.5 py-1.5 text-center">
                        {bloqueado ? (
                          <span title="El Administrador siempre conserva la gestión de roles"><Lock className="mx-auto size-4 text-texto-tenue" /></span>
                        ) : (
                          <input
                            type="checkbox"
                            aria-label={`${m.nombre}: ${a.nombre}`}
                            className="size-4 cursor-pointer accent-azul disabled:cursor-not-allowed"
                            checked={p?.[a.id] ?? false}
                            disabled={!editable}
                            onChange={() => setBorrador({ ...borrador, permisos: { ...borrador.permisos, [m.id]: alternarPermiso(p, a.id) } })}
                          />
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-1.5 text-xs text-texto-tenue">Marcar cualquier acción activa «Ver»; quitar «Ver» quita todo el módulo.</p>

      <div className="mt-5">
        <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Personas con este rol · {personas.length}</p>
        <div className="mt-1.5 flex flex-wrap gap-2.5">
          {personas.length === 0 && <span className="text-sm text-texto-suave">Nadie todavía. Asígnalo desde la pestaña Personas.</span>}
          {personas.map((u) => (
            <span key={u.id} className="flex items-center gap-1.5 rounded-full border border-borde py-0.5 pr-2.5 pl-0.5 text-sm">
              <Avatar nombre={u.nombre} tamano="sm" /> {u.nombre}
            </span>
          ))}
        </div>
      </div>
    </Tarjeta>
  )
}
