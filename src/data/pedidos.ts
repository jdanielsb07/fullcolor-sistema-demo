import type {
  CanalPedido,
  Cliente,
  ConfigNiveles,
  EstadoPedido,
  EventoBitacora,
  ItemPedido,
  Pago,
  Pedido,
  TipoTrabajoArchivos,
} from '@/types'
import { relativa } from '@/lib/fechas'
import { PASOS_FLUJO } from '@/lib/flujo'
import { anticipoRequerido, condicionesCliente, precioConDescuento, redondear } from '@/lib/precios'
import { formatoMoneda } from '@/lib/formato'

// Pedidos de ejemplo. Se describen con lo mínimo (cliente, estado, productos a precio de lista)
// y el generador completa lo demás de forma coherente: precio con descuento del nivel,
// anticipo según la condición del cliente, evidencia de aprobación y la bitácora.

/* ------------------------------------------------------------------ */
/* Catálogo de productos (precio de lista, provisional)                */
/* ------------------------------------------------------------------ */

type Producto = { nombre: string; area: string; precio: number }

const P = {
  lona: { nombre: 'Lona impresa 13 oz', area: 'impresion', precio: 120 }, // por m²
  vinil: { nombre: 'Vinil impreso', area: 'impresion', precio: 250 }, // por m²
  tarjetas: { nombre: 'Tarjetas de presentación (millar)', area: 'impresion', precio: 450 },
  volantes: { nombre: 'Volantes media carta (millar)', area: 'impresion', precio: 900 },
  stickers: { nombre: 'Stickers en vinil 5×5 cm', area: 'impresion', precio: 1.7 },
  menus: { nombre: 'Menús impresos laminados', area: 'impresion', precio: 35 },
  playera: { nombre: 'Playera con DTF (frente)', area: 'dtf', precio: 180 },
  playera2: { nombre: 'Playera con DTF (frente y espalda)', area: 'dtf', precio: 230 },
  gorra: { nombre: 'Gorra con DTF', area: 'dtf', precio: 150 },
  termo: { nombre: 'Termo grabado con láser', area: 'laser', precio: 220 },
  placa: { nombre: 'Placa de reconocimiento grabada', area: 'laser', precio: 380 },
  mdf: { nombre: 'Corte de MDF (señalética)', area: 'laser', precio: 160 },
  acrilico: { nombre: 'Display de acrílico cortado', area: 'laser', precio: 450 },
  plumas: { nombre: 'Pluma metálica grabada con estuche', area: 'laser', precio: 85 },
  bolsas: { nombre: 'Bolsa ecológica impresa', area: 'impresion', precio: 38 },
} satisfies Record<string, Producto>

type ClaveProducto = keyof typeof P

/* ------------------------------------------------------------------ */
/* Pedidos activos                                                     */
/* ------------------------------------------------------------------ */

type DefItem = [ClaveProducto, string, number]

type DefPedido = {
  folio: number
  cliente: string
  canal: CanalPedido
  estado: EstadoPedido
  items: DefItem[]
  area: string
  /** Responsable del paso actual. `null` = área completa. Si se omite, se elige según el paso. */
  responsable?: string | null
  cotizo: string
  creado: number // días respecto a hoy
  entrega: number // días respecto a hoy
  tipoArchivos?: TipoTrabajoArchivos
  rechazos?: number
  /** Fuerza que NO haya anticipo aunque el paso ya lo requiera (no se usa en la demo base). */
  sinAnticipo?: boolean
  fechaRespuesta?: number
  notas?: string
}

const DEF_ACTIVOS: DefPedido[] = [
  // 1. Recepción
  { folio: 1201, cliente: 'c09', canal: 'whatsapp', estado: 'recepcion', items: [['stickers', 'Stickers redondos para recuerdos de bautizo', 300]], area: 'impresion', cotizo: 'u-ana', creado: 0, entrega: 6 },
  { folio: 1202, cliente: 'c13', canal: 'mostrador', estado: 'recepcion', items: [['volantes', 'Promoción de roscas, a color por ambos lados', 2]], area: 'impresion', cotizo: 'u-luis', creado: 0, entrega: 5 },
  // 2. Cotización
  { folio: 1203, cliente: 'c04', canal: 'whatsapp', estado: 'cotizacion', items: [['lona', 'Lonas de obra 3×1 m con ojillos (4 pzs)', 12]], area: 'impresion', cotizo: 'u-ana', creado: -1, entrega: 7 },
  { folio: 1204, cliente: 'c17', canal: 'mostrador', estado: 'cotizacion', items: [['playera2', 'Uniformes de cocina, logo al frente y espalda', 40]], area: 'dtf', cotizo: 'u-luis', creado: -1, entrega: 8 },
  // 3. Anticipo — uno detenido sin anticipo y uno de cliente exento
  {
    folio: 1205, cliente: 'c03', canal: 'whatsapp', estado: 'anticipo', items: [['lona', 'Lona de fachada 2×1 m', 2], ['menus', 'Menús tamaño carta laminados', 50]], area: 'impresion', cotizo: 'u-ana', creado: -4, entrega: 2,
    notas: 'Se le mandó la cotización por WhatsApp; no ha depositado el anticipo.',
  },
  {
    folio: 1206, cliente: 'c07', canal: 'mostrador', estado: 'anticipo', items: [['termo', 'Termos de acero con logo del cliente final', 150]], area: 'laser', cotizo: 'u-luis', creado: -1, entrega: 10,
    notas: 'Cliente preferente: exento de anticipo, puede pasar directo.',
  },
  // 4. Archivos / diseño — uno regresó porque el cliente pidió correcciones
  {
    folio: 1207, cliente: 'c01', canal: 'whatsapp', estado: 'archivos', items: [['playera', 'Playeras para reto de 30 días, diseño nuevo', 60]], area: 'dtf', cotizo: 'u-ana', creado: -6, entrega: 4,
    tipoArchivos: 'diseno-completo', rechazos: 1, notas: 'El cliente pidió cambiar la tipografía y el color del logo.',
  },
  { folio: 1208, cliente: 'c16', canal: 'mostrador', estado: 'archivos', items: [['lona', 'Lona para festival de fin de año 3×2 m', 6], ['volantes', 'Volantes del festival', 1]], area: 'impresion', cotizo: 'u-luis', creado: -2, entrega: 6, tipoArchivos: 'diseno-completo' },
  { folio: 1209, cliente: 'c11', canal: 'whatsapp', estado: 'archivos', items: [['tarjetas', 'Tarjetas de 3 doctoras (1,000 c/u), archivo del cliente', 3]], area: 'impresion', cotizo: 'u-ana', creado: -1, entrega: 3, tipoArchivos: 'solo-preparacion' },
  // 5. Aprobación
  { folio: 1210, cliente: 'c08', canal: 'whatsapp', estado: 'aprobacion', items: [['gorra', 'Gorras de generación 2027', 80]], area: 'dtf', cotizo: 'u-luis', creado: -3, entrega: 5, tipoArchivos: 'diseno-completo' },
  { folio: 1211, cliente: 'c18', canal: 'mostrador', estado: 'aprobacion', items: [['vinil', 'Vinil microperforado para ventanal de oficina', 4.5]], area: 'impresion', cotizo: 'u-ana', creado: -2, entrega: 4, tipoArchivos: 'solo-preparacion' },
  // 6. Producción — uno atrasado, uno asignado al área completa, uno para hoy
  {
    folio: 1212, cliente: 'c05', canal: 'whatsapp', estado: 'produccion', items: [['lona', 'Lona de menú 4×2 m', 8], ['vinil', 'Viniles de precios para pizarrón', 2]], area: 'impresion', responsable: 'u-jorge', cotizo: 'u-ana', creado: -7, entrega: -2,
    notas: 'Se atrasó porque el plotter de corte entró a mantenimiento.',
  },
  { folio: 1213, cliente: 'c02', canal: 'mostrador', estado: 'produccion', items: [['placa', 'Reconocimientos a docentes, grabado en madera', 30]], area: 'laser', responsable: 'u-fernando', cotizo: 'u-luis', creado: -5, entrega: 2, tipoArchivos: 'diseno-completo' },
  { folio: 1214, cliente: 'c12', canal: 'whatsapp', estado: 'produccion', items: [['gorra', 'Gorras para activación de marca', 200]], area: 'dtf', responsable: null, cotizo: 'u-luis', creado: -4, entrega: 3, tipoArchivos: 'solo-preparacion' },
  { folio: 1215, cliente: 'c10', canal: 'whatsapp', estado: 'produccion', items: [['playera', 'Playeras de staff', 25]], area: 'dtf', responsable: 'u-daniela', cotizo: 'u-ana', creado: -3, entrega: 1 },
  { folio: 1216, cliente: 'c04', canal: 'mostrador', estado: 'produccion', items: [['mdf', 'Señalética de seguridad para obra', 20]], area: 'laser', responsable: null, cotizo: 'u-ana', creado: -3, entrega: 5, tipoArchivos: 'diseno-completo' },
  { folio: 1217, cliente: 'c15', canal: 'mostrador', estado: 'produccion', items: [['volantes', 'Volantes de rutas y horarios', 5], ['tarjetas', 'Tarjetas de presentación de choferes', 2]], area: 'impresion', responsable: 'u-carlos', cotizo: 'u-luis', creado: -4, entrega: 0, tipoArchivos: 'solo-preparacion' },
  {
    folio: 1223, cliente: 'c07', canal: 'whatsapp', estado: 'produccion', items: [['tarjetas', 'Tarjetas en offset para cliente final (maquila)', 10]], area: 'impresion', responsable: 'u-jorge', cotizo: 'u-luis', creado: -3, entrega: 6, tipoArchivos: 'solo-preparacion',
    notas: 'Se imprime en offset con proveedor externo (maquila).',
  },
  // 7. Empaque
  { folio: 1218, cliente: 'c06', canal: 'mostrador', estado: 'empaque', items: [['stickers', 'Stickers de logo para vasos', 1000], ['bolsas', 'Bolsas ecológicas con logo', 100]], area: 'impresion', responsable: 'u-jorge', cotizo: 'u-ana', creado: -6, entrega: 0, tipoArchivos: 'solo-preparacion' },
  // 8. Aviso al cliente
  { folio: 1219, cliente: 'c17', canal: 'whatsapp', estado: 'aviso', items: [['acrilico', 'Displays de mesa con código QR del menú', 10]], area: 'laser', cotizo: 'u-ana', creado: -7, entrega: 0, tipoArchivos: 'diseno-completo' },
  // 9. Entrega y liquidación
  { folio: 1220, cliente: 'c14', canal: 'mostrador', estado: 'entrega', items: [['termo', 'Termos grabados con nombre (regalo)', 2]], area: 'laser', cotizo: 'u-luis', creado: -5, entrega: 0, tipoArchivos: 'solo-preparacion' },
  { folio: 1221, cliente: 'c01', canal: 'whatsapp', estado: 'entrega', items: [['lona', 'Lona de promoción de inscripciones 2×1 m', 2]], area: 'impresion', cotizo: 'u-ana', creado: -8, entrega: -1, tipoArchivos: 'diseno-completo' },
  // Estado aparte: En investigación
  {
    folio: 1222, cliente: 'c12', canal: 'whatsapp', estado: 'investigacion', items: [['plumas', 'Plumas metálicas con estuche de piel grabado', 300]], area: 'laser', cotizo: 'u-luis', creado: -2, entrega: 15, fechaRespuesta: 2,
    notas: 'No manejamos el estuche de piel. Luis está buscando proveedor; el cliente no tiene prisa.',
  },
]

/* ------------------------------------------------------------------ */
/* Generador                                                           */
/* ------------------------------------------------------------------ */

const indicePaso = (estado: EstadoPedido) => PASOS_FLUJO.findIndex((p) => p.id === estado)
const yaPaso = (estado: EstadoPedido, paso: EstadoPedido) =>
  estado !== 'investigacion' && indicePaso(estado) > indicePaso(paso)

const RESPONSABLE_POR_AREA: Record<string, string> = {
  impresion: 'u-jorge',
  dtf: 'u-daniela',
  laser: 'u-fernando',
}

const responsablePorDefecto = (def: DefPedido): string | null => {
  if (def.responsable !== undefined) return def.responsable
  switch (def.estado) {
    case 'archivos':
    case 'aprobacion':
      return 'u-mariana'
    case 'produccion':
    case 'empaque':
      return RESPONSABLE_POR_AREA[def.area] ?? null
    default:
      return def.cotizo
  }
}

type Contexto = {
  hoy: Date
  clientes: Cliente[]
  niveles: ConfigNiveles
}

let contadorEventos = 0
const evento = (
  fecha: string,
  usuarioId: string,
  descripcion: string,
  pedido: Pick<Pedido, 'id' | 'folio'>,
): EventoBitacora => ({
  id: `e-${++contadorEventos}`,
  fecha,
  usuarioId,
  tipo: 'pedido',
  descripcion,
  referencia: { tipo: 'pedido', id: pedido.id, etiqueta: pedido.folio },
})

/** Reparte los momentos de cada paso entre la fecha de creación y ahora. */
const momentos = (hoy: Date, creado: number, pasos: number) => {
  const inicio = new Date(relativa(hoy, creado, 9, 15)).getTime()
  const fin = Math.max(inicio + 60 * 60_000, Math.min(Date.now(), new Date(relativa(hoy, 0, 18)).getTime()) - 30 * 60_000)
  const paso = (fin - inicio) / Math.max(pasos, 1)
  return Array.from({ length: pasos + 1 }, (_, i) => enHorarioLaboral(inicio + paso * i))
}

/** Lleva una hora cualquiera al horario del negocio (9:00 a 19:00) sin cambiar el día ni el orden. */
const enHorarioLaboral = (ms: number) => {
  const d = new Date(ms)
  const minutosDelDia = d.getHours() * 60 + d.getMinutes()
  const ajustado = 9 * 60 + Math.round((minutosDelDia / 1440) * 600)
  d.setHours(Math.floor(ajustado / 60), ajustado % 60, 0, 0)
  // Nunca en el futuro.
  return new Date(Math.min(d.getTime(), Date.now() - 10 * 60_000)).toISOString()
}

const armarPedido = (def: DefPedido, ctx: Contexto): { pedido: Pedido; eventos: EventoBitacora[] } => {
  const cliente = ctx.clientes.find((c) => c.id === def.cliente)
  if (!cliente) throw new Error(`Cliente ${def.cliente} no existe en los datos de ejemplo`)
  const cond = condicionesCliente(cliente, ctx.niveles)

  const items: ItemPedido[] = def.items.map(([clave, descripcion, cantidad], i) => ({
    id: `${def.folio}-${i + 1}`,
    producto: P[clave].nombre,
    descripcion,
    cantidad,
    precioUnitario: precioConDescuento(P[clave].precio, cond.descuento),
  }))
  const total = redondear(items.reduce((s, it) => s + it.cantidad * it.precioUnitario, 0))

  const id = `p-${def.folio}`
  const folio = `FC-${def.folio}`
  const t = momentos(ctx.hoy, def.creado, 9)
  const pagos: Pago[] = []
  const eventos: EventoBitacora[] = []
  const ref = { id, folio }
  const mostrador = def.cotizo

  eventos.push(evento(t[0]!, mostrador, `registró el pedido (llegó por ${def.canal === 'whatsapp' ? 'WhatsApp' : 'mostrador'})`, ref))

  if (yaPaso(def.estado, 'cotizacion') || def.estado === 'investigacion') {
    eventos.push(
      evento(
        t[1]!,
        def.cotizo,
        def.estado === 'investigacion'
          ? 'pasó el pedido a "En investigación": no manejamos el producto'
          : `hizo la cotización por ${formatoMoneda(total)}`,
        ref,
      ),
    )
  }

  if (yaPaso(def.estado, 'anticipo')) {
    const monto = anticipoRequerido(total, cond.anticipo)
    if (monto > 0 && !def.sinAnticipo) {
      pagos.push({ id: `${id}-ant`, tipo: 'anticipo', monto, fecha: t[2]!, usuarioId: mostrador })
      eventos.push(evento(t[2]!, mostrador, `registró anticipo de ${formatoMoneda(monto)}`, ref))
    } else {
      eventos.push(evento(t[2]!, mostrador, 'pasó a Archivos sin anticipo (cliente exento)', ref))
    }
  }

  const tipoArchivos = def.tipoArchivos ?? 'solo-preparacion'
  if (yaPaso(def.estado, 'anticipo')) {
    const detalle = tipoArchivos === 'diseno-completo' ? 'diseño completo' : 'solo preparación de archivo'
    eventos.push(evento(t[3]!, mostrador, `asignó archivos a Mariana Ruiz (${detalle})`, ref))
  }

  if (def.rechazos) {
    eventos.push(evento(t[4]!, 'u-mariana', 'envió la propuesta de diseño al cliente', ref))
    eventos.push(evento(t[5]!, mostrador, 'registró que el cliente pidió correcciones: regresó a Archivos', ref))
  }

  let aprobacion: Pedido['aprobacion'] = null
  if (yaPaso(def.estado, 'aprobacion')) {
    aprobacion = {
      tipo: def.folio % 3 === 0 ? 'link' : 'captura',
      url: def.folio % 3 === 0 ? 'https://drive.ejemplo.com/aprobacion-' + def.folio : '/evidencias/aprobacion-whatsapp.svg',
      fecha: t[5]!,
      usuarioId: mostrador,
    }
    eventos.push(
      evento(t[5]!, mostrador, `registró la aprobación del cliente (${aprobacion.tipo === 'captura' ? 'captura de WhatsApp' : 'link'})`, ref),
    )
  }

  if (yaPaso(def.estado, 'produccion') || def.estado === 'produccion') {
    eventos.push(evento(t[6]!, 'u-mariana', `envió a producción (${def.area === 'impresion' ? 'Impresión general' : def.area === 'dtf' ? 'DTF' : 'Láser'})`, ref))
  }
  if (yaPaso(def.estado, 'produccion')) {
    eventos.push(evento(t[7]!, RESPONSABLE_POR_AREA[def.area] ?? mostrador, 'terminó producción y pasó a Empaque', ref))
  }
  if (yaPaso(def.estado, 'empaque')) {
    eventos.push(evento(t[8]!, RESPONSABLE_POR_AREA[def.area] ?? mostrador, 'empacó el pedido', ref))
  }
  if (yaPaso(def.estado, 'aviso')) {
    eventos.push(evento(t[9]!, 'sistema', 'envió aviso al cliente por WhatsApp: "Tu pedido está listo"', ref))
  }

  const pedido: Pedido = {
    id,
    folio,
    clienteId: cliente.id,
    canal: def.canal,
    estado: def.estado,
    items,
    total,
    pagos,
    areaId: def.area,
    responsableId: responsablePorDefecto(def),
    cotizadoPorId: def.cotizo,
    tipoArchivos,
    aprobacion,
    rechazos: def.rechazos ?? 0,
    fechaCreacion: t[0]!,
    fechaEntrega: relativa(ctx.hoy, def.entrega, 17),
    fechaRespuesta: def.fechaRespuesta !== undefined ? relativa(ctx.hoy, def.fechaRespuesta, 13) : null,
    fechaCierre: null,
    notas: def.notas ?? '',
  }

  return { pedido, eventos }
}

/* ------------------------------------------------------------------ */
/* Historial: pedidos ya entregados y liquidados (últimos 4 meses)     */
/* ------------------------------------------------------------------ */

/** Generador pseudoaleatorio con semilla: los mismos datos en cada "Reiniciar demo". */
const aleatorio = (semilla: number) => {
  let s = semilla
  return () => {
    s = (s * 1_103_515_245 + 12_345) % 2_147_483_648
    return s / 2_147_483_648
  }
}

/** Cuántos pedidos cerrados tiene cada cliente en el historial. */
const HISTORIAL_POR_CLIENTE: Record<string, number> = {
  c01: 6, c02: 5, c03: 1, c04: 5, c05: 2, c06: 3, c07: 9, c08: 4, c09: 0,
  // c10 compra muy seguido siendo "General": el sistema sugerirá subirlo a Frecuente.
  c10: 8,
  c11: 4, c12: 6, c13: 1, c14: 0, c15: 5, c16: 2, c17: 4, c18: 2,
}

const PRODUCTOS_POR_TIPO: Record<Cliente['tipo'], ClaveProducto[]> = {
  gimnasio: ['playera', 'playera2', 'lona', 'termo', 'stickers'],
  escuela: ['placa', 'lona', 'playera', 'gorra', 'volantes'],
  restaurante: ['menus', 'lona', 'vinil', 'stickers', 'volantes'],
  empresa: ['tarjetas', 'lona', 'vinil', 'mdf', 'acrilico'],
  particular: ['termo', 'stickers', 'playera', 'placa'],
  mayorista: ['termo', 'gorra', 'playera', 'tarjetas', 'bolsas'],
}

const CANTIDAD_BASE: Record<ClaveProducto, [number, number]> = {
  lona: [2, 12], vinil: [1, 6], tarjetas: [1, 4], volantes: [1, 5], stickers: [200, 1500],
  menus: [20, 80], playera: [10, 60], playera2: [10, 40], gorra: [20, 150], termo: [5, 120],
  placa: [5, 40], mdf: [5, 30], acrilico: [3, 15], plumas: [50, 300], bolsas: [50, 300],
}

const crearHistorial = (ctx: Contexto) => {
  const azar = aleatorio(2026)
  const pedidos: Pedido[] = []
  let folio = 1001

  for (const cliente of ctx.clientes) {
    const n = HISTORIAL_POR_CLIENTE[cliente.id] ?? 0
    const cond = condicionesCliente(cliente, ctx.niveles)
    // CrossBox concentra sus compras en los últimos 3 meses (para la sugerencia de nivel).
    const ventana = cliente.id === 'c10' ? 85 : 120

    for (let i = 0; i < n; i++) {
      const opciones = PRODUCTOS_POR_TIPO[cliente.tipo]
      const clave = opciones[Math.floor(azar() * opciones.length)]!
      const [min, max] = CANTIDAD_BASE[clave]
      const cantidad = Math.round(min + azar() * (max - min))
      const precioUnitario = precioConDescuento(P[clave].precio, cond.descuento)
      const total = redondear(cantidad * precioUnitario)
      const diasAtras = -Math.round(3 + azar() * ventana)
      const cierre = relativa(ctx.hoy, diasAtras, 12 + Math.floor(azar() * 6))
      const id = `p-${folio}`
      const anticipo = anticipoRequerido(total, cond.anticipo)

      pedidos.push({
        id,
        folio: `FC-${folio}`,
        clienteId: cliente.id,
        canal: azar() > 0.5 ? 'whatsapp' : 'mostrador',
        estado: 'entrega',
        items: [{ id: `${folio}-1`, producto: P[clave].nombre, descripcion: P[clave].nombre, cantidad, precioUnitario }],
        total,
        pagos: [
          ...(anticipo > 0 ? [{ id: `${id}-ant`, tipo: 'anticipo' as const, monto: anticipo, fecha: relativa(ctx.hoy, diasAtras - 5), usuarioId: 'u-ana' }] : []),
          { id: `${id}-liq`, tipo: 'liquidacion', monto: redondear(total - anticipo), fecha: cierre, usuarioId: 'u-luis' },
        ],
        areaId: P[clave].area,
        responsableId: null,
        cotizadoPorId: azar() > 0.5 ? 'u-ana' : 'u-luis',
        tipoArchivos: 'solo-preparacion',
        aprobacion: { tipo: 'captura', url: '/evidencias/aprobacion-whatsapp.svg', fecha: relativa(ctx.hoy, diasAtras - 3), usuarioId: 'u-ana' },
        rechazos: 0,
        fechaCreacion: relativa(ctx.hoy, diasAtras - 6),
        fechaEntrega: relativa(ctx.hoy, diasAtras, 17),
        fechaRespuesta: null,
        fechaCierre: cierre,
        notas: '',
      })
      folio++
    }
  }
  return pedidos
}

/* ------------------------------------------------------------------ */
/* Punto de entrada                                                    */
/* ------------------------------------------------------------------ */

export const crearPedidos = (ctx: Contexto) => {
  contadorEventos = 0
  const activos = DEF_ACTIVOS.map((def) => armarPedido(def, ctx))
  const historial = crearHistorial(ctx)

  const eventosSistema: EventoBitacora[] = [
    {
      id: `e-${++contadorEventos}`,
      fecha: relativa(ctx.hoy, -20, 9, 5),
      usuarioId: 'u-roberto',
      tipo: 'rol',
      descripcion: 'creó el rol "Producción Láser" duplicando "Producción DTF" y lo limitó al área de Láser',
      referencia: { tipo: 'rol', id: 'rol-prod-laser', etiqueta: 'Producción Láser' },
    },
    {
      id: `e-${++contadorEventos}`,
      fecha: relativa(ctx.hoy, -12, 16, 30),
      usuarioId: 'u-roberto',
      tipo: 'cliente',
      descripcion: 'dio condición especial a Transportes Bajío Occidente: sin anticipo, paga a 15 días',
      referencia: { tipo: 'cliente', id: 'c15', etiqueta: 'Transportes Bajío Occidente' },
    },
    {
      id: `e-${++contadorEventos}`,
      fecha: relativa(ctx.hoy, -2, 10, 20),
      usuarioId: 'u-patricia',
      tipo: 'produccion',
      descripcion: 'envió a maquila externa las tarjetas en offset (Litografía del Valle)',
      referencia: { tipo: 'pedido', id: 'p-1223', etiqueta: 'FC-1223' },
    },
  ]

  const eventos = [...activos.flatMap((a) => a.eventos), ...eventosSistema].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  )

  return { pedidos: [...activos.map((a) => a.pedido), ...historial], eventos }
}

