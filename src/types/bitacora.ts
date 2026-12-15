export type TipoEvento = 'pedido' | 'cliente' | 'rol' | 'usuario' | 'produccion' | 'compras' | 'producto' | 'sistema'

export type EventoBitacora = {
  id: string
  fecha: string
  usuarioId: string
  tipo: TipoEvento
  /** Texto legible: "registró anticipo de $500.00". */
  descripcion: string
  /** Pedido, cliente o rol relacionado, para enlazar desde la bitácora. */
  referencia: { tipo: 'pedido' | 'cliente' | 'rol' | 'usuario' | 'producto'; id: string; etiqueta: string } | null
}
