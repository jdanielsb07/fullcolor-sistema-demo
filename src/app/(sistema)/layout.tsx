import { ProveedorDemo } from '@/components/layout/ProveedorDemo'
import { Marco } from '@/components/layout/Marco'

// Todas las pantallas del sistema comparten el marco (barra lateral + superior).
// Son componentes de cliente porque leen el store de la demo, que vive en el navegador.
export default function SistemaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ProveedorDemo>
      <Marco>{children}</Marco>
    </ProveedorDemo>
  )
}
