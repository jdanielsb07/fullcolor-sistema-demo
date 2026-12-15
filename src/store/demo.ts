'use client'

import { useMemo } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Area, Cliente, ConfigNiveles, DatosDemo, EventoBitacora, Maquina, Pedido, ProductoCatalogo, Rol, SolicitudCompra, Usuario } from '@/types'
import { rolEfectivo } from '@/lib/permisos'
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

type NuevoEvento = Omit<EventoBitacora, 'id' | 'fecha' | 'usuarioId'> & {
  /** Por defecto, la persona actual. `'sistema'` para acciones automáticas. */
  usuarioId?: string
}

type EstadoDemo = {
  datos: DatosDemo
  usuarioActualId: string
  /** Cuándo se generaron los datos de ejemplo (sus fechas son relativas a ese día). */
  generadoEl: string
  /** Avisos emergentes (toasts). No se guardan en localStorage. */
  avisos: Aviso[]

  cambiarUsuario: (id: string) => void
  reiniciarDemo: () => void
  registrarEvento: (evento: NuevoEvento) => void
  mostrarAviso: (aviso: Omit<Aviso, 'id'>) => void
  cerrarAviso: (id: number) => void

  // Cambios en los datos. Cada pantalla, además, registra el evento en la bitácora.
  agregarPedido: (pedido: Pedido) => void
  actualizarPedido: (id: string, cambios: Partial<Pedido>) => void
  actualizarCliente: (id: string, cambios: Partial<Cliente>) => void
  actualizarNiveles: (niveles: ConfigNiveles) => void
  guardarRol: (rol: Rol) => void
  actualizarUsuario: (id: string, cambios: Partial<Usuario>) => void
  agregarArea: (area: Area) => void
  actualizarMaquina: (id: string, cambios: Partial<Maquina>) => void
  guardarSolicitud: (solicitud: SolicitudCompra) => void
  guardarProducto: (producto: ProductoCatalogo) => void
  eliminarProducto: (id: string) => void
}

/** Reemplaza el elemento con el mismo id, o lo agrega al principio si es nuevo. */
const guardarEn = <T extends { id: string }>(lista: T[], item: T): T[] =>
  lista.some((x) => x.id === item.id) ? lista.map((x) => (x.id === item.id ? item : x)) : [item, ...lista]

const cambiarEn = <T extends { id: string }>(lista: T[], id: string, cambios: Partial<T>): T[] =>
  lista.map((x) => (x.id === id ? { ...x, ...cambios } : x))

const hoyISO = () => new Date().toISOString()

const USUARIO_INICIAL = 'u-jose'
let siguienteAviso = 1

export const useDemo = create<EstadoDemo>()(
  persist(
    (set, get) => ({
      datos: crearDatosDemo(),
      usuarioActualId: USUARIO_INICIAL,
      generadoEl: hoyISO(),
      avisos: [],

      cambiarUsuario: (id) => set({ usuarioActualId: id }),

      reiniciarDemo: () => {
        set({ datos: crearDatosDemo(), usuarioActualId: USUARIO_INICIAL, generadoEl: hoyISO() })
        get().mostrarAviso({ tipo: 'exito', titulo: 'Demo reiniciada', mensaje: 'Se restauraron los datos de ejemplo.' })
      },

      registrarEvento: ({ usuarioId, ...evento }) =>
        set((s) => ({
          datos: {
            ...s.datos,
            bitacora: [
              { ...evento, id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, fecha: hoyISO(), usuarioId: usuarioId ?? s.usuarioActualId },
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

      agregarPedido: (pedido) => set((s) => ({ datos: { ...s.datos, pedidos: [pedido, ...s.datos.pedidos] } })),
      actualizarPedido: (id, cambios) => set((s) => ({ datos: { ...s.datos, pedidos: cambiarEn(s.datos.pedidos, id, cambios) } })),
      actualizarCliente: (id, cambios) => set((s) => ({ datos: { ...s.datos, clientes: cambiarEn(s.datos.clientes, id, cambios) } })),
      actualizarNiveles: (niveles) => set((s) => ({ datos: { ...s.datos, niveles } })),
      guardarRol: (rol) => set((s) => ({ datos: { ...s.datos, roles: guardarEn(s.datos.roles, rol) } })),
      actualizarUsuario: (id, cambios) => set((s) => ({ datos: { ...s.datos, usuarios: cambiarEn(s.datos.usuarios, id, cambios) } })),
      agregarArea: (area) => set((s) => ({ datos: { ...s.datos, areas: [...s.datos.areas, area] } })),
      actualizarMaquina: (id, cambios) => set((s) => ({ datos: { ...s.datos, maquinas: cambiarEn(s.datos.maquinas, id, cambios) } })),
      guardarSolicitud: (solicitud) => set((s) => ({ datos: { ...s.datos, solicitudes: guardarEn(s.datos.solicitudes, solicitud) } })),
      guardarProducto: (producto) => set((s) => ({ datos: { ...s.datos, productos: guardarEn(s.datos.productos, producto) } })),
      eliminarProducto: (id) => set((s) => ({ datos: { ...s.datos, productos: s.datos.productos.filter((p) => p.id !== id) } })),
    }),
    {
      name: 'fullcolor-demo',
      // Si cambia la forma de los datos, subir la versión: los navegadores con datos viejos
      // se reinician solos en lugar de romperse.
      version: 4,
      migrate: () => ({ datos: crearDatosDemo(), usuarioActualId: USUARIO_INICIAL, generadoEl: hoyISO() }),
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ datos: s.datos, usuarioActualId: s.usuarioActualId, generadoEl: s.generadoEl }),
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

/**
 * Rol efectivo de la persona actual (sus roles combinados, ver `rolEfectivo`).
 * Se calcula fuera del selector de Zustand: un selector que arma un objeto nuevo
 * en cada llamada provoca renders infinitos.
 */
export const useRolActual = () => {
  const usuario = useUsuarioActual()
  const roles = useDemo((s) => s.datos.roles)
  return useMemo(() => rolEfectivo(usuario, roles), [usuario, roles])
}

/** Busca por id dentro de una lista del store (clientes, usuarios, áreas…). */
export const porId = <T extends { id: string }>(lista: T[], id: string | null | undefined) =>
  id ? lista.find((x) => x.id === id) : undefined
