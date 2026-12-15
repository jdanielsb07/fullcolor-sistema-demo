'use client'

import { useState } from 'react'
import { Crown, KeyRound, Shuffle, X } from 'lucide-react'
import type { Usuario } from '@/types'
import { porId, useDemo, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { alternarRol, resumenRol, validarRolesPersona } from '@/lib/roles'
import { AREA_DISENO } from '@/lib/asignacion'
import { rolesDe } from '@/lib/permisos'
import { cn } from '@/lib/cn'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Selector } from '@/components/ui/Campo'
import { Avatar } from '@/components/ui/Avatar'
import { Insignia } from '@/components/ui/Insignia'
import { Pestanas } from '@/components/ui/Pestanas'
import { EditorRol } from '@/components/roles/EditorRol'
import { ModalPermisoExtra, ModalReasignarTrabajos } from '@/components/roles/ModalesPersonas'

type Vista = 'personas' | 'roles'

/**
 * Usuarios y roles (solo Administrador). Candados:
 * - Solo quien puede editar "Usuarios y roles" cambia algo (en la demo, el Administrador).
 * - Siempre debe quedar al menos un administrador.
 */
export default function RolesPage() {
  const actual = useUsuarioActual()
  const puedo = usePuede()
  const { usuarios, roles, pedidos, areas } = useDemo((s) => s.datos)
  const actualizarUsuario = useDemo((s) => s.actualizarUsuario)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [vista, setVista] = useState<Vista>('personas')
  const [rolElegido, setRolElegido] = useState(roles[0]?.id ?? '')
  const [permisoExtra, setPermisoExtra] = useState<Usuario | null>(null)
  const [reasignar, setReasignar] = useState<Usuario | null>(null)

  const editable = puedo('usuarios', 'editar')
  const rol = porId(roles, rolElegido) ?? roles[0]
  const activosDe = (id: string) => pedidos.filter((p) => p.fechaCierre === null && p.responsableId === id).length

  /** Agrega o quita UN rol de la persona (puede tener varios; sus permisos se suman). */
  const alternar = (u: Usuario, rolId: string) => {
    const rolIds = alternarRol(u.rolIds, rolId)
    const error = validarRolesPersona(u, rolIds, usuarios, roles)
    if (error) {
      mostrarAviso({ tipo: 'candado', titulo: 'No se puede quitar ese rol', mensaje: error })
      return
    }
    const cambiado = porId(roles, rolId)
    if (!cambiado) return
    const agrega = rolIds.includes(rolId)
    // Si el rol fija un área, la persona pasa a pertenecer a esa área.
    const areaId = agrega && cambiado.alcance === 'area' && cambiado.areaId ? cambiado.areaId : u.areaId
    actualizarUsuario(u.id, { rolIds, areaId })
    registrarEvento({
      tipo: 'rol',
      descripcion: agrega ? `dio a ${u.nombre} el rol "${cambiado.nombre}"` : `quitó a ${u.nombre} el rol "${cambiado.nombre}"`,
      referencia: { tipo: 'usuario', id: u.id, etiqueta: u.nombre },
    })
    mostrarAviso({
      tipo: 'exito',
      titulo: agrega ? `${u.nombre} ahora también es ${cambiado.nombre}` : `${u.nombre} ya no es ${cambiado.nombre}`,
      mensaje: u.id === actual.id ? 'Es tu propio usuario: la barra lateral ya cambió.' : 'Entra como esa persona para ver lo que ve ahora.',
    })
  }

  const cambiarArea = (u: Usuario, areaId: string | null) => {
    actualizarUsuario(u.id, { areaId })
    registrarEvento({
      tipo: 'usuario',
      descripcion: `cambió el área de ${u.nombre} a "${nombreArea(areaId)}"`,
      referencia: { tipo: 'usuario', id: u.id, etiqueta: u.nombre },
    })
  }

  const nombreArea = (areaId: string | null) => (areaId === AREA_DISENO ? 'Diseño' : (porId(areas, areaId)?.nombre ?? 'Sin área'))

  return (
    <>
      <EncabezadoPagina
        titulo="Usuarios y roles"
        descripcion="Cada persona tiene uno o varios roles; sus permisos se suman. El rol dice qué módulos ve, qué puede hacer y si ve precios."
      />
      <Pestanas
        className="mb-5 w-fit"
        valor={vista}
        alCambiar={setVista}
        opciones={[
          { id: 'personas', nombre: 'Personas', cuenta: usuarios.length },
          { id: 'roles', nombre: 'Roles', cuenta: roles.length },
        ]}
      />

      {vista === 'personas' ? (
        <Tarjeta className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
              <tr className="border-b border-borde">
                <th className="px-5 py-2.5 font-semibold">Persona</th>
                <th className="px-2.5 py-2.5 font-semibold">Roles</th>
                <th className="px-2.5 py-2.5 font-semibold">Área</th>
                <th className="px-2.5 py-2.5 text-right font-semibold">Trabajos activos</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const extras = Object.values(u.permisosExtra).filter((p) => p?.ver).length
                const trabajos = activosDe(u.id)
                return (
                  <tr key={u.id} className="border-b border-borde last:border-0">
                    <td className="px-5 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <Avatar nombre={u.nombre} />
                        <span>
                          <span className="block font-semibold">
                            {u.nombre} {u.id === actual.id && <span className="text-xs font-normal text-texto-tenue">(tú)</span>}
                          </span>
                          <span className="block text-xs text-texto-suave">{u.puesto}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-2.5 py-2.5">
                      <div className="flex flex-col items-start gap-1">
                        <div className="flex flex-wrap gap-1">
                          {rolesDe(u, roles).map((r) => (
                            <span key={r.id} className="inline-flex items-center gap-1 rounded-md bg-azul-suave py-0.5 pr-1 pl-2 text-xs font-semibold text-azul">
                              {r.esAdministrador && <Crown className="size-3" />}
                              {r.nombre}
                              {editable && (
                                <button
                                  type="button"
                                  onClick={() => alternar(u, r.id)}
                                  className="rounded p-0.5 hover:bg-white"
                                  aria-label={`Quitar el rol ${r.nombre} a ${u.nombre}`}
                                  title="Quitar rol"
                                >
                                  <X className="size-3" />
                                </button>
                              )}
                            </span>
                          ))}
                        </div>
                        {editable && roles.some((r) => !u.rolIds.includes(r.id)) && (
                          <Selector
                            value=""
                            onChange={(e) => e.target.value && alternar(u, e.target.value)}
                            className="h-8 w-52"
                            aria-label={`Agregar rol a ${u.nombre}`}
                          >
                            <option value="">+ Agregar rol…</option>
                            {roles.filter((r) => !u.rolIds.includes(r.id)).map((r) => (
                              <option key={r.id} value={r.id}>{r.nombre}</option>
                            ))}
                          </Selector>
                        )}
                        {extras > 0 && <Insignia tono="azul"><KeyRound /> +{extras} permiso{extras > 1 ? 's' : ''} extra</Insignia>}
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 text-texto-suave">
                      {editable ? (
                        <Selector
                          value={u.areaId ?? ''}
                          onChange={(e) => cambiarArea(u, e.target.value || null)}
                          className="h-8 w-44"
                          aria-label={`Área de ${u.nombre}`}
                        >
                          <option value="">Sin área</option>
                          <option value={AREA_DISENO}>Diseño</option>
                          {areas.map((a) => (
                            <option key={a.id} value={a.id}>{a.nombre}</option>
                          ))}
                        </Selector>
                      ) : (
                        nombreArea(u.areaId)
                      )}
                    </td>
                    <td className="numeros px-2.5 py-2.5 text-right font-semibold">{trabajos}</td>
                    <td className="px-5 py-2.5">
                      {editable && (
                        <div className="flex justify-end gap-1.5">
                          <Boton variante="fantasma" tamano="sm" onClick={() => setPermisoExtra(u)}><KeyRound /> Permiso extra</Boton>
                          <Boton variante="secundario" tamano="sm" disabled={trabajos === 0} onClick={() => setReasignar(u)}>
                            <Shuffle /> Reasignar trabajos
                          </Boton>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Tarjeta>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[16rem_1fr]">
          <Tarjeta className="p-1.5">
            <ul>
              {roles.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setRolElegido(r.id)}
                    className={cn('w-full rounded-lg px-2.5 py-2 text-left', r.id === rol?.id ? 'bg-azul-suave' : 'hover:bg-superficie')}
                  >
                    <span className={cn('flex items-center gap-1.5 text-sm font-semibold', r.id === rol?.id && 'text-azul')}>
                      {r.esAdministrador && <Crown className="size-3.5" />} {r.nombre}
                    </span>
                    <span className="block text-xs text-texto-suave">
                      {usuarios.filter((u) => u.rolIds.includes(r.id)).length} personas · {resumenRol(r)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Tarjeta>
          {rol && <EditorRol key={rol.id} rol={rol} editable={editable} alDuplicar={setRolElegido} />}
        </div>
      )}

      {permisoExtra && <ModalPermisoExtra usuario={permisoExtra} alCerrar={() => setPermisoExtra(null)} />}
      {reasignar && <ModalReasignarTrabajos usuario={reasignar} alCerrar={() => setReasignar(null)} />}
    </>
  )
}
