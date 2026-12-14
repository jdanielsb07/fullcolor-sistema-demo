import { Hammer } from 'lucide-react'
import { EstadoVacio } from './EstadoVacio'
import { EncabezadoPagina } from './EncabezadoPagina'
import { Tarjeta } from './Tarjeta'

const FASES: Record<number, string> = {
  2: 'Pedidos: tablero con los 9 estados, candados y detalle con historial',
  3: 'Cotizador y clientes',
  4: 'Mis trabajos y producción por área',
  5: 'Roles y permisos, bitácora y reasignar trabajos',
  6: 'Panel de inicio, pantallas "próximamente" y pulido final',
}

/** Marcador temporal mientras se construye cada fase de la demo. */
export const EnConstruccion = ({ titulo, fase }: { titulo: string; fase: keyof typeof FASES }) => (
  <>
    <EncabezadoPagina titulo={titulo} />
    <Tarjeta>
      <EstadoVacio icono={Hammer} titulo={`Se construye en la Fase ${fase}`} descripcion={FASES[fase]} />
    </Tarjeta>
  </>
)
