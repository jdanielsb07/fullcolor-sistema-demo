# Brief: Demo del Sistema FullColor

> Este archivo es para Claude Code. Guárdalo en la raíz del proyecto (por ejemplo como `BRIEF.md`) y pídele a Claude Code que lo lea antes de empezar.

---

## 1. Contexto

FullColor es una imprenta y negocio de promocionales en Guadalajara (Impresos y Promocionales). Tiene tres áreas de producción: **impresión general**, **DTF** y **láser** (grabado y corte). Hoy los trabajos se pasan en papel, por WhatsApp o de palabra, y se pierden cuando alguien falta o no avisa. Usan **Admiprint** como punto de venta.

Queremos construir un sistema propio para que **la información del negocio viva en el sistema y no en las personas**: cada trabajo tiene responsable, estado e historial, cada persona ve lo que le toca, y el negocio se administra desde un solo lugar. Este sistema reemplazará a Admiprint cuando esté probado.

**Esto es una DEMO**, no el sistema final. Su objetivo es **presentarle la idea al dueño del negocio** (el encargado de compras y producción) y al equipo, para que vean cómo funcionaría y validen el flujo antes de invertir en el desarrollo real.

## 2. Qué debe ser la demo

- Una aplicación web **navegable y clicable**, con **datos de ejemplo** (mock), **sin backend ni base de datos real**.
- El estado vive en memoria (por ejemplo, un store con Zustand o React Context) y se guarda en `localStorage` para que los cambios aguanten al recargar. Debe haber un botón **"Reiniciar demo"** que restaure los datos de ejemplo.
- Debe sentirse como un sistema real: se pueden mover pedidos de estado, crear una cotización, cambiar de usuario y ver cómo cambia lo que se ve según el rol.
- Interfaz en **español (México)**, moneda en **MXN** con formato `$1,250.00`, fechas en formato `14 dic 2026`.
- Diseñada para **escritorio** primero (se presentará en computadora), pero que no se rompa en tablet.

## 3. Stack

Usar el mismo stack con el que trabajamos en FullColor Technology, para que después se pueda reutilizar:

- **Next.js** (App Router) + **TypeScript** (modo estricto)
- **Tailwind CSS**
- Íconos: **lucide-react**
- Estado: **Zustand** con persistencia en `localStorage`
- Gráficas (solo en el panel de inicio): **Recharts**
- Sin MongoDB por ahora. Dejar los datos de ejemplo en `src/data/` con tipos bien definidos en `src/types/`, para que más adelante se puedan cambiar por una base de datos sin rehacer las pantallas.

## 4. Estilo visual: FullColor principal

- **Fondo blanco** y superficies en gris muy claro, para que se vea profesional y limpio.
- **Colores de marca:** azul, negro y verde lima.
  - Negro: barra lateral, encabezados fuertes y textos principales.
  - Azul: acciones principales (botones, enlaces, elementos seleccionados).
  - Verde lima: acentos y detalles (indicadores activos, estados "listo / entregado", el borde del logo). Usarlo con moderación: no como fondo de textos largos, porque el lima sobre blanco se lee mal.
  - ⚠️ **Códigos de color exactos:** usar variables CSS / tokens de Tailwind (`--fc-azul`, `--fc-negro`, `--fc-lima`) para poder ajustarlos en un solo lugar. Valores provisionales hasta confirmar los oficiales: azul `#0057B8`, negro `#111111`, lima `#B5E61D`.
- **Tipografía:** **Barlow** para textos y **Barlow Semi Condensed** para títulos, números grandes y encabezados de tabla (en ExtraBold o Black para títulos). Las fuentes `.ttf` se agregarán en `public/fonts/`; cargarlas con `next/font/local`. Si todavía no están, usar Barlow de Google Fonts temporalmente.
- **Logo:** hexágono negro con borde lima y "FULL COLOR" en lima. Dejar un espacio para el logo en `public/logo.svg` (si no está, usar un hexágono simple como marcador temporal).
- **Motivo gráfico:** el **hexágono** puede aparecer en detalles discretos (avatares, insignias de nivel de cliente, estados vacíos). Sin exagerar.
- Esquinas ligeramente redondeadas, sombras suaves, mucho espacio en blanco, tablas limpias. Que se sienta como una herramienta seria de trabajo, no como una plantilla genérica.

## 5. Estructura general de la app

- **Barra lateral izquierda (negra)** con el logo y los módulos. Solo aparecen los módulos a los que tiene acceso el rol del usuario actual.
- **Barra superior** con buscador, campana de avisos y el **selector de usuario** (ver abajo).
- **Selector de usuario para la demo:** un menú en la barra superior para "entrar como" distintas personas (Administrador, Mostrador, Diseño, Producción DTF, Compras). Al cambiar, la app muestra solo lo que ese rol puede ver. **Esto es clave para la presentación.** Agregar una etiqueta discreta tipo "Modo demo".

## 6. Pantallas de la demo (en orden de prioridad)

### 6.1 Inicio (panel)
- Para el Administrador: tarjetas con pedidos activos, pedidos atrasados, pendientes de anticipo, pendientes de aprobación, entregas de hoy y ventas de la semana; una gráfica sencilla de ventas, y la lista de "Pendientes del día".
- Para los demás roles: va directo a **Mis trabajos**.

### 6.2 Mis trabajos
- Cada persona ve los trabajos asignados a ella o a su área, **ordenados por fecha de entrega**, con los atrasados resaltados.
- Botón para avanzar el trabajo al siguiente estado.

### 6.3 Pedidos: tablero por estado (pantalla principal de la demo)
Tablero tipo kanban con una columna por estado. **Flujo del pedido (9 pasos):**

1. **Recepción**: por mostrador o WhatsApp (mostrar el canal con un ícono).
2. **Cotización**: queda registrado quién la hizo.
3. **Anticipo**: según la condición del cliente; los clientes exentos pasan directo.
4. **Archivos o diseño**: diseño completo o solo preparación, asignado al diseñador o encargado.
5. **Aprobación del cliente**: con evidencia (link o captura de WhatsApp). Si no aprueba, regresa a Archivos ("no, se corrige").
6. **Producción**: en su área (impresión general, DTF o láser).
7. **Empaque**
8. **Aviso al cliente**: sale automático cuando el trabajo está listo (en la demo, mostrar un aviso tipo "Mensaje enviado al cliente por WhatsApp").
9. **Entrega y liquidación**: se cobra el saldo.

Estado aparte: **En investigación**, cuando no manejamos el producto y el cliente no tiene prisa; queda a cargo de quien cotizó, con fecha de respuesta.

**Dos candados (deben verse claramente en la demo):**
- **Sin anticipo no se empieza:** un pedido no puede pasar de Anticipo a Archivos si no tiene anticipo registrado, salvo que el cliente esté exento. Si se intenta, mostrar un mensaje claro con un ícono de candado.
- **Sin aprobación no se produce:** un pedido no puede pasar a Producción sin aprobación con evidencia adjunta.

Las tarjetas muestran: folio, cliente (con su insignia de nivel), producto, área, responsable, fecha de entrega y saldo (solo si el rol puede ver montos). Filtros por área, responsable y fecha.

### 6.4 Detalle del pedido
- Datos del cliente, productos, montos (anticipo, total, saldo), área, responsable y fecha de entrega.
- Línea de pasos del flujo con el paso actual marcado.
- **Historial / bitácora del pedido**: quién hizo qué y cuándo (ej. "Ana registró anticipo de $500 · 12 dic 11:40").
- Sección de evidencia de aprobación (imagen de ejemplo o link).
- Botones: avanzar estado, reasignar, imprimir orden de trabajo (abre una vista imprimible sencilla).

### 6.5 Nueva cotización (cotizador)
- Elegir cliente → el sistema muestra su **nivel** y aplica **su precio y su condición de pago** automáticamente.
- Agregar productos con cotizador automático: tipo de producto, **tamaño, cantidad y acabados** → calcula el precio.
- Resumen con subtotal, total, anticipo requerido (según la condición del cliente) y saldo.
- Botones: "Convertir en pedido" (crea el pedido en el tablero) y "Enviar PDF por WhatsApp / correo" (en la demo solo muestra una vista previa del PDF y un aviso de enviado).

### 6.6 Clientes
- Lista con nombre, contacto, **nivel** (General / Frecuente / Preferente), condición de pago y total comprado.
- **Ficha del cliente:** datos, contacto, historial de compras, nivel, condición de pago y excepciones (precio o condición especial por encima de su nivel).
- **Sugerencia de nivel:** un aviso tipo "Este cliente podría subir a Frecuente (8 pedidos en 3 meses)" con botón para aceptar; la decisión es del administrador.

| Nivel | Para quién | Beneficios (provisionales para la demo) |
|---|---|---|
| General | Clientes nuevos u ocasionales | Precio normal, anticipo del 50% y liquidar al entregar |
| Frecuente | Compran seguido | 10% de descuento, anticipo del 30% |
| Preferente | Los mejores clientes o mayoristas | 15% de descuento, sin anticipo |

> Los porcentajes son de ejemplo: todavía no están definidos. Dejarlos configurables.

### 6.7 Producción por área
- Una vista por área (Impresión general, DTF, Láser) con su lista de pendientes.
- Los trabajos pueden estar asignados a una persona o **al área completa**, para que cualquiera de ahí los tome (botón "Tomar trabajo").
- Sección de **máquinas** con sus contadores (ej. impresiones, metros) y trabajos enviados a **maquila externa**.
- Botón "Agregar área" que muestra cómo se daría de alta un área nueva con sus propios pasos, sin programar.

### 6.8 Usuarios y roles (solo Administrador)
- Lista de usuarios con su rol.
- **Editor de roles:** nombre del rol → módulos con acceso → por cada módulo, casillas para **ver, crear, editar, eliminar** y **ver precios y montos** → limitar a un área (ej. "Producción DTF" solo ve DTF) → asignar personas.
- Botones: **Duplicar rol**, y dar un permiso extra a una sola persona.
- Candados: solo el administrador edita roles y siempre debe quedar al menos un administrador.
- Botón **"Reasignar trabajos"** cuando alguien falta: elegir a la persona y pasar sus trabajos a otra con un clic.

Roles de arranque:

| Rol | Acceso |
|---|---|
| Administrador | Todo, incluida la configuración de roles |
| Mostrador | Clientes, cotizaciones, pedidos, punto de venta, cobros |
| Diseño | Sus trabajos de archivos y aprobaciones, **sin precios** |
| Producción | Tablero de su área y órdenes de trabajo, **sin precios** |
| Compras | Insumos, proveedores, solicitudes y cuentas por pagar |

**Importante:** los permisos deben aplicarse de verdad en la demo. Si un rol no ve precios, no deben aparecer montos en ninguna pantalla.

### 6.9 Bitácora general (solo Administrador)
Lista de todas las acciones: quién, qué, cuándo, y en qué pedido o cliente. Incluye cambios de rol y permisos.

### 6.10 Módulos "próximamente"
Mostrar en la barra lateral, con una pantalla sencilla de "En desarrollo" y una descripción breve, para que se vea el alcance completo:
- **Dinero:** caja y corte del día, facturación CFDI, gastos por categoría, presupuesto por área.
- **Compras e inventario:** proveedores y cuentas por pagar, insumos y consumibles, almacén, solicitudes de compra (los operadores piden, compras aprueba), alerta de insumos por acabarse.
- **Reportes:** ventas, productos, clientes, utilidad.
- **Punto de venta** de mostrador.

> Si queda tiempo, hacer una versión simple de **Solicitudes de compra** (un operador pide un insumo y Compras lo aprueba), porque es fácil de entender en la presentación.

## 7. Datos de ejemplo

Crear datos realistas pero **ficticios** (no usar clientes ni empleados reales):

- **8 a 10 personas** con distintos roles (2 de mostrador, 1 de diseño, 2 de impresión general, 1 de DTF, 1 de láser, 1 de compras, 1 administrador).
- **15 a 20 clientes** repartidos en los tres niveles (empresas locales, escuelas, restaurantes, gimnasios, particulares).
- **20 a 25 pedidos** repartidos en todos los estados, incluyendo: uno atrasado, uno detenido por falta de anticipo, uno rechazado por el cliente que regresó a diseño, uno en investigación y uno de cliente exento de anticipo.
- **Productos típicos:** lonas, viniles, tarjetas de presentación, volantes, stickers, playeras con DTF, gorras con DTF, termos y placas grabadas con láser, cortes de acrílico y MDF, promocionales.
- **Máquinas** de ejemplo por área con sus contadores, y 2 o 3 trabajos en maquila externa.
- Historial / bitácora con movimientos coherentes con los pedidos.

## 8. Organización del código

```
src/
  app/            # rutas (inicio, mis-trabajos, pedidos, pedidos/[id], cotizaciones/nueva, clientes, clientes/[id], produccion, roles, bitacora, proximamente/...)
  components/     # componentes reutilizables (ui/ para botones, tablas, insignias, modales)
  data/           # datos de ejemplo
  types/          # tipos: Pedido, Cliente, Usuario, Rol, Permiso, Area, Maquina, EventoBitacora
  store/          # store de Zustand con persistencia y "reiniciar demo"
  lib/            # helpers: formato de moneda/fecha, reglas de candados, chequeo de permisos, cálculo de precios
```

- Las **reglas de negocio** (candados, permisos, precio por nivel) deben estar en funciones de `lib/`, no regadas por los componentes, para reutilizarlas en el sistema real.
- Un helper tipo `puede(usuario, modulo, accion)` para revisar permisos en todas las pantallas.

## 9. Forma de trabajo

Ir por fases y **esperar mi revisión al terminar cada una**:

1. **Base:** proyecto, estilos de marca (colores, fuentes, tokens), layout con barra lateral y superior, selector de usuario, tipos y datos de ejemplo.
2. **Pedidos:** tablero con los 9 estados y los dos candados, y detalle del pedido con historial.
3. **Cotizador y clientes:** nueva cotización con precios por nivel, lista y ficha de cliente, sugerencia de nivel.
4. **Mis trabajos y producción por área.**
5. **Roles y permisos, bitácora, reasignar trabajos.**
6. **Panel de inicio, pantallas "próximamente" y pulido final** (estados vacíos, mensajes, detalles visuales).

Antes de empezar cada fase, explícame en pocas líneas qué vas a hacer. Estoy aprendiendo a programar, así que cuando hagas algo importante (la estructura, el store, los permisos), explícame brevemente por qué lo hiciste así.

## 10. Pendientes por definir (no bloquean la demo)

Usar valores de ejemplo y dejarlos fáciles de cambiar:
- Procesos de cada área, sobre todo impresión general.
- Qué se mide en cada máquina.
- Personas que trabajan hoy y el puesto de cada una.
- Qué información no deben ver todos (precios, ganancias).
- Niveles de cliente: descuento en porcentaje o listas de precios separadas; asignados a mano o por reglas; beneficios de cada nivel.
- Qué módulos entran en la primera versión.
- Códigos exactos de los colores de marca.

## 11. Fuera de alcance (no hacer en la demo)

Backend real, base de datos, inicio de sesión real, facturación CFDI real, envío real de WhatsApp o correo, IA, app móvil, comisiones por vendedor y pedidos desde la web.
