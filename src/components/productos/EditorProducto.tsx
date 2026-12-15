'use client'

import { useState } from 'react'
import { AlertTriangle, Plus, Trash2 } from 'lucide-react'
import type { ModoPrecio, ProductoCatalogo } from '@/types'
import { useDemo } from '@/store/demo'
import { MODOS_PRECIO, UNIDAD_MODO } from '@/data/catalogo'
import { crearId } from '@/lib/ids'
import { formatoMoneda } from '@/lib/formato'
import { describirCambiosProducto, limpiarProducto, precioVariante, validarProducto } from '@/lib/productos'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { Campo, Casilla, Entrada, Selector } from '@/components/ui/Campo'

/**
 * Ventana para agregar o modificar un producto. Trabaja sobre un borrador:
 * nada se guarda hasta "Guardar", y antes pasa por `validarProducto`.
 * Sin permiso de editar, la misma ventana sirve solo para consultar.
 */
export const EditorProducto = ({
  producto,
  esNuevo,
  editable,
  verMontos,
  alCerrar,
}: {
  producto: ProductoCatalogo
  esNuevo: boolean
  editable: boolean
  verMontos: boolean
  alCerrar: () => void
}) => {
  const { productos, areas } = useDemo((s) => s.datos)
  const guardarProducto = useDemo((s) => s.guardarProducto)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const [b, setB] = useState<ProductoCatalogo>(() => structuredClone(producto))
  const [intentoGuardar, setIntentoGuardar] = useState(false)

  const errores = validarProducto(b, productos)
  const unidad = UNIDAD_MODO[b.modo].precio
  const cambiar = (cambios: Partial<ProductoCatalogo>) => setB((x) => ({ ...x, ...cambios }))
  const numero = (valor: string) => (valor === '' ? 0 : Number(valor))

  const guardar = () => {
    setIntentoGuardar(true)
    if (errores.length > 0) return
    const limpio = limpiarProducto(b)
    guardarProducto(limpio)
    registrarEvento({
      tipo: 'producto',
      descripcion: esNuevo
        ? `agregó el producto "${limpio.nombre}" (${formatoMoneda(limpio.precio)} por ${UNIDAD_MODO[limpio.modo].precio})`
        : `modificó el producto "${limpio.nombre}": ${describirCambiosProducto(producto, limpio)}`,
      referencia: { tipo: 'producto', id: limpio.id, etiqueta: limpio.nombre },
    })
    mostrarAviso({
      tipo: 'exito',
      titulo: esNuevo ? 'Producto agregado' : 'Producto guardado',
      mensaje: limpio.activo ? 'Ya aparece así en el cotizador.' : 'Está pausado: no aparece en el cotizador.',
    })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={esNuevo ? 'Agregar producto' : editable ? `Modificar ${producto.nombre}` : producto.nombre}
      ancho="lg"
      pie={
        editable ? (
          <>
            <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
            <Boton onClick={guardar}>{esNuevo ? 'Agregar producto' : 'Guardar cambios'}</Boton>
          </>
        ) : (
          <Boton variante="secundario" onClick={alCerrar}>Cerrar</Boton>
        )
      }
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Campo etiqueta="Nombre" className="sm:col-span-2">
          <Entrada value={b.nombre} disabled={!editable} placeholder="Ej. Taza sublimada" onChange={(e) => cambiar({ nombre: e.target.value })} autoFocus={esNuevo} />
        </Campo>
        <Campo etiqueta="Área que lo produce">
          <Selector value={b.areaId} disabled={!editable} onChange={(e) => cambiar({ areaId: e.target.value })}>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.nombre}</option>
            ))}
          </Selector>
        </Campo>
        <Campo etiqueta="Cómo se cobra" ayuda={MODOS_PRECIO.find((m) => m.id === b.modo)?.ayuda}>
          <Selector value={b.modo} disabled={!editable} onChange={(e) => cambiar({ modo: e.target.value as ModoPrecio })}>
            {MODOS_PRECIO.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre}</option>
            ))}
          </Selector>
        </Campo>
        {verMontos && (
          <Campo etiqueta={`Precio base por ${unidad}`} ayuda="Precio de lista, antes de descuentos por volumen y por nivel del cliente.">
            <Entrada type="number" min={0} step={0.5} value={b.precio || ''} disabled={!editable} onChange={(e) => cambiar({ precio: numero(e.target.value) })} />
          </Campo>
        )}
        <div className="flex items-center sm:pt-5">
          <Casilla
            checked={b.activo}
            disabled={!editable}
            onChange={() => cambiar({ activo: !b.activo })}
            etiqueta={<span>Activo <span className="text-texto-suave">(aparece en el cotizador)</span></span>}
          />
        </div>
      </div>

      {/* Tamaños o materiales: cada uno multiplica el precio base. */}
      <section className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <h3 className="font-titulo text-sm font-bold uppercase">{b.modo === 'm2' ? 'Materiales' : 'Tamaños'}</h3>
          {editable && (
            <Boton variante="fantasma" tamano="sm" onClick={() => cambiar({ tamanos: [...b.tamanos, { id: crearId('tam'), nombre: '', factor: 1 }] })}>
              <Plus /> Agregar
            </Boton>
          )}
        </div>
        {verMontos && <p className="mb-1.5 text-xs text-texto-tenue">Factor: 1 = precio base, 1.5 = 50% más caro, 0.8 = 20% más barato.</p>}
        <ul className="flex flex-col gap-1.5">
          {b.tamanos.map((t, i) => (
            <li key={t.id} className="flex items-center gap-2.5">
              <Entrada
                value={t.nombre}
                disabled={!editable}
                placeholder="Ej. 11 oz"
                aria-label={`Nombre del tamaño ${i + 1}`}
                onChange={(e) => cambiar({ tamanos: b.tamanos.map((x) => (x.id === t.id ? { ...x, nombre: e.target.value } : x)) })}
              />
              {verMontos && (
                <>
                  <Entrada
                    type="number"
                    min={0}
                    step={0.05}
                    className="w-24 shrink-0"
                    value={t.factor || ''}
                    disabled={!editable}
                    aria-label={`Factor del tamaño ${i + 1}`}
                    onChange={(e) => cambiar({ tamanos: b.tamanos.map((x) => (x.id === t.id ? { ...x, factor: numero(e.target.value) } : x)) })}
                  />
                  <span className="numeros w-28 shrink-0 text-right text-sm font-semibold">{formatoMoneda(precioVariante(b, t.factor))}</span>
                </>
              )}
              {editable && (
                <button
                  type="button"
                  onClick={() => cambiar({ tamanos: b.tamanos.filter((x) => x.id !== t.id) })}
                  className="rounded-md p-1.5 text-texto-tenue hover:bg-peligro-suave hover:text-peligro"
                  aria-label={`Quitar tamaño ${t.nombre || i + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Acabados: costo extra por unidad cobrada. */}
      <section className="mt-5">
        <div className="mb-1.5 flex items-center justify-between">
          <h3 className="font-titulo text-sm font-bold uppercase">Acabados y extras</h3>
          {editable && (
            <Boton variante="fantasma" tamano="sm" onClick={() => cambiar({ acabados: [...b.acabados, { id: crearId('acb'), nombre: '', precio: 0 }] })}>
              <Plus /> Agregar
            </Boton>
          )}
        </div>
        {b.acabados.length === 0 && <p className="text-sm text-texto-tenue">Sin acabados.</p>}
        <ul className="flex flex-col gap-1.5">
          {b.acabados.map((a, i) => (
            <li key={a.id} className="flex items-center gap-2.5">
              <Entrada
                value={a.nombre}
                disabled={!editable}
                placeholder="Ej. Caja de regalo"
                aria-label={`Nombre del acabado ${i + 1}`}
                onChange={(e) => cambiar({ acabados: b.acabados.map((x) => (x.id === a.id ? { ...x, nombre: e.target.value } : x)) })}
              />
              {verMontos && (
                <label className="flex shrink-0 items-center gap-1.5 text-sm text-texto-suave">
                  +$
                  <Entrada
                    type="number"
                    min={0}
                    step={0.5}
                    className="w-24"
                    value={a.precio || ''}
                    disabled={!editable}
                    aria-label={`Precio extra del acabado ${i + 1}`}
                    onChange={(e) => cambiar({ acabados: b.acabados.map((x) => (x.id === a.id ? { ...x, precio: numero(e.target.value) } : x)) })}
                  />
                  <span className="w-14">/{unidad}</span>
                </label>
              )}
              {editable && (
                <button
                  type="button"
                  onClick={() => cambiar({ acabados: b.acabados.filter((x) => x.id !== a.id) })}
                  className="rounded-md p-1.5 text-texto-tenue hover:bg-peligro-suave hover:text-peligro"
                  aria-label={`Quitar acabado ${a.nombre || i + 1}`}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {intentoGuardar && errores.length > 0 && (
        <div role="alert" className="mt-5 rounded-lg border border-peligro/30 bg-peligro-suave p-2.5 text-sm text-peligro">
          <p className="mb-1 flex items-center gap-1.5 font-semibold"><AlertTriangle className="size-4" /> Falta corregir:</p>
          <ul className="list-disc pl-5">
            {errores.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </div>
      )}
    </Modal>
  )
}
