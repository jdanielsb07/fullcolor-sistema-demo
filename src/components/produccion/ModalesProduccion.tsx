'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Maquina } from '@/types'
import { useDemo } from '@/store/demo'
import { formatoNumero } from '@/lib/formato'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { AreaTexto, Campo, Entrada } from '@/components/ui/Campo'

/**
 * "Agregar área": muestra que un área nueva (ej. Sublimación) se da de alta con sus propios
 * pasos desde la pantalla, sin programar.
 */
export const ModalAgregarArea = ({ alCerrar, alCrear }: { alCerrar: () => void; alCrear: (id: string) => void }) => {
  const areas = useDemo((s) => s.datos.areas)
  const agregarArea = useDemo((s) => s.agregarArea)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [nombre, setNombre] = useState('Sublimación')
  const [corto, setCorto] = useState('Sublimación')
  const [pasos, setPasos] = useState('Imprimir papel de sublimación\nPlanchar en taza o prenda\nRevisión')

  const id = nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const listaPasos = pasos.split('\n').map((p) => p.trim()).filter(Boolean)
  const repetida = areas.some((a) => a.id === id)
  const valida = id.length > 0 && !repetida && listaPasos.length > 0

  const crear = () => {
    agregarArea({ id, nombre: nombre.trim(), corto: corto.trim() || nombre.trim(), pasos: listaPasos })
    registrarEvento({ tipo: 'produccion', descripcion: `dio de alta el área "${nombre.trim()}" con ${listaPasos.length} pasos`, referencia: null })
    mostrarAviso({ tipo: 'exito', titulo: `Área "${nombre.trim()}" creada`, mensaje: 'Ya aparece en Producción, en los filtros y al asignar pedidos.' })
    alCrear(id)
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo="Agregar área de producción"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton disabled={!valida} onClick={crear}><Plus /> Crear área</Boton>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2.5">
        <Campo etiqueta="Nombre del área" ayuda={repetida ? 'Ya existe un área con ese nombre.' : undefined}>
          <Entrada value={nombre} onChange={(e) => setNombre(e.target.value)} autoFocus />
        </Campo>
        <Campo etiqueta="Nombre corto (tarjetas)">
          <Entrada value={corto} onChange={(e) => setCorto(e.target.value)} />
        </Campo>
        <Campo etiqueta="Pasos del área (uno por renglón)" className="col-span-2" ayuda="Aparecen en la orden de trabajo para irlos palomeando.">
          <AreaTexto rows={5} value={pasos} onChange={(e) => setPasos(e.target.value)} />
        </Campo>
      </div>
    </Modal>
  )
}

/** Registrar la lectura del contador de una máquina. */
export const ModalLectura = ({ maquina, alCerrar }: { maquina: Maquina; alCerrar: () => void }) => {
  const actualizarMaquina = useDemo((s) => s.actualizarMaquina)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)
  const [valor, setValor] = useState(String(maquina.contador))
  const nuevo = Math.round(Number(valor))
  const valida = Number.isFinite(nuevo) && nuevo >= maquina.contador

  const guardar = () => {
    actualizarMaquina(maquina.id, { contador: nuevo })
    registrarEvento({
      tipo: 'produccion',
      descripcion: `registró lectura de "${maquina.nombre}": ${formatoNumero(nuevo)} ${maquina.unidad} (+${formatoNumero(nuevo - maquina.contador)})`,
      referencia: null,
    })
    mostrarAviso({ tipo: 'exito', titulo: 'Lectura registrada' })
    alCerrar()
  }

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Lectura · ${maquina.nombre}`}
      ancho="sm"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton disabled={!valida} onClick={guardar}>Guardar</Boton>
        </>
      }
    >
      <Campo etiqueta={`Contador actual (${maquina.unidad})`} ayuda={`Lectura anterior: ${formatoNumero(maquina.contador)}. No puede ser menor.`}>
        <Entrada type="number" min={maquina.contador} value={valor} onChange={(e) => setValor(e.target.value)} autoFocus />
      </Campo>
    </Modal>
  )
}
