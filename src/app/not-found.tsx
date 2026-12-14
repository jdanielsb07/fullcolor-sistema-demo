import Link from 'next/link'
import { clasesBoton } from '@/components/ui/Boton'

export default function NotFound() {
  return (
    <main className="flex h-screen flex-col items-center justify-center gap-5 bg-superficie px-5 text-center">
      <span className="hexagono font-titulo flex size-24 items-center justify-center bg-negro text-3xl font-black text-lima">404</span>
      <h1 className="font-titulo text-2xl font-extrabold">Esta pantalla no existe</h1>
      <p className="max-w-md text-sm text-texto-suave">Puede que el pedido o cliente se haya borrado al reiniciar la demo.</p>
      <Link href="/" className={clasesBoton()}>Volver al inicio</Link>
    </main>
  )
}
