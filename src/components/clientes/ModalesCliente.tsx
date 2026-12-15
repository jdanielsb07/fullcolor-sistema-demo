'use client'

import { useState } from 'react'
import type { Cliente, ConfigNiveles, NivelCliente } from '@/types'
import { useDemo } from '@/store/demo'
import { ORDEN_NIVELES } from '@/lib/clientes'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { AreaTexto, Campo, Entrada } from '@/components/ui/Campo'
import { InsigniaNivel } from './InsigniaNivel'

/** Configurar los beneficios de cada nivel (provisionales: el negocio aún no los define). */
export const ModalNiveles = ({ alCerrar }: { alCerrar: () => void }) => {
  const niveles = useDemo((s) => s.datos.niveles)
  const actualizarNiveles = useDemo((s) => s.actualizarNiveles)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [borrador, setBorrador] = useState<ConfigNiveles>(() => structuredClone(niveles))

  const cambiar = (nivel: NivelCliente, campo: 'descuento' | 'anticipo', valor: string) =>
    setBorrador((b) => ({ ...b, [nivel]: { ...b[nivel], [campo]: Math.min(100, Math.max(0, Number(valor) || 0)) } }))

  const guardar = () => {
    actualizarNiveles(borrador)
    registrarEvento({
      tipo: 'cliente',
      descripcion: `cambió los beneficios por nivel: ${ORDEN_NIVELES.map((n) => `${borrador[n].nombre} ${borrador[n].descuento}% desc. / ${borrador[n].anticipo}% anticipo`).join(', ')}`,
      referencia: null,
    })
    mostrarAviso({ tipo: 'exito', titulo: 'Niveles actualizados', mensaje: 'Las nuevas cotizaciones ya usan estos porcentajes.' })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo="Beneficios por nivel de cliente"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton onClick={guardar}>Guardar</Boton>
        </>
      }
    >
      <p className="mb-5 text-sm text-texto-suave">Valores de ejemplo. Los pedidos ya creados conservan su precio.</p>
      <div className="flex flex-col gap-2.5">
        {ORDEN_NIVELES.map((n) => (
          <div key={n} className="grid grid-cols-[1fr_6rem_6rem] items-end gap-2.5 rounded-lg border border-borde p-2.5">
            <div>
              <InsigniaNivel nivel={n} />
              <p className="mt-0.5 text-xs text-texto-suave">{borrador[n].descripcion}</p>
            </div>
            <Campo etiqueta="Descuento %">
              <Entrada type="number" min={0} max={100} value={borrador[n].descuento} onChange={(e) => cambiar(n, 'descuento', e.target.value)} />
            </Campo>
            <Campo etiqueta="Anticipo %">
              <Entrada type="number" min={0} max={100} value={borrador[n].anticipo} onChange={(e) => cambiar(n, 'anticipo', e.target.value)} />
            </Campo>
          </div>
        ))}
      </div>
    </Modal>
  )
}

/** Condición especial de un cliente, por encima de su nivel (ej. "sin anticipo, paga a 15 días"). */
export const ModalExcepcion = ({ cliente, alCerrar }: { cliente: Cliente; alCerrar: () => void }) => {
  const actualizarCliente = useDemo((s) => s.actualizarCliente)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [descuento, setDescuento] = useState(cliente.excepciones?.descuento?.toString() ?? '')
  const [anticipo, setAnticipo] = useState(cliente.excepciones?.anticipo?.toString() ?? '')
  const [nota, setNota] = useState(cliente.excepciones?.nota ?? '')

  const aNumero = (v: string) => (v.trim() === '' ? null : Math.min(100, Math.max(0, Number(v) || 0)))
  const ref = { tipo: 'cliente' as const, id: cliente.id, etiqueta: cliente.nombre }

  const guardar = () => {
    const excepciones = { descuento: aNumero(descuento), anticipo: aNumero(anticipo), nota: nota.trim() }
    const vacia = excepciones.descuento === null && excepciones.anticipo === null
    actualizarCliente(cliente.id, { excepciones: vacia ? null : excepciones })
    registrarEvento({
      tipo: 'cliente',
      descripcion: vacia
        ? `quitó la condición especial de ${cliente.nombre}`
        : `dio condición especial a ${cliente.nombre}: ${[
            excepciones.descuento !== null && `${excepciones.descuento}% de descuento`,
            excepciones.anticipo !== null && (excepciones.anticipo === 0 ? 'sin anticipo' : `anticipo del ${excepciones.anticipo}%`),
          ]
            .filter(Boolean)
            .join(', ')}`,
      referencia: ref,
    })
    mostrarAviso({ tipo: 'exito', titulo: 'Condición guardada' })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Condición especial · ${cliente.nombre}`}
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton onClick={guardar}>Guardar</Boton>
        </>
      }
    >
      <p className="mb-5 text-sm text-texto-suave">Deja un campo vacío para usar lo de su nivel.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <Campo etiqueta="Descuento %">
          <Entrada type="number" min={0} max={100} placeholder="Del nivel" value={descuento} onChange={(e) => setDescuento(e.target.value)} />
        </Campo>
        <Campo etiqueta="Anticipo %" ayuda="0 = sin anticipo">
          <Entrada type="number" min={0} max={100} placeholder="Del nivel" value={anticipo} onChange={(e) => setAnticipo(e.target.value)} />
        </Campo>
        <Campo etiqueta="Motivo / nota" className="col-span-2">
          <AreaTexto value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej. Paga a 15 días con orden de compra." />
        </Campo>
      </div>
    </Modal>
  )
}
