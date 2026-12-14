import type { Metadata, Viewport } from 'next'
import { Barlow, Barlow_Semi_Condensed } from 'next/font/google'
import './globals.css'

// Fuentes temporales desde Google Fonts. Cuando lleguen los .ttf oficiales a
// public/fonts/, cambiar a `next/font/local` conservando los mismos nombres de variable.
const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-barlow',
  display: 'swap',
})

const barlowSemi = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-barlow-semi',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Sistema FullColor · Demo',
    template: '%s · Sistema FullColor',
  },
  description: 'Demo del sistema de pedidos y producción de FullColor Impresos y Promocionales.',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#111111',
  colorScheme: 'light',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-MX" className={`${barlow.variable} ${barlowSemi.variable}`}>
      <body className="bg-fondo text-texto font-sans antialiased">{children}</body>
    </html>
  )
}
