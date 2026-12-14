# Avance de la demo

Bitácora de trabajo entre fases. **Actualizar este archivo al terminar cada fase.**

## Fase 1 · Base — ✅ terminada (14 dic 2026)

- Proyecto Next.js 16.5 + TypeScript estricto + Tailwind 4, a partir de la plantilla de FullColor Technology.
- Marca: tokens `--fc-azul`, `--fc-negro`, `--fc-lima` en `src/app/globals.css` (valores provisionales); Barlow + Barlow Semi Condensed desde Google Fonts; logo oficial en `public/logo.webp`.
- Marco: barra lateral por rol, barra superior con buscador (aún sin funcionar), campana de avisos, etiqueta "Modo demo", selector "Entrar como" y "Reiniciar demo".
- Datos de ejemplo ficticios en `src/data/` con fechas relativas a hoy: 9 personas, 18 clientes, 23 pedidos activos (incluye los casos especiales del brief) y 67 cerrados como historial; bitácora generada según el paso de cada pedido.
- Store de Zustand persistido en localStorage (`src/store/demo.ts`).
- Reglas en `src/lib/`: `puede()`, `pedidoVisiblePara()`, `PASOS_FLUJO`, `siguienteEstado()`, precios por nivel.
- Todas las rutas existen; las que faltan muestran "Se construye en la Fase N".

### Decisiones tomadas (no estaban en el brief)
- **Alcance por rol** (`todos` / `area` / `propios`): Diseño y Compras ven solo lo suyo; Producción ve su área. Será editable en la Fase 5.
- **Producción** se divide en tres roles (Impresión, DTF, Láser), cada uno limitado a su área.
- 9 personas (la suma exacta de puestos del brief).
- Next actualizado de 16.3.5 a 16.5.1 por vulnerabilidades críticas.

### Cómo correrla
`npm install` y `npm run dev` → http://localhost:3000

## Siguiente: Fase 2 · Pedidos
Tablero kanban con los 9 estados + "En investigación", los dos candados (sin anticipo no se empieza; sin aprobación no se produce), filtros por área/responsable/fecha, y detalle del pedido con línea de pasos, bitácora, evidencia y orden de trabajo imprimible. Ver sección 6.3 y 6.4 de `BRIEF.md`.

## Pendientes conocidos
- Buscador de la barra superior: conectar en la Fase 6.
- Colores oficiales de marca por confirmar.
