'use client'

import Image from 'next/image'
import { Mail, MessageCircle } from 'lucide-react'
import type { Cliente } from '@/types'
import { formatoFecha, formatoMoneda, formatoNumero } from '@/lib/formato'
import { textoCondicion } from '@/lib/clientes'
import { Modal } from '@/components/ui/Modal'
import { Boton } from '@/components/ui/Boton'

export type RenglonPDF = { producto: string; descripcion: string; cantidad: number; precioUnitario: number; importe: number }

/**
 * Vista previa de la cotización como "PDF". En la demo no se genera ni se envía un archivo real:
 * los botones solo muestran el aviso de enviado y lo anotan en la bitácora.
 */
export const VistaPreviaPDF = ({
  cliente,
  renglones,
  resumen,
  condicion,
  fecha,
  atendio,
  alEnviar,
  alCerrar,
}: {
  cliente: Cliente
  renglones: RenglonPDF[]
  resumen: { subtotal: number; descuentos: number; total: number; anticipo: number; saldo: number }
  condicion: { descuento: number; anticipo: number }
  fecha: string
  atendio: string
  alEnviar: (medio: 'whatsapp' | 'correo') => void
  alCerrar: () => void
}) => (
  <Modal
    abierto
    alCerrar={alCerrar}
    titulo="Vista previa de la cotización (PDF)"
    ancho="lg"
    pie={
      <>
        <Boton variante="secundario" onClick={() => alEnviar('correo')}>
          <Mail /> Enviar por correo
        </Boton>
        <Boton onClick={() => alEnviar('whatsapp')}>
          <MessageCircle /> Enviar por WhatsApp
        </Boton>
      </>
    }
  >
    <div className="max-h-[60vh] overflow-y-auto rounded-lg bg-superficie p-5">
      <article className="mx-auto max-w-2xl bg-white p-10 text-sm shadow-suave">
        <header className="flex items-start justify-between gap-5 border-b-2 border-negro pb-5">
          <div className="flex items-center gap-2.5">
            <Image src="/logo.webp" alt="FullColor" width={40} height={46} />
            <div>
              <p className="font-titulo text-lg font-black">FULL COLOR</p>
              <p className="text-xs text-texto-suave">Impresos y Promocionales · Guadalajara, Jal.</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-titulo text-xl font-black">COTIZACIÓN</p>
            <p className="text-xs text-texto-suave">{formatoFecha(fecha)} · Vigencia 15 días</p>
          </div>
        </header>

        <div className="py-5">
          <p className="text-xs font-semibold tracking-wider text-texto-tenue uppercase">Para</p>
          <p className="font-semibold">{cliente.nombre}</p>
          <p className="text-texto-suave">{cliente.contacto} · {cliente.telefono}</p>
        </div>

        <table className="numeros w-full">
          <thead className="font-titulo border-b border-borde text-left text-xs text-texto-suave uppercase">
            <tr>
              <th className="py-1.5">Concepto</th>
              <th className="py-1.5 text-right">Cant.</th>
              <th className="py-1.5 text-right">P. unitario</th>
              <th className="py-1.5 text-right">Importe</th>
            </tr>
          </thead>
          <tbody>
            {renglones.map((r, i) => (
              <tr key={i} className="border-b border-borde">
                <td className="py-1.5">
                  <p className="font-semibold">{r.producto}</p>
                  <p className="text-xs text-texto-suave">{r.descripcion}</p>
                </td>
                <td className="py-1.5 text-right">{formatoNumero(r.cantidad)}</td>
                <td className="py-1.5 text-right">{formatoMoneda(r.precioUnitario)}</td>
                <td className="py-1.5 text-right">{formatoMoneda(r.importe)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="numeros mt-5 ml-auto w-64">
          {[
            ['Subtotal', formatoMoneda(resumen.subtotal)],
            ['Descuentos', `−${formatoMoneda(resumen.descuentos)}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-0.5 text-texto-suave">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          <div className="font-titulo mt-1 flex justify-between border-t border-negro pt-1.5 text-lg font-bold">
            <dt>Total</dt>
            <dd>{formatoMoneda(resumen.total)}</dd>
          </div>
          <div className="flex justify-between py-0.5">
            <dt>Anticipo para iniciar</dt>
            <dd className="font-semibold">{resumen.anticipo > 0 ? formatoMoneda(resumen.anticipo) : 'No requiere'}</dd>
          </div>
        </dl>

        <p className="mt-5 border-t border-borde pt-2.5 text-xs text-texto-suave">
          Condición de pago: {textoCondicion(condicion.descuento, condicion.anticipo)}. Saldo al entregar. Precios en MXN.
          Atendió: {atendio}.
        </p>
      </article>
    </div>
  </Modal>
)
