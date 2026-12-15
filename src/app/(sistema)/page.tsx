'use client'

import Link from 'next/link'
import {
  AlarmClock,
  ClipboardList,
  FileCheck2,
  Lock,
  PackagePlus,
  Search,
  TrendingUp,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { porId, useDemo, useRolActual, useUsuarioActual } from '@/store/demo'
import { usePuede } from '@/store/permisos'
import { puede } from '@/lib/permisos'
import { diasHasta } from '@/lib/fechas'
import { esActivo, esAtrasado, esperaAnticipo, esperaAprobacion, porFechaEntrega, seEntregaHoy, ventasEntre, ventasPorSemana } from '@/lib/panel'
import { sugerenciaNivel } from '@/lib/clientes'
import { formatoMoneda } from '@/lib/formato'
import { cn } from '@/lib/cn'
import { EncabezadoPagina } from '@/components/ui/EncabezadoPagina'
import { Tarjeta } from '@/components/ui/Tarjeta'
import { GraficaVentas } from '@/components/inicio/GraficaVentas'

type Pendiente = { id: string; icono: LucideIcon; tono: string; texto: string; detalle: string; ruta: string }

/**
 * Panel de Inicio del Administrador. Los demás roles van directo a "Mis trabajos":
 * esa redirección la hace <Marco>, que es quien revisa el acceso a cada ruta.
 */
export default function InicioPage() {
  const usuario = useUsuarioActual()
  const rol = useRolActual()
  const puedo = usePuede()
  const { pedidos, clientes, niveles, solicitudes } = useDemo((s) => s.datos)
  if (!puede(usuario, rol, 'inicio', 'ver')) return null

  const verMontos = puedo('inicio', 'verMontos')
  const activos = pedidos.filter(esActivo)
  const atrasados = activos.filter(esAtrasado).sort(porFechaEntrega)
  const sinAnticipo = activos.filter((p) => esperaAnticipo(p, clientes, niveles))
  const sinAprobacion = activos.filter(esperaAprobacion)
  const hoy = activos.filter(seEntregaHoy)
  const ventasSemana = ventasEntre(pedidos, -6)
  const ventasAnterior = ventasEntre(pedidos, -13, -7)
  const cambio = ventasAnterior > 0 ? Math.round(((ventasSemana - ventasAnterior) / ventasAnterior) * 100) : null
  const nombreCliente = (id: string) => porId(clientes, id)?.nombre ?? ''

  const tarjetas: { etiqueta: string; valor: string; icono: LucideIcon; tono: string; ruta: string; nota?: string }[] = [
    { etiqueta: 'Pedidos activos', valor: String(activos.length), icono: ClipboardList, tono: 'bg-negro text-lima', ruta: '/pedidos' },
    { etiqueta: 'Atrasados', valor: String(atrasados.length), icono: AlarmClock, tono: 'bg-peligro text-white', ruta: '/pedidos' },
    { etiqueta: 'Pendientes de anticipo', valor: String(sinAnticipo.length), icono: Lock, tono: 'bg-alerta text-white', ruta: '/pedidos' },
    { etiqueta: 'Pendientes de aprobación', valor: String(sinAprobacion.length), icono: FileCheck2, tono: 'bg-azul text-white', ruta: '/pedidos' },
    { etiqueta: 'Entregas de hoy', valor: String(hoy.length), icono: Truck, tono: 'bg-lima text-negro', ruta: '/pedidos' },
    ...(verMontos
      ? [
          {
            etiqueta: 'Ventas de la semana',
            valor: formatoMoneda(ventasSemana),
            icono: Wallet,
            tono: 'bg-negro text-lima',
            ruta: '/pedidos',
            nota: cambio === null ? undefined : `${cambio >= 0 ? '+' : ''}${cambio}% vs. semana pasada`,
          },
        ]
      : []),
  ]

  const pendientes: Pendiente[] = [
    ...atrasados.map((p) => ({
      id: `a-${p.id}`,
      icono: AlarmClock,
      tono: 'text-peligro',
      texto: `${p.folio} va atrasado ${-diasHasta(p.fechaEntrega)} ${diasHasta(p.fechaEntrega) === -1 ? 'día' : 'días'}`,
      detalle: nombreCliente(p.clienteId),
      ruta: `/pedidos/${p.id}`,
    })),
    ...hoy.map((p) => ({ id: `h-${p.id}`, icono: Truck, tono: 'text-azul', texto: `${p.folio} se entrega hoy`, detalle: nombreCliente(p.clienteId), ruta: `/pedidos/${p.id}` })),
    ...sinAnticipo.map((p) => ({
      id: `s-${p.id}`,
      icono: Lock,
      tono: 'text-alerta',
      texto: `${p.folio} sigue sin anticipo`,
      detalle: `${nombreCliente(p.clienteId)} · creado hace ${-diasHasta(p.fechaCreacion)} días`,
      ruta: `/pedidos/${p.id}`,
    })),
    ...sinAprobacion.map((p) => ({ id: `ap-${p.id}`, icono: FileCheck2, tono: 'text-azul', texto: `${p.folio} espera aprobación del cliente`, detalle: nombreCliente(p.clienteId), ruta: `/pedidos/${p.id}` })),
    ...activos
      .filter((p) => p.estado === 'investigacion' && p.fechaRespuesta && diasHasta(p.fechaRespuesta) <= 2)
      .map((p) => ({
        id: `i-${p.id}`,
        icono: Search,
        tono: 'text-alerta',
        texto: `${p.folio}: responder investigación`,
        detalle: `${nombreCliente(p.clienteId)} · a más tardar en ${diasHasta(p.fechaRespuesta ?? '')} días`,
        ruta: `/pedidos/${p.id}`,
      })),
    ...clientes.flatMap((c) => {
      const s = sugerenciaNivel(c, pedidos)
      return s
        ? [{ id: `n-${c.id}`, icono: TrendingUp, tono: 'text-azul', texto: `${c.nombre} podría subir a ${niveles[s.hacia].nombre}`, detalle: `${s.pedidos} pedidos recientes`, ruta: `/clientes/${c.id}` }]
        : []
    }),
    ...(solicitudes.some((s) => s.estado === 'pendiente')
      ? [
          {
            id: 'compras',
            icono: PackagePlus,
            tono: 'text-texto-suave',
            texto: `${solicitudes.filter((s) => s.estado === 'pendiente').length} solicitudes de compra por aprobar`,
            detalle: 'Compras',
            ruta: '/solicitudes',
          },
        ]
      : []),
  ]

  return (
    <>
      <EncabezadoPagina titulo={`Hola, ${usuario.nombre.split(' ')[0]}`} descripcion="Así va el negocio hoy." />

      <div className={cn('mb-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3', verMontos ? 'xl:grid-cols-6' : 'xl:grid-cols-5')}>
        {tarjetas.map((t) => (
          <Link key={t.etiqueta} href={t.ruta} className="rounded-xl transition hover:-translate-y-0.5 hover:shadow-flotante">
            <Tarjeta className="h-full p-5">
              <span className={cn('hexagono flex size-10 items-center justify-center', t.tono)}>
                <t.icono className="size-5" />
              </span>
              <p className="font-titulo numeros mt-2.5 text-3xl leading-none font-extrabold">{t.valor}</p>
              <p className="mt-1 text-sm text-texto-suave">{t.etiqueta}</p>
              {t.nota && <p className="mt-1 text-xs font-semibold text-texto-suave">{t.nota}</p>}
            </Tarjeta>
          </Link>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {verMontos && (
          <Tarjeta className="p-5 lg:col-span-3">
            <h2 className="font-titulo text-lg font-bold">Ventas por semana</h2>
            <p className="mb-2.5 text-sm text-texto-suave">Dinero cobrado (anticipos y liquidaciones) en las últimas 12 semanas.</p>
            <GraficaVentas datos={ventasPorSemana(pedidos)} />
          </Tarjeta>
        )}

        <Tarjeta className={cn('flex flex-col', verMontos ? 'lg:col-span-2' : 'lg:col-span-5')}>
          <h2 className="font-titulo border-b border-borde px-5 py-2.5 text-lg font-bold">
            Pendientes del día <span className="text-texto-tenue">· {pendientes.length}</span>
          </h2>
          {pendientes.length === 0 ? (
            <p className="p-5 text-sm text-texto-suave">Todo al día.</p>
          ) : (
            <ul className="max-h-80 flex-1 overflow-y-auto p-1.5">
              {pendientes.map((p) => (
                <li key={p.id}>
                  <Link href={p.ruta} className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 hover:bg-superficie">
                    <p.icono className={cn('mt-0.5 size-4 shrink-0', p.tono)} />
                    <span className="min-w-0 text-sm">
                      <span className="block font-semibold">{p.texto}</span>
                      <span className="block truncate text-xs text-texto-suave">{p.detalle}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </>
  )
}
