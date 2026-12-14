'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { DatosDemo, EventoBitacora, Usuario } from '@/types'
import { crearDatosDemo } from '@/data'

// Store único de la demo.
//
// Por qué así:
// - Zustand guarda el estado fuera de los componentes: cualquier pantalla lo lee con
//   `useDemo(s => s.algo)` y solo se vuelve a pintar si ese "algo" cambia.
// - `persist` copia el estado a localStorage en cada cambio, así la demo aguanta recargas.
// - `datos` tiene la misma forma que tendría la base de datos real (ver `types/demo.ts`):
//   cuando exista backend, se reemplaza este store por llamadas al servidor y las
//   pantallas casi no cambian.
// - Las reglas de negocio NO viven aquí, viven en `lib/`. El store solo guarda y aplica cambios.

export type TipoAviso = 'exito' | 'error' | 'info' | 'candado' | 'whatsapp'

export type Aviso = {
  id: number
  tipo: TipoAviso
  titulo: string
  mensaje?: string
}

type EstadoDemo = {
  datos: DatosDemo
  usuarioActualId: string
  /** Avisos emergentes (toasts). No se guardan en localStorage. */
  avisos: Aviso[]

  cambiarUsuario: (id: string) => void
  reiniciarDemo: () => void
  registrarEvento: (evento: Omit<EventoBitacora, 'id' | 'fecha' | 'usuarioId'>) => void
  mostrarAviso: (aviso: Omit<Aviso, 'id'>) => void
  cerrarAviso: (id: number) => void
}

const USUARIO_INICIAL = 'u-roberto'
let siguienteAviso = 1

export const useDemo = create<EstadoDemo>()(
  persist(
    (set, get) => ({
      datos: crearDatosDemo(),
      usuarioActualId: USUARIO_INICIAL,
      avisos: [],

      cambiarUsuario: (id) => set({ usuarioActualId: id }),

      reiniciarDemo: () => {
        set({ datos: crearDatosDemo(), usuarioActualId: USUARIO_INICIAL })
        get().mostrarAviso({ tipo: 'exito', titulo: 'Demo reiniciada', mensaje: 'Se restauraron los datos de ejemplo.' })
      },

      registrarEvento: (evento) =>
        set((s) => ({
          datos: {
            ...s.datos,
            bitacora: [
              { ...evento, id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, fecha: new Date().toISOString(), usuarioId: s.usuarioActualId },
              ...s.datos.bitacora,
            ],
          },
        })),

      mostrarAviso: (aviso) => {
        const id = siguienteAviso++
        set((s) => ({ avisos: [...s.avisos, { ...aviso, id }] }))
        setTimeout(() => get().cerrarAviso(id), 5000)
      },

      cerrarAviso: (id) => set((s) => ({ avisos: s.avisos.filter((a) => a.id !== id) })),
    }),
    {
      name: 'fullcolor-demo',
      // Si cambia la forma de los datos, subir la versión: los navegadores con datos viejos
      // se reinician solos en lugar de romperse.
      version: 1,
      migrate: () => ({ datos: crearDatosDemo(), usuarioActualId: USUARIO_INICIAL }),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ datos: s.datos, usuarioActualId: s.usuarioActualId }),
      // La hidratación se hace a mano en <ProveedorDemo> para evitar diferencias entre
      // lo que pinta el servidor y lo que hay en localStorage.
      skipHydration: true,
    },
  ),
)

/* ------------------------------------------------------------------ */
/* Selectores de uso común                                             */
/* ------------------------------------------------------------------ */

export const useUsuarioActual = (): Usuario => {
  const usuarios = useDemo((s) => s.datos.usuarios)
  const id = useDemo((s) => s.usuarioActualId)
  // Si el usuario guardado ya no existe (p. ej. tras borrar uno), cae al primero.
  return usuarios.find((u) => u.id === id) ?? usuarios[0]!
}

export const useRolActual = () => {
  const usuario = useUsuarioActual()
  return useDemo((s) => s.datos.roles.find((r) => r.id === usuario.rolId))
}
