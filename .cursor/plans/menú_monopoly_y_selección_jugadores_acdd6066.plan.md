---
name: Menú Monopoly y selección jugadores
overview: Rediseñar la escena del menú principal con estilo Monopoly (imagen de referencia), añadir opciones Jugar / Configurar / Salir, y crear una nueva escena de selección de jugadores (cantidad y nombres) con botones Iniciar y Volver al menú.
todos: []
isProject: false
---

# Plan: Menú estilo Monopoly y escena de selección de jugadores

## 1. Estilo visual del menú (referencia imagen anexa)

La imagen muestra el tablero clásico: fondo verde, logo "MONOPOLY" en rojo con Mr. Monopoly, grupos de color por propiedades y esquinas (GO, Just Visiting, Free Parking, Go To Jail). Para el menú de aplicación se tomará ese estilo sin reproducir marcas.

- **Fondo**: Usar `tablero.png` como fondo del menú (ya en [public/assets/tablero.png](j:\Proyecto\bancodigitalmonopolio\public\assets\tablero.png)) con opacidad o recorte, o un fondo sólido verde tipo tablero (#2d5a27 / #3d7a37) y un panel semitransparente encima para los botones.
- **Título**: Texto "MONOPOLY" (o "Banco Monopoly") en tipografía bold, rojo con borde blanco, centrado arriba.
- **Botones**: Tres opciones claras: **Jugar**, **Configurar**, **Salir**, con estilo de “casilla” (rectángulos con borde, colores del tablero) y feedback al hover/click.

No se creará una imagen nueva de menú; se compondrá en la escena con Phaser (imagen de fondo + textos + rectángulos interactivos).

---

## 2. Escena MainMenu rediseñada

**Archivo**: [src/game/scenes/MainMenu.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainMenu.ts)

- **preload** (o cargar en Preloader): Asegurar que exista `tablero` y `background`; si se usa solo color, no hace falta tablero en menú.
- **create**:
  - Fondo: imagen del tablero a tamaño completo con `setAlpha(0.5)` o fondo verde sólido + decoración mínima (rectángulos tipo casillas).
  - Título tipo "MONOPOLY" o "Banco Monopoly" centrado en la parte superior.
  - Tres botones (Phaser `Text` o `Rectangle` + `Text` con `setInteractive`):
    - **Jugar**: `this.scene.start('SeleccionJugadores')`.
    - **Configurar**: `this.scene.start('Configuracion')` (escena placeholder por ahora: mensaje "Próximamente" o opción de sonido/volumen).
    - **Salir**: Llamar a `window.close()` si está permitido; si no, mostrar texto "Salir" con mensaje tipo "Puedes cerrar la pestaña" o no hacer nada.
  - Eliminar el `input.once('pointerdown')` que actualmente lleva a BankMonopoly; el flujo será solo vía botones.

---

## 3. Nueva escena: SeleccionJugadores

**Archivo nuevo**: `src/game/scenes/SeleccionJugadores.ts`

- **Objetivo**: Elegir cantidad de jugadores (2–4), nombres de cada uno, botón **Iniciar** y botón **Volver al menú principal**.
- **Fondo**: Reutilizar el mismo estilo que el menú (verde / tablero atenuado) para coherencia.
- **Cantidad de jugadores**:
  - Botones o texto "+" / "-" para elegir entre 2 y 4.
  - Mostrar el número actual (ej. "2 jugadores").
- **Nombres**:
  - Opción A (recomendada): **Overlay DOM**: Crear un `<form>` o `<div>` con `<input type="text">` por jugador (2–4 inputs según cantidad), posicionado encima del canvas (absolute/fixed). Al pulsar "Iniciar", leer los valores y pasarlos al GameState.
  - Opción B: Placeholder "Jugador 1", "Jugador 2", etc., sin inputs (menos trabajo, peor UX).
  - Se recomienda Opción A usando `this.add.dom()` (Phaser 3) o un `<div>` en `index.html` mostrado/ocultado según la escena; la escena recibiría una referencia al contenedor y leería `input.value` al confirmar.
- **Botones**:
  - **Iniciar**: Validar que haya al menos 2 jugadores y nombres no vacíos (o rellenar "Jugador N"). Llamar a un método en GameState para `inicializarJugadores(cantidad, nombres[])`, luego `this.scene.start('BankMonopoly')` (o la escena que sea la entrada al juego).
  - **Volver al menú principal**: `this.scene.start('MainMenu')`.
- Registrar la escena en [src/game/main.ts](j:\Proyecto\bancodigitalmonopolio\src\game\main.ts) en el array `scene`.

---

## 4. Cambios en GameState

**Archivo**: [src/game/state.ts](j:\Proyecto\bancodigitalmonopolio\src\game\state.ts)

- **Problema actual**: `inicializarDemo()` crea siempre 2 jugadores fijos; las propiedades ya están definidas.
- **Solución**:
  - Añadir método público `inicializarJugadores(cantidad: number, nombres: string[])`: limpiar `this.jugadores`, crear `cantidad` jugadores con `id: 'j1','j2',...`, `nombre` tomado de `nombres[i]` o `'Jugador ' + (i+1)`, `saldo: { cantidad: 1500, moneda: 'M$' }`, `propiedades: []`, `casillaActual: 0`. Mantener la inicialización de `this.propiedades` (solo una vez o resetear si se desea partida limpia).
  - Opcional: no llamar a `inicializarDemo()` en el constructor, o que `inicializarDemo()` solo cree propiedades y que los jugadores se creen en Preloader con 0 jugadores y se rellenen al pulsar "Iniciar" en SeleccionJugadores. La opción más simple: en Preloader seguir creando un GameState con `inicializarDemo()` (2 jugadores por defecto), y desde SeleccionJugadores llamar a `inicializarJugadores(cantidad, nombres)` para sobrescribir la lista de jugadores antes de iniciar la partida.
- Ajustar **MainScene** (y cualquier otra escena que asuma 2 fichas) para que use `state.getJugadores().length` al crear fichas y al calcular offsets, de modo que soporte 2–4 jugadores.

---

## 5. Escena Configurar (placeholder)

**Archivo nuevo**: `src/game/scenes/Configuracion.ts`

- Escena mínima: título "Configurar", texto "Próximamente" o opciones básicas (ej. volumen), y botón **Volver** que haga `this.scene.start('MainMenu')`.
- Registrar en [src/game/main.ts](j:\Proyecto\bancodigitalmonopolio\src\game\main.ts).

---

## 6. Flujo de escenas

```mermaid
flowchart LR
  Preloader --> MainMenu
  MainMenu -->|Jugar| SeleccionJugadores
  MainMenu -->|Configurar| Configuracion
  SeleccionJugadores -->|Iniciar| BankMonopoly
  SeleccionJugadores -->|Volver| MainMenu
  Configuracion -->|Volver| MainMenu
```

- **Salir**: desde MainMenu, sin cambiar de escena; solo invocar `window.close()` o mostrar mensaje.

---

## 7. Orden de implementación sugerido

1. **GameState**: Añadir `inicializarJugadores(cantidad, nombres)` y asegurar que las escenas de juego usen `getJugadores().length` (p. ej. [MainScene](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts) para fichas).
2. **MainMenu**: Rediseñar con estilo Monopoly (fondo, título, botones Jugar / Configurar / Salir).
3. **SeleccionJugadores**: Crear escena con selector de cantidad (2–4), inputs de nombres (DOM overlay o placeholders), botones Iniciar y Volver; registrar en `main.ts`.
4. **Configuracion**: Crear escena placeholder con Volver; registrar en `main.ts`.
5. **Pruebas**: Navegar MainMenu → Jugar → elegir jugadores y nombres → Iniciar → comprobar que la partida usa esos jugadores; Volver desde SeleccionJugadores y desde Configurar.

---

## 8. Detalles técnicos

- **Input de texto en Phaser**: Phaser 3 no incluye un campo de texto editable rico. Usar `this.add.dom(x, y, 'input', ...)` para un input HTML o un `<div>` fuera del canvas con `position: absolute` y z-index por encima del juego, mostrando/ocultando según la escena.
- **Límites**: 2–4 jugadores (típico Monopoly); si se desea más, ampliar el rango en el selector.
- **Assets**: Reutilizar `tablero.png` y `background`; no es obligatorio añadir nueva imagen para el menú si se compone con formas y texto.