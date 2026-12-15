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

## Fases 2 a 6 — ✅ construidas juntas (14 dic 2026), pendientes de revisión de Daniel

Se pidieron todas de una vez para poder probar la demo completa.

### Fase 2 · Pedidos
- Tablero kanban (`/pedidos`) con los 9 pasos + "En investigación"; las tarjetas se **arrastran** a otra columna. Filtros por área, responsable y fecha.
- **Los dos candados** viven en `validarCambioEstado()` (`lib/flujo.ts`): sin anticipo no pasa a Archivos (salvo exentos) y sin evidencia de aprobación no entra a Producción. Se ven como aviso con candado en el tablero y en el detalle.
- Detalle (`/pedidos/[id]`): línea de pasos, productos, montos, evidencia de aprobación, historial, registrar anticipo / aprobación, "No aprobó, se corrige", reasignar.
- Paso 8: al llegar a "Aviso al cliente" sale solo el aviso de WhatsApp (lo registra el "Sistema" en la bitácora). Paso 9: "Entregar y liquidar" cobra el saldo y cierra el pedido.
- Orden de trabajo imprimible (`/pedidos/[id]/orden`), sin precios a propósito.
- Las acciones se concentran en `components/pedidos/useAccionesPedido.ts`: regla de `lib/` → cambio en el store → bitácora + aviso.

### Fase 3 · Cotizador y clientes
- Cotizador (`/cotizaciones/nueva`): catálogo en `data/catalogo.ts` (por m², pieza o millar; tamaños, acabados y descuento por volumen). Cálculo en `lib/cotizador.ts`. Al elegir cliente aplica su descuento y su anticipo (nivel o excepción).
- "Convertir en pedido" lo crea en Anticipo; "Enviar PDF" muestra la vista previa y el aviso de enviado.
- Clientes: lista con nivel, condición, total comprado; ficha con historial, condición especial y cambio de nivel (solo Administrador).
- Sugerencia de nivel (`sugerenciaNivel()` + `REGLAS_SUGERENCIA` en `data/niveles.ts`): CrossBox Zapopan sale sugerido a Frecuente.
- Beneficios por nivel editables desde Clientes (Administrador).

### Fase 4 · Mis trabajos y producción
- Mis trabajos: lo asignado a la persona o a su área (`esTrabajoDe()`), agrupado en atrasados / hoy / próximos, con "Tomar trabajo" y avanzar.
- Producción por área: pendientes, "Tomar trabajo", pasos del área, máquinas con "Registrar lectura", maquila externa y "Agregar área" sin programar.

### Fase 5 · Roles, bitácora, reasignar
- Personas: cambiar rol, permiso extra por persona, "Reasignar trabajos" cuando alguien falta.
- Editor de roles: nombre, alcance, área, matriz de módulos × ver/crear/editar/eliminar/montos, duplicar rol.
- Candados: siempre queda al menos un administrador; el rol Administrador no pierde "Usuarios y roles".
- Bitácora general con filtros por tipo, persona y texto.
- Extra del brief: **Solicitudes de compra** (`/solicitudes`): los operadores piden, Compras aprueba o rechaza.

### Fase 6 · Inicio y pulido
- Panel del Administrador: 6 indicadores, gráfica de ventas cobradas por semana (Recharts) y "Pendientes del día".
- Buscador de la barra superior conectado (pedidos y clientes, respetando permisos).
- Aviso si los datos de ejemplo son de otro día, con botón para reiniciar.

### Decisiones tomadas (no estaban en el brief)
- **Producción** (alcance `area`) solo ve los pedidos de su área que ya están en Producción o Empaque, más lo que tenga a su nombre.
- **Compras** ya no tiene "Mis trabajos": entra directo a Solicitudes de compra.
- **Ventas** = dinero cobrado (anticipos + liquidaciones) por fecha de pago.
- Responsable automático al cambiar de paso (`lib/asignacion.ts`): Archivos/Aprobación → Diseño; Producción → área completa; Empaque → quien produjo; lo demás → quien cotizó.
- Quien no ve montos ve el historial con las cantidades ocultas (`$ •••`).
- `DatosDemo` cambió (solicitudes, `generadoEl`): `version` del store subió a 2.
- Se cambió de pnpm a npm.

## Personas y roles reales del negocio — ✅ (14 dic 2026), pendiente de revisión de Daniel
- Roles de arranque: **Administrador, Atención a cliente, Diseño, Encargado de área, Producción, Contabilidad** (reemplazan a Mostrador, Compras y los tres de Producción).
- Personas: José (Administrador), Jacky (Atención a cliente + Diseño), Esmeralda (Contabilidad), Samuel (Encargado · Impresión), Mario (Encargado · DTF), Javier (Producción · Impresión), Salvador (Producción · DTF), Daniel (Producción · Láser). Solo nombres de pila, por indicación de Daniel.
- **Varios roles por persona** (`Usuario.rolIds`). `rolEfectivo()` en `lib/permisos.ts` los combina: permisos sumados, el alcance más amplio, administrador si alguno lo es. En "Usuarios y roles" se agregan/quitan roles y se elige el área de cada persona.
- Un rol con alcance `area` y sin área fija usa **el área de cada persona**: un solo rol "Producción" sirve para Impresión, DTF y Láser.
- Candados nuevos: toda persona conserva al menos un rol; sigue debiendo quedar un administrador.
- Contabilidad aprueba las solicitudes de compra (antes Compras) y ve el panel de Inicio con montos.
- `DatosDemo` cambió (`rolIds`): `version` del store subió a 3.
- **Por confirmar con Daniel:** Diseño quedó como segundo rol de Jacky; Láser no tiene encargado; Encargado y Producción tienen casi los mismos permisos.

## Productos — ✅ (14 dic 2026), pendiente de revisión de Daniel
- Nueva pantalla **Productos** (`/productos`): lista por área con buscador, precio de lista, forma de cobro y estado.
- Agregar, modificar (nombre, área, forma de cobro, precio base, tamaños/materiales con factor, acabados con precio extra), **pausar** y eliminar.
- El catálogo pasó de constante (`data/catalogo.ts`) al store (`datos.productos`) para poder editarse; `data/catalogo.ts` solo trae los de arranque. `version` del store subió a 4.
- El cotizador solo ofrece productos **activos**. Los pedidos ya hechos no cambian: guardan nombre y precio.
- Reglas en `lib/productos.ts` (`validarProducto`, `rangoPrecios`, `describirCambiosProducto`); todo cambio queda en la bitácora (filtro "Productos").
- Permisos: Administrador todo; Atención a cliente y Contabilidad lo ven con precios; Encargado de área lo ve sin precios; Producción no lo ve. Editar exige también ver montos.

## Pendientes conocidos
- Colores oficiales de marca por confirmar.
- Precios del catálogo, niveles y reglas de sugerencia son de ejemplo.
- El buscador y el tablero no tienen versión para celular (fuera de alcance: escritorio y tablet).
