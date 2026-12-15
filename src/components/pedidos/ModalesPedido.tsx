'use client'

import { useState } from 'react'
import { Image as ImagenIcono, Link2, UserCheck, Wallet } from 'lucide-react'
import type { Pedido } from '@/types'
import { porId, useDemo } from '@/store/demo'
import { puede, rolEfectivo } from '@/lib/permisos'
import { anticipoRequerido, condicionesCliente, saldoPedido } from '@/lib/precios'
import { formatoMoneda } from '@/lib/formato'
import { cn } from '@/lib/cn'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'
import { Campo, Entrada, Selector } from '@/components/ui/Campo'
import { useAccionesPedido } from './useAccionesPedido'

/** Registrar el anticipo del cliente. Propone el monto que pide su condición de pago. */
export const ModalAnticipo = ({ pedido, alCerrar }: { pedido: Pedido; alCerrar: () => void }) => {
  const { clientes, niveles } = useDemo((s) => s.datos)
  const { registrarAnticipo } = useAccionesPedido()
  const cliente = porId(clientes, pedido.clienteId)
  const porcentaje = cliente ? condicionesCliente(cliente, niveles).anticipo : 50
  const sugerido = anticipoRequerido(pedido.total, porcentaje || 50)
  const [monto, setMonto] = useState(String(sugerido))
  const valor = Number(monto)
  const valido = valor > 0 && valor <= saldoPedido(pedido)

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Registrar anticipo · ${pedido.folio}`}
      ancho="sm"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton
            disabled={!valido}
            onClick={() => {
              registrarAnticipo(pedido, valor)
              alCerrar()
            }}
          >
            <Wallet /> Registrar
          </Boton>
        </>
      }
    >
      <p className="mb-5 text-sm text-texto-suave">
        Condición del cliente: anticipo del <b className="text-texto">{porcentaje}%</b> sobre {formatoMoneda(pedido.total)}.
      </p>
      <Campo etiqueta="Monto recibido" ayuda={`Sugerido: ${formatoMoneda(sugerido)} · Saldo: ${formatoMoneda(saldoPedido(pedido))}`}>
        <Entrada type="number" min={1} step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} autoFocus />
      </Campo>
    </Modal>
  )
}

/** Adjuntar la evidencia de aprobación del cliente: captura de WhatsApp (de ejemplo) o un link. */
export const ModalAprobacion = ({ pedido, alCerrar }: { pedido: Pedido; alCerrar: () => void }) => {
  const { registrarAprobacion } = useAccionesPedido()
  const [tipo, setTipo] = useState<'captura' | 'link'>('captura')
  const [link, setLink] = useState('https://drive.ejemplo.com/aprobacion-' + pedido.folio)
  const valido = tipo === 'captura' || /^https?:\/\/\S+$/.test(link)

  const opcion = (id: 'captura' | 'link', Icono: typeof Link2, titulo: string, texto: string) => (
    <button
      type="button"
      onClick={() => setTipo(id)}
      className={cn(
        'flex flex-1 flex-col items-start gap-1.5 rounded-xl border p-2.5 text-left transition-colors',
        tipo === id ? 'border-azul bg-azul-suave' : 'border-borde hover:bg-superficie',
      )}
    >
      <Icono className={cn('size-5', tipo === id ? 'text-azul' : 'text-texto-suave')} />
      <span className="text-sm font-semibold">{titulo}</span>
      <span className="text-xs text-texto-suave">{texto}</span>
    </button>
  )

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Aprobación del cliente · ${pedido.folio}`}
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton
            disabled={!valido}
            onClick={() => {
              registrarAprobacion(pedido, { tipo, url: tipo === 'captura' ? '/evidencias/aprobacion-whatsapp.svg' : link })
              alCerrar()
            }}
          >
            Guardar evidencia
          </Boton>
        </>
      }
    >
      <div className="flex gap-2.5">
        {opcion('captura', ImagenIcono, 'Captura de WhatsApp', 'En la demo se adjunta una imagen de ejemplo.')}
        {opcion('link', Link2, 'Link', 'Drive, correo o cualquier enlace compartido.')}
      </div>
      {tipo === 'captura' ? (
        // eslint-disable-next-line @next/next/no-img-element -- imagen local de ejemplo, sin optimizar
        <img src="/evidencias/aprobacion-whatsapp.svg" alt="Captura de ejemplo de la aprobación por WhatsApp" className="mx-auto mt-5 max-h-56 rounded-lg border border-borde" />
      ) : (
        <Campo etiqueta="Link de la aprobación" className="mt-5">
          <Entrada value={link} onChange={(e) => setLink(e.target.value)} />
        </Campo>
      )}
    </Modal>
  )
}

/** Cambiar el responsable del pedido: una persona o el área completa. */
export const ModalReasignar = ({ pedido, alCerrar }: { pedido: Pedido; alCerrar: () => void }) => {
  const { usuarios, roles, areas } = useDemo((s) => s.datos)
  const { reasignar } = useAccionesPedido()
  const [eleccion, setEleccion] = useState(pedido.responsableId ?? 'area')

  // Solo personas que pueden trabajar pedidos.
  const candidatos = usuarios.filter((u) => {
    const rol = rolEfectivo(u, roles)
    return u.activo && (puede(u, rol, 'pedidos', 'editar') || puede(u, rol, 'mis-trabajos', 'editar'))
  })
  const area = porId(areas, pedido.areaId)

  return (
    <Modal
      abierto
      alCerrar={alCerrar}
      titulo={`Reasignar ${pedido.folio}`}
      ancho="sm"
      pie={
        <>
          <Boton variante="secundario" onClick={alCerrar}>Cancelar</Boton>
          <Boton
            onClick={() => {
              reasignar(pedido, eleccion === 'area' ? null : eleccion)
              alCerrar()
            }}
          >
            <UserCheck /> Reasignar
          </Boton>
        </>
      }
    >
      <Campo etiqueta="Nuevo responsable" ayuda="Si lo asignas al área completa, cualquiera de ahí puede tomarlo.">
        <Selector value={eleccion} onChange={(e) => setEleccion(e.target.value)} autoFocus>
          <option value="area">Área completa ({area?.nombre ?? pedido.areaId})</option>
          {candidatos.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre} · {u.puesto}
            </option>
          ))}
        </Selector>
      </Campo>
    </Modal>
  )
}
