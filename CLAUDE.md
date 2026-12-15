# Demo del Sistema FullColor

Lee `BRIEF.md` (alcance, pantallas y fases) y `PROGRESO.md` (en qué fase vamos y decisiones tomadas) antes de trabajar.
Al terminar cada fase, actualiza `PROGRESO.md`.
Se trabaja **por fases** y se espera la revisión de Daniel al terminar cada una.
Daniel está aprendiendo a programar: al hacer algo importante, explica brevemente el porqué.

## Stack
Next.js 16 (App Router) · TypeScript estricto · Tailwind CSS v4 · lucide-react · Zustand (persistido en localStorage) · Recharts (solo panel de inicio).
Sin backend ni base de datos: todo son datos de ejemplo en memoria.

> Next.js 16 tiene cambios respecto a versiones anteriores. Ante la duda, consulta
> `node_modules/next/dist/docs/` antes de escribir código.

## Estructura

```
src/
  app/(sistema)/   # Pantallas. El layout pone el marco (barra lateral + superior) y espera a que cargue el store.
  components/
    ui/            # Piezas genéricas: Boton, Insignia, Avatar, Modal, Tarjeta, EstadoVacio…
    layout/        # Marco, BarraLateral, BarraSuperior, SelectorUsuario, Campana, ProveedorDemo
    <modulo>/      # Componentes propios de un módulo (pedidos/, clientes/, cotizaciones/, roles/, …)
  data/            # Datos de ejemplo. `crearDatosDemo()` arma todo con fechas relativas a hoy.
  types/           # Tipos del dominio. `DatosDemo` = la forma que tendría la base de datos.
  store/           # Store de Zustand: guarda y aplica cambios. NO contiene reglas de negocio.
  lib/             # Reglas de negocio y helpers puros (reutilizables en el sistema real).
  hooks/           # Hooks genéricos de React.
```

## Reglas

- **Reglas de negocio solo en `lib/`**: permisos (`puede`, `pedidoVisiblePara`, `esTrabajoDe`), flujo y candados (`PASOS_FLUJO`, `validarCambioEstado`), precios (`condicionesCliente`, `saldoPedido`, `calcularLinea`)… Los componentes las llaman, nunca las reescriben.
- **Acciones sobre pedidos** siempre con `useAccionesPedido()` (components/pedidos): ahí se juntan candado + store + bitácora.
- **Varios roles por persona** (`usuario.rolIds`): nunca buscar "el rol" a mano; usar `useRolActual()` o `rolEfectivo(usuario, roles)`, que los combina.
- **Permisos en todas las pantallas**: usar `usePuede()` (store/permisos.ts) o `puede()`. Si un rol no tiene `verMontos`, **no debe aparecer ningún monto**.
- **Alcance de pedidos por rol**: `todos`, `area` o `propios`. Filtrar siempre con `pedidoVisiblePara`.
- **Bitácora**: toda acción que cambie datos llama a `registrarEvento` del store.
- **Formatos** (`lib/formato.ts`): moneda `$1,250.00`, fecha `14 dic 2026`, fecha y hora `14 dic 11:40`. No usar `toLocaleString` suelto en componentes.
- **Datos ficticios**: nunca usar clientes reales. Las personas del equipo van solo con nombre de pila (lista dada por Daniel en `data/usuarios.ts`).
- **Constantes de contenido** (listas, menús, configuración) fuera de los componentes: en `data/` o `lib/`.
- Si cambia la forma de `DatosDemo`, subir `version` en `store/demo.ts` para que los navegadores con datos viejos se reinicien solos.

## Estilo visual

- Colores de marca definidos **una sola vez** en `src/app/globals.css` (`--fc-azul`, `--fc-negro`, `--fc-lima`); el resto se deriva. Clases: `bg-azul`, `text-negro`, `border-lima`, `bg-azul-suave`, `text-lima-texto`…
  - Negro: barra lateral y textos fuertes. Azul: acciones y seleccionados. Lima: acentos y estados "listo".
  - **Nunca texto lima sobre blanco**: usar `text-lima-texto` (versión oscura legible).
- Tipografía: `font-sans` (Barlow) para texto; `font-titulo` (Barlow Semi Condensed) para títulos, números grandes y encabezados de tabla.
- Logo oficial en `public/logo.webp` (de la plantilla); favicon en `src/app/icon.png`.
- Motivo hexagonal con la clase `.hexagono` (avatares, insignias, estados vacíos). Con moderación.
- Espaciado base-5 heredado de la plantilla: **1.5, 2.5, 5, 10, 15, 20** (6, 10, 20, 40, 60, 80 px). Para ajustes finos dentro de insignias o controles pequeños se permiten 0.5 y 1.
- Íconos de lucide-react; tamaño normal `size-4`, en navegación `size-4.5`.
- Escritorio primero; que no se rompa en tablet (≥ 768 px).

## Comandos

```bash
npm run dev     # desarrollo en http://localhost:3000
npm run lint
npm run typecheck
npm run build
```
