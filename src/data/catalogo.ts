// Catálogo de arranque. PRECIOS DE LISTA PROVISIONALES: el negocio todavía no los define.
// Cada producto dice cómo se cobra (`modo`) y qué opciones tiene; el cálculo vive en `lib/cotizador.ts`.
// Al iniciar la demo se copian al store (`datos.productos`), donde se pueden editar.

import type { ModoPrecio, ProductoCatalogo } from '@/types'

/** Productos de arranque (sin `activo`: todos empiezan activos). Se editan en la pantalla Productos. */
const CATALOGO: Omit<ProductoCatalogo, 'activo'>[] = [
  {
    id: 'lona',
    nombre: 'Lona impresa',
    areaId: 'impresion',
    modo: 'm2',
    precio: 120,
    tamanos: [
      { id: '13oz', nombre: 'Lona 13 oz', factor: 1 },
      { id: '18oz', nombre: 'Lona 18 oz (más resistente)', factor: 1.35 },
      { id: 'mesh', nombre: 'Lona mesh (deja pasar el viento)', factor: 1.5 },
    ],
    acabados: [
      { id: 'ojillos', nombre: 'Ojillos', precio: 15 },
      { id: 'bastilla', nombre: 'Bastilla perimetral', precio: 20 },
      { id: 'bolsa', nombre: 'Bolsa para tubo', precio: 25 },
    ],
  },
  {
    id: 'vinil',
    nombre: 'Vinil impreso',
    areaId: 'impresion',
    modo: 'm2',
    precio: 250,
    tamanos: [
      { id: 'brillante', nombre: 'Vinil brillante', factor: 1 },
      { id: 'mate', nombre: 'Vinil mate', factor: 1.05 },
      { id: 'micro', nombre: 'Vinil microperforado', factor: 1.3 },
    ],
    acabados: [
      { id: 'laminado', nombre: 'Laminado UV', precio: 60 },
      { id: 'suaje', nombre: 'Corte a contorno', precio: 45 },
      { id: 'instalacion', nombre: 'Instalación', precio: 80 },
    ],
  },
  {
    id: 'tarjetas',
    nombre: 'Tarjetas de presentación',
    areaId: 'impresion',
    modo: 'millar',
    precio: 450,
    tamanos: [
      { id: 'estandar', nombre: 'Estándar 9 × 5 cm', factor: 1 },
      { id: 'cuadrada', nombre: 'Cuadrada 6 × 6 cm', factor: 1.1 },
    ],
    acabados: [
      { id: 'mate', nombre: 'Laminado mate', precio: 150 },
      { id: 'brillo', nombre: 'Barniz de brillo selectivo', precio: 280 },
      { id: 'esquinas', nombre: 'Esquinas redondas', precio: 90 },
    ],
  },
  {
    id: 'volantes',
    nombre: 'Volantes',
    areaId: 'impresion',
    modo: 'millar',
    precio: 900,
    tamanos: [
      { id: 'cuarto', nombre: '1/4 carta', factor: 0.6 },
      { id: 'media', nombre: 'Media carta', factor: 1 },
      { id: 'carta', nombre: 'Carta', factor: 1.8 },
    ],
    acabados: [{ id: 'doble', nombre: 'Impresión por ambos lados', precio: 350 }],
  },
  {
    id: 'stickers',
    nombre: 'Stickers en vinil',
    areaId: 'impresion',
    modo: 'pieza',
    precio: 1.7,
    tamanos: [
      { id: '5', nombre: '5 × 5 cm', factor: 1 },
      { id: '8', nombre: '8 × 8 cm', factor: 2.2 },
      { id: '10', nombre: '10 × 10 cm', factor: 3.4 },
    ],
    acabados: [
      { id: 'contorno', nombre: 'Corte a contorno', precio: 0.4 },
      { id: 'laminado', nombre: 'Laminado', precio: 0.5 },
    ],
  },
  {
    id: 'playera',
    nombre: 'Playera con DTF',
    areaId: 'dtf',
    modo: 'pieza',
    precio: 180,
    tamanos: [
      { id: 'chico', nombre: 'Estampado chico (bolsillo)', factor: 0.8 },
      { id: 'carta', nombre: 'Estampado tamaño carta', factor: 1 },
      { id: 'grande', nombre: 'Estampado grande (doble carta)', factor: 1.3 },
    ],
    acabados: [
      { id: 'espalda', nombre: 'Estampado en espalda', precio: 50 },
      { id: 'manga', nombre: 'Estampado en manga', precio: 25 },
      { id: 'premium', nombre: 'Playera premium (algodón peinado)', precio: 45 },
    ],
  },
  {
    id: 'gorra',
    nombre: 'Gorra con DTF',
    areaId: 'dtf',
    modo: 'pieza',
    precio: 150,
    tamanos: [
      { id: 'frente', nombre: 'Logo al frente', factor: 1 },
      { id: 'grande', nombre: 'Logo frente completo', factor: 1.15 },
    ],
    acabados: [{ id: 'lateral', nombre: 'Logo lateral', precio: 25 }],
  },
  {
    id: 'termo',
    nombre: 'Termo grabado con láser',
    areaId: 'laser',
    modo: 'pieza',
    precio: 220,
    tamanos: [
      { id: '500', nombre: 'Termo 500 ml', factor: 1 },
      { id: '750', nombre: 'Termo 750 ml', factor: 1.2 },
    ],
    acabados: [
      { id: 'nombre', nombre: 'Nombre personalizado por pieza', precio: 20 },
      { id: 'caja', nombre: 'Caja de regalo', precio: 35 },
    ],
  },
  {
    id: 'placa',
    nombre: 'Placa de reconocimiento grabada',
    areaId: 'laser',
    modo: 'pieza',
    precio: 380,
    tamanos: [
      { id: 'chica', nombre: '15 × 20 cm', factor: 1 },
      { id: 'grande', nombre: '20 × 30 cm', factor: 1.4 },
    ],
    acabados: [{ id: 'estuche', nombre: 'Estuche de terciopelo', precio: 90 }],
  },
  {
    id: 'mdf',
    nombre: 'Corte de MDF (señalética)',
    areaId: 'laser',
    modo: 'pieza',
    precio: 160,
    tamanos: [
      { id: '20', nombre: '20 × 30 cm', factor: 1 },
      { id: '40', nombre: '40 × 60 cm', factor: 2.6 },
    ],
    acabados: [
      { id: 'pintura', nombre: 'Pintura', precio: 60 },
      { id: 'vinil', nombre: 'Vinil aplicado', precio: 45 },
    ],
  },
  {
    id: 'acrilico',
    nombre: 'Display de acrílico cortado',
    areaId: 'laser',
    modo: 'pieza',
    precio: 450,
    tamanos: [
      { id: 'mesa', nombre: 'Display de mesa', factor: 1 },
      { id: 'mostrador', nombre: 'Display de mostrador', factor: 1.8 },
    ],
    acabados: [{ id: 'impresion', nombre: 'Impresión UV a color', precio: 120 }],
  },
]

export const PRODUCTOS_INICIALES: ProductoCatalogo[] = CATALOGO.map((p) => ({ ...p, activo: true }))

/**
 * Descuento por volumen sobre el precio de lista (antes del descuento del nivel del cliente).
 * Se aplica la escala más alta que alcance la cantidad.
 */
export const ESCALAS_VOLUMEN: { desde: number; descuento: number }[] = [
  { desde: 50, descuento: 5 },
  { desde: 100, descuento: 8 },
  { desde: 250, descuento: 12 },
]

/** Formas de cobro, para el editor de productos. */
export const MODOS_PRECIO: { id: ModoPrecio; nombre: string; ayuda: string }[] = [
  { id: 'pieza', nombre: 'Por pieza', ayuda: 'Termos, playeras, placas…' },
  { id: 'm2', nombre: 'Por metro cuadrado', ayuda: 'Lonas y viniles: el cotizador pide ancho × alto.' },
  { id: 'millar', nombre: 'Por millar', ayuda: 'Tarjetas y volantes.' },
]

/** Nombre de la unidad que se cobra, para mostrar "por m²", "por pieza"… */
export const UNIDAD_MODO: Record<ModoPrecio, { cantidad: string; precio: string }> = {
  m2: { cantidad: 'piezas', precio: 'm²' },
  pieza: { cantidad: 'piezas', precio: 'pieza' },
  millar: { cantidad: 'millares', precio: 'millar' },
}
