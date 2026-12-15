'use client'

import { useState } from 'react'
import { Package, Pause, Pencil, Play, Plus, Search, Trash2 } from 'lucide-react'
import type { ProductoCatalogo } from '@/types'
import { porId, useDemo } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { MODOS_PRECIO, UNIDAD_MODO } from '@/data/catalogo'
import { productoVacio, rangoPrecios } from '@/lib/productos'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { Boton } from '@/components/ui/Boton'
import { Entrada } from '@/components/ui/Campo'
import { Pestanas } from '@/components/ui/Pestanas'
import { EstadoVacio } from '@/components/ui/EstadoVacio'
import { Insignia } from '@/components/ui/Insignia'
import { Modal } from '@/components/ui/Modal'
import { EditorProducto } from '@/components/productos/EditorProducto'

type Edicion = { producto: ProductoCatalogo; esNuevo: boolean }

/**
 * Catálogo de productos: lo que el cotizador sabe cobrar.
 * Agregar, modificar, pausar y eliminar. Los pedidos ya hechos no cambian: guardan
 * el nombre y el precio con el que se vendieron.
 */
export default function ProductosPage() {
  const puedo = usePuede()
  const { productos, areas } = useDemo((s) => s.datos)
  const guardarProducto = useDemo((s) => s.guardarProducto)
  const eliminarProducto = useDemo((s) => s.eliminarProducto)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [area, setArea] = useState('todas')
  const [texto, setTexto] = useState('')
  const [edicion, setEdicion] = useState<Edicion | null>(null)
  const [borrar, setBorrar] = useState<ProductoCatalogo | null>(null)

  const verMontos = puedo('productos', 'verMontos')
  // Cambiar productos implica tocar precios: quien no ve montos no puede editarlos.
  const editable = puedo('productos', 'editar') && verMontos
  const puedeCrear = puedo('productos', 'crear') && verMontos
  const puedeEliminar = puedo('productos', 'eliminar')

  const filas = productos
    .filter((p) => area === 'todas' || p.areaId === area)
    .filter((p) => {
      const t = texto.trim().toLowerCase()
      return !t || [p.nombre, ...p.tamanos.map((x) => x.nombre), ...p.acabados.map((x) => x.nombre)].join(' ').toLowerCase().includes(t)
    })
  const ref = (p: ProductoCatalogo) => ({ tipo: 'producto' as const, id: p.id, etiqueta: p.nombre })

  const alternarActivo = (p: ProductoCatalogo) => {
    guardarProducto({ ...p, activo: !p.activo })
    registrarEvento({ tipo: 'producto', descripcion: `${p.activo ? 'pausó' : 'reactivó'} el producto "${p.nombre}"`, referencia: ref(p) })
    mostrarAviso({
      tipo: 'exito',
      titulo: p.activo ? `${p.nombre} pausado` : `${p.nombre} activo`,
      mensaje: p.activo ? 'Ya no aparece en el cotizador.' : 'Ya aparece en el cotizador.',
    })
  }

  const confirmarBorrado = () => {
    if (!borrar) return
    eliminarProducto(borrar.id)
    registrarEvento({ tipo: 'producto', descripcion: `eliminó el producto "${borrar.nombre}"`, referencia: ref(borrar) })
    mostrarAviso({ tipo: 'exito', titulo: 'Producto eliminado', mensaje: `${borrar.nombre} ya no está en el catálogo.` })
    setBorrar(null)
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Productos"
        descripcion="Lo que vende el negocio y cómo se cobra. Lo que cambies aquí se usa en las cotizaciones nuevas."
        acciones={
          puedeCrear && (
            <Boton onClick={() => setEdicion({ producto: productoVacio(area === 'todas' ? (areas[0]?.id ?? '') : area), esNuevo: true })}>
              <Plus /> Agregar producto
            </Boton>
          )
        }
      />

      <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
        <Pestanas
          valor={area}
          alCambiar={setArea}
          opciones={[
            { id: 'todas', nombre: 'Todas', cuenta: productos.length },
            ...areas.map((a) => ({ id: a.id, nombre: a.corto, cuenta: productos.filter((p) => p.areaId === a.id).length })),
          ]}
        />
        <label className="relative ml-auto w-full max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-2.5 size-4 text-texto-tenue" />
          <Entrada className="pl-10" placeholder="Buscar producto, tamaño o acabado…" value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Buscar producto" />
        </label>
      </div>

      <Tarjeta className="overflow-x-auto">
        {filas.length === 0 ? (
          <EstadoVacio icono={Package} titulo="Sin productos con ese filtro" />
        ) : (
          <table className="w-full text-sm">
            <thead className="font-titulo text-left text-xs tracking-wide text-texto-suave uppercase">
              <tr className="border-b border-borde">
                <th className="px-5 py-2.5 font-semibold">Producto</th>
                <th className="px-2.5 py-2.5 font-semibold">Área</th>
                <th className="px-2.5 py-2.5 font-semibold">Se cobra</th>
                {verMontos && <th className="px-2.5 py-2.5 text-right font-semibold">Precio de lista</th>}
                <th className="px-2.5 py-2.5 font-semibold">Estado</th>
                <th className="px-5 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filas.map((p) => (
                <tr key={p.id} className="border-b border-borde last:border-0 hover:bg-superficie/60">
                  <td className="px-5 py-2.5">
                    <button type="button" onClick={() => setEdicion({ producto: p, esNuevo: false })} className="text-left font-semibold hover:text-azul">
                      {p.nombre}
                    </button>
                    <p className="text-xs text-texto-suave">
                      {p.tamanos.length} {p.modo === 'm2' ? (p.tamanos.length === 1 ? 'material' : 'materiales') : p.tamanos.length === 1 ? 'tamaño' : 'tamaños'} ·{' '}
                      {p.acabados.length} {p.acabados.length === 1 ? 'acabado' : 'acabados'}
                    </p>
                  </td>
                  <td className="px-2.5 py-2.5 text-texto-suave">{porId(areas, p.areaId)?.corto ?? '—'}</td>
                  <td className="px-2.5 py-2.5 text-texto-suave">{MODOS_PRECIO.find((m) => m.id === p.modo)?.nombre}</td>
                  {verMontos && (
                    <td className="numeros px-2.5 py-2.5 text-right">
                      <span className="font-semibold">{rangoPrecios(p)}</span>
                      <span className="text-xs text-texto-suave"> /{UNIDAD_MODO[p.modo].precio}</span>
                    </td>
                  )}
                  <td className="px-2.5 py-2.5">
                    {p.activo ? <Insignia tono="lima">Activo</Insignia> : <Insignia>Pausado</Insignia>}
                  </td>
                  <td className="px-5 py-2.5">
                    <div className="flex justify-end gap-1">
                      {editable && (
                        <>
                          <Boton variante="fantasma" tamano="sm" onClick={() => setEdicion({ producto: p, esNuevo: false })}>
                            <Pencil /> Modificar
                          </Boton>
                          <Boton variante="fantasma" tamano="sm" onClick={() => alternarActivo(p)} title={p.activo ? 'Ocultarlo del cotizador sin borrarlo' : 'Volver a mostrarlo en el cotizador'}>
                            {p.activo ? <><Pause /> Pausar</> : <><Play /> Activar</>}
                          </Boton>
                        </>
                      )}
                      {puedeEliminar && (
                        <button
                          type="button"
                          onClick={() => setBorrar(p)}
                          className="rounded-md p-1.5 text-texto-tenue hover:bg-peligro-suave hover:text-peligro"
                          aria-label={`Eliminar ${p.nombre}`}
                          title="Eliminar"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Tarjeta>

      {edicion && (
        <EditorProducto
          key={edicion.producto.id}
          producto={edicion.producto}
          esNuevo={edicion.esNuevo}
          editable={edicion.esNuevo ? puedeCrear : editable}
          verMontos={verMontos}
          alCerrar={() => setEdicion(null)}
        />
      )}

      {borrar && (
        <Modal
          abierto
          alCerrar={() => setBorrar(null)}
          titulo={`Eliminar ${borrar.nombre}`}
          ancho="sm"
          pie={
            <>
              <Boton variante="secundario" onClick={() => setBorrar(null)}>Cancelar</Boton>
              {borrar.activo && editable && (
                <Boton variante="secundario" onClick={() => { alternarActivo(borrar); setBorrar(null) }}>
                  <Pause /> Mejor pausarlo
                </Boton>
              )}
              <Boton variante="peligro" onClick={confirmarBorrado}><Trash2 /> Eliminar</Boton>
            </>
          }
        >
          <p className="text-sm">Se quita del catálogo y del cotizador. Los pedidos que ya lo incluyen no cambian.</p>
          <p className="mt-2.5 text-sm text-texto-suave">Si solo es por temporada, mejor <b>páusalo</b>: no aparece en el cotizador pero conservas sus precios.</p>
        </Modal>
      )}
    </>
  )
}
