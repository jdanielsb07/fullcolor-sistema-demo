'use client'

import type { EstadoPedido, EvidenciaAprobacion, Pedido } from '@/types'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { nombreEstado, siguienteEstado, validarCambioEstado } from '@/lib/flujo'
import { responsableParaPaso } from '@/lib/asignacion'
import { anticipoRegistrado, condicionesCliente, saldoPedido } from '@/lib/precios'
import { puede } from '@/lib/permisos'
import { relativa } from '@/lib/fechas'
import { formatoMoneda } from '@/lib/formato'
import { crearId } from '@/lib/ids'

/**
 * Acciones sobre un pedido, para cualquier pantalla (tablero, detalle, mis trabajos, producción).
 *
 * Por qué un hook aparte: cada acción hace siempre lo mismo en tres pasos —
 * 1) pregunta a las reglas de `lib/` si se puede, 2) guarda el cambio en el store y
 * 3) lo anota en la bitácora y muestra un aviso. Juntarlo aquí evita que una pantalla
 * se salte el candado o se olvide de registrar el evento.
 */
export const useAccionesPedido = () => {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const datos = useDemo((s) => s.datos)
  const actualizarPedido = useDemo((s) => s.actualizarPedido)
  const registrarEvento = useDemo((s) => s.registrarEvento)
  const mostrarAviso = useDemo((s) => s.mostrarAviso)

  const puedeEditar = puede(usuario, rol, 'pedidos', 'editar') || puede(usuario, rol, 'mis-trabajos', 'editar')
  const puedeCobrar = puede(usuario, rol, 'pedidos', 'verMontos') && puede(usuario, rol, 'pedidos', 'editar')

  const nombreDe = (id: string | null) => (id ? (porId(datos.usuarios, id)?.nombre ?? 'alguien') : 'Área completa')
  /** "a Ana López" o "al área completa", para los textos de la bitácora. */
  const aQuien = (id: string | null) => (id ? `a ${nombreDe(id)}` : 'al área completa')
  const ref = (p: Pedido) => ({ tipo: 'pedido' as const, id: p.id, etiqueta: p.folio })
  const evento = (p: Pedido, descripcion: string, usuarioId?: string) =>
    registrarEvento({ tipo: 'pedido', descripcion, referencia: ref(p), usuarioId })

  const sinPermiso = () =>
    mostrarAviso({ tipo: 'error', titulo: 'Sin permiso', mensaje: `El rol "${rol?.nombre ?? '—'}" no puede modificar pedidos.` })

  /** El cliente está exento de anticipo (por su nivel o por una excepción). */
  const exento = (p: Pedido) => {
    const cliente = porId(datos.clientes, p.clienteId)
    return cliente ? condicionesCliente(cliente, datos.niveles).anticipo === 0 : false
  }

  /** Entrega y liquidación: cobra el saldo y cierra el pedido. */
  const entregar = (p: Pedido) => {
    const saldo = saldoPedido(p)
    const ahora = new Date().toISOString()
    actualizarPedido(p.id, {
      fechaCierre: ahora,
      pagos: saldo > 0 ? [...p.pagos, { id: crearId('pago'), tipo: 'liquidacion', monto: saldo, fecha: ahora, usuarioId: usuario.id }] : p.pagos,
    })
    evento(p, saldo > 0 ? `entregó el pedido y cobró el saldo de ${formatoMoneda(saldo)}` : 'entregó el pedido (ya estaba liquidado)')
    mostrarAviso({ tipo: 'exito', titulo: `${p.folio} entregado`, mensaje: 'El pedido quedó liquidado y pasó al historial del cliente.' })
  }

  /**
   * Mueve el pedido a `destino` (por omisión, el siguiente paso).
   * Devuelve `true` si se movió. Si un candado lo impide, muestra el aviso con candado.
   */
  const mover = (p: Pedido, destino?: EstadoPedido): boolean => {
    if (!puedeEditar) {
      sinPermiso()
      return false
    }
    if (p.estado === 'entrega' && destino === undefined) {
      entregar(p)
      return true
    }
    const hacia = destino ?? siguienteEstado(p.estado)
    if (!hacia) return false

    const resultado = validarCambioEstado(
      { estado: p.estado, anticipo: anticipoRegistrado(p), exentoAnticipo: exento(p), tieneAprobacion: p.aprobacion !== null },
      hacia,
    )
    if (!resultado.ok) {
      mostrarAviso({ tipo: resultado.candado ? 'candado' : 'error', titulo: resultado.titulo, mensaje: resultado.mensaje })
      return false
    }

    const esRechazo = p.estado === 'aprobacion' && hacia === 'archivos'
    const responsableId = responsableParaPaso(p, hacia, datos.usuarios)
    actualizarPedido(p.id, {
      estado: hacia,
      responsableId,
      rechazos: esRechazo ? p.rechazos + 1 : p.rechazos,
      // Un rechazo invalida la aprobación anterior; al investigar se fija fecha de respuesta.
      aprobacion: esRechazo ? null : p.aprobacion,
      fechaRespuesta: hacia === 'investigacion' ? relativa(new Date(), 3, 13) : p.fechaRespuesta,
    })

    if (esRechazo) {
      evento(p, 'registró que el cliente pidió correcciones: regresó a Archivos')
    } else if (p.estado === 'anticipo' && hacia === 'archivos' && anticipoRegistrado(p) === 0) {
      evento(p, 'pasó a Archivos sin anticipo (cliente exento)')
    } else {
      evento(p, `pasó el pedido de ${nombreEstado(p.estado)} a ${nombreEstado(hacia)}`)
    }
    if (responsableId !== p.responsableId) evento(p, `asignó el pedido ${aQuien(responsableId)}`)

    if (hacia === 'aviso') {
      // Paso 8: el aviso al cliente "sale solo" cuando el trabajo está listo.
      const cliente = porId(datos.clientes, p.clienteId)
      evento(p, 'envió aviso al cliente por WhatsApp: "Tu pedido está listo"', 'sistema')
      mostrarAviso({
        tipo: 'whatsapp',
        titulo: 'Mensaje enviado al cliente por WhatsApp',
        mensaje: `"Hola ${cliente?.contacto.split(' ')[0] ?? ''}, tu pedido ${p.folio} ya está listo para recoger. ¡Gracias por tu preferencia! — FullColor"`,
      })
    } else {
      mostrarAviso({
        tipo: esRechazo ? 'info' : 'exito',
        titulo: esRechazo ? `${p.folio} regresó a Archivos` : `${p.folio} pasó a ${nombreEstado(hacia)}`,
        mensaje: `Responsable: ${nombreDe(responsableId)}`,
      })
    }
    return true
  }

  const registrarAnticipo = (p: Pedido, monto: number) => {
    if (!puedeCobrar) return sinPermiso()
    const ahora = new Date().toISOString()
    actualizarPedido(p.id, { pagos: [...p.pagos, { id: crearId('pago'), tipo: 'anticipo', monto, fecha: ahora, usuarioId: usuario.id }] })
    evento(p, `registró anticipo de ${formatoMoneda(monto)}`)
    mostrarAviso({ tipo: 'exito', titulo: 'Anticipo registrado', mensaje: `${p.folio} ya puede pasar a Archivos.` })
  }

  const registrarAprobacion = (p: Pedido, evidencia: Pick<EvidenciaAprobacion, 'tipo' | 'url'>) => {
    if (!puedeEditar) return sinPermiso()
    actualizarPedido(p.id, { aprobacion: { ...evidencia, fecha: new Date().toISOString(), usuarioId: usuario.id } })
    evento(p, `registró la aprobación del cliente (${evidencia.tipo === 'captura' ? 'captura de WhatsApp' : 'link'})`)
    mostrarAviso({ tipo: 'exito', titulo: 'Aprobación registrada', mensaje: `${p.folio} ya puede pasar a Producción.` })
  }

  const reasignar = (p: Pedido, responsableId: string | null) => {
    if (!puedeEditar) return sinPermiso()
    if (responsableId === p.responsableId) return
    actualizarPedido(p.id, { responsableId })
    evento(p, `reasignó el pedido ${aQuien(responsableId)}`)
    mostrarAviso({ tipo: 'exito', titulo: 'Pedido reasignado', mensaje: `${p.folio} quedó asignado ${aQuien(responsableId)}.` })
  }

  /** "Tomar trabajo": alguien del área se asigna un pedido que estaba al área completa. */
  const tomar = (p: Pedido) => {
    if (!puedeEditar) return sinPermiso()
    actualizarPedido(p.id, { responsableId: usuario.id })
    evento(p, 'tomó el trabajo')
    mostrarAviso({ tipo: 'exito', titulo: `Tomaste ${p.folio}`, mensaje: 'Ahora aparece en "Mis trabajos".' })
  }

  return { mover, registrarAnticipo, registrarAprobacion, reasignar, tomar, exento, puedeEditar, puedeCobrar }
}
