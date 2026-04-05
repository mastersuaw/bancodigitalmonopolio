---
name: HUD dados y cartas
overview: Rediseño del HUD (Saldo, Turno, Propiedades) con estilo moderno, botón central "Tirar dados" con icono, flujo de tirada con overlay de dados grandes y desenfoque, y carta tipo Title Deed al aterrizar en propiedad sin dueño, usando datos completos de cada propiedad.
todos: []
isProject: false
---

# Plan: HUD moderno, tirada de dados con overlay y cartas de propiedad

## 1. HUD superior (misma ubicación, diseño moderno)

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

- Mantener la barra en la parte superior (aprox. `panelY = 24`).
- Reorganizar en un panel único con estilo actual:
  - Fondo: rectángulo con bordes redondeados (o panel más ancho), color oscuro semitransparente (ej. `0x1a1a2e`, alpha 0.9), sin borde blanco duro.
  - Distribución sugerida: a la izquierda **Saldo** y **Propiedades** (en una o dos líneas con iconos o etiquetas cortas); a la derecha **Turno: [nombre]**.
  - Tipografía: tamaños y pesos que diferencien etiqueta vs valor; colores actuales (verde saldo, azul propiedades, amarillo turno) o paleta moderna coherente.
- No cambiar la lógica de `crearHUD()` ni `actualizarHUD()`; solo rediseñar el rectángulo y la posición/estilo de `txtHudSaldo`, `txtHudPropiedades`, `txtHudTurno`.

---

## 2. Botón "Tirar dados" como icono centrado

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

- Mover el botón de tirar dados desde la parte inferior (512, 680) al **centro de la pantalla** (512, 384).
- Convertirlo en botón con icono:
  - Opción A: Cargar un sprite/PNG de icono de dados (ej. `assets/dice-icon.png`) y usarlo como imagen interactiva con texto "Tirar" debajo o superpuesto.
  - Opción B: Dibujar un icono simple con Phaser Graphics (rectángulo redondeado + dos círculos simulando puntos de dado) y ponerlo en un contenedor con el texto.
- Estilo: botón con fondo (rectángulo redondeado), hover (cambio de escala o brillo), cursor pointer. Eliminar el botón de prueba "Tirar 5" o dejarlo solo en desarrollo.
- Los textos pequeños de resultado de dados (`txtDado1`, `txtDado2`) pueden quitarse de la parte inferior o mostrarse solo en el overlay de tirada (ver siguiente punto).

---

## 3. Assets: iconos de dados 1–6

- Crear o añadir 6 imágenes para las caras del dado: `dado1.png` … `dado6.png` en [public/assets/](j:\Proyecto\bancodigitalmonopolio\public\assets).
- Contenido: puntos clásicos (1 a 6) sobre fondo blanco o claro, estilo simple y legible. Si no se generan gráficos externos, se pueden dibujar con Phaser (Graphics: círculos en las posiciones estándar de un dado) y guardar en textura dinámica por escena, o usar un sprite sheet con 6 frames.
- En [MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts) (o Preloader): cargar las 6 imágenes como `dado1` … `dado6` (o un atlas `dados` con 6 frames).

---

## 4. Flujo de tirada: overlay con dados grandes y desenfoque

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

Flujo nuevo al pulsar "Tirar dados":

1. **Calcular tirada**: `d1`, `d2` (1–6), `pasos = d1 + d2`, casilla destino `(casillaActual + pasos) % 40`.
2. **Mostrar overlay**:
  - Aplicar desenfoque a la cámara: `this.cameras.main.postFX.addBlur()` (Phaser 3.60+).
  - Añadir un rectángulo de overlay semitransparente oscuro (opcional, para reforzar que el foco está en los dados).
  - Mostrar dos imágenes de dados grandes (`dado1`–`dado6`) según `d1` y `d2`, centradas en pantalla (ej. lado a lado, escala grande).
  - Debajo de los dados: texto tipo "Mover a: [nombre de la casilla destino]" (usar `this.casillas[indiceDestino].nombre`).
3. **Timer 2 segundos**: `this.time.delayedCall(2000, () => { ... })`.
4. **Al cumplir 2 s**:
  - Quitar blur: eliminar o desactivar el efecto de la cámara.
  - Destruir o ocultar el overlay (rectángulo, imágenes de dados, texto).
  - Ejecutar el movimiento de la ficha como ya se hace (tweens paso a paso con `ordenCasillasParaAvance` y `moverSiguiente`), actualizar `jug.casillaActual` a la posición final.
5. **Tras terminar el movimiento**: comprobar si la casilla final es una propiedad sin dueño (`state.getPropiedadPorCasilla(index)` y `prop.dueñoId === null`). Si es así, abrir la carta de propiedad (ver punto 6). Si no, pasar turno y actualizar HUD como ahora.
6. Eliminar o reubicar los textos de dado pequeños en la parte inferior si ya no se usan; el resultado visible será solo en el overlay.

---

## 5. Datos tipo Title Deed por propiedad (fuente: Monopoly Wiki, US version)

**Fuente oficial**: Usar **siempre la versión US** documentada en la [Monopoly Wiki (Fandom)](https://monopoly.fandom.com/wiki/Property):

- Listado US: [Property – US version](https://monopoly.fandom.com/wiki/Property#US_version): 22 calles (Mediterranean Avenue … Boardwalk), 4 Railroads (Reading, Pennsylvania, B. & O., Short Line), 2 Utilities (Electric Company, Water Works).
- Cada propiedad tiene su página con tabla tipo Title Deed; ejemplos: [Mediterranean Avenue](https://monopoly.fandom.com/wiki/Mediterranean_Avenue), [Boardwalk](https://monopoly.fandom.com/wiki/Boardwalk), [Reading Railroad](https://monopoly.fandom.com/wiki/Reading_Railroad), [Electric Company](https://monopoly.fandom.com/wiki/Electric_Company). La estructura de [Title Deeds](https://monopoly.fandom.com/wiki/Title_Deeds) describe el formato de las cartas.

**Estructura por tipo (US)**:

- **Calles**: Rent $X · With 1 House $X · With 2 Houses $X · With 3 Houses $X · With 4 Houses $X · With HOTEL $X · Mortgage Value $X · Houses cost $X each · Hotels $X plus 4 houses. Printed price = precio de compra.
- **Railroads**: Rent $25 · If 2 R.R.'s $50 · If 3 R.R.'s $100 · If 4 R.R.'s $200 · Mortgage Value $100. Cost $200 (todas).
- **Utilities**: Cost $150 · Rent 4× dice · If 2 owned 10× dice · Mortgage Value $75.

**Archivos**: [src/types/game.ts](j:\Proyecto\bancodigitalmonopolio\src\types\game.ts) y [src/game/data/titleDeeds.ts](j:\Proyecto\bancodigitalmonopolio\src\game\data\titleDeeds.ts).

- En `game.ts`: interfaz `TitleDeedDatos` con tipo (`'propiedad' | 'estacion' | 'servicio'`), nombre, precio; para calles: rent, rentWithHouses[4], rentWithHotel, mortgageValue, houseCost, hotelCost; para estaciones: rent, rentIf2, rentIf3, rentIf4, mortgageValue; para servicios: multiplicador 4x/10x, mortgageValue.
- En `titleDeeds.ts`: mapa/array por `casillaIndex` con los valores **extraídos de la wiki US** para las 28 propiedades (22 calles + 4 railroads + 2 utilities), alineados con `NOMBRES_CASILLA` y con [state.ts](j:\Proyecto\bancodigitalmonopolio\src\game\state.ts). No cambiar la interfaz `Propiedad` del estado; la carta se rellena cruzando `casillaIndex` con este dataset.

---

## 6. Carta de propiedad (modal tipo Title Deed)

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts) (o escena/componente dedicado si se prefiere).

- Mostrar solo cuando el jugador **aterriza en una casilla que es propiedad y no tiene dueño** (`getPropiedadPorCasilla` y `dueñoId === null`).
- Diseño "tipo carta" inspirado en la segunda imagen, con datos **idénticos a la versión US de la wiki**:
  - Panel centrado (rectángulo con bordes redondeados), fondo claro, borde o barra de color según grupo (opcional).
  - Título: "TITLE DEED" y **nombre de la propiedad** (tal como en la wiki).
  - Contenido según tipo (formato US de [Monopoly Wiki](https://monopoly.fandom.com/wiki/Property)):
    - **Calles**: Rent $X · With 1–4 Houses · With HOTEL · Mortgage Value · Houses cost $X each · Hotels $X plus 4 houses (datos de [titleDeeds.ts](j:\Proyecto\bancodigitalmonopolio\src\game\data\titleDeeds.ts)).
    - **Ferrocarriles**: Rent $25 · If 2/3/4 R.R.'s owned $50/$100/$200 · Mortgage Value $100.
    - **Servicios**: If one Utility 4× dice · If both 10× dice · Mortgage Value $75.
  - Botones: "Comprar" (llamar a `state.comprarPropiedad`, cerrar carta, actualizar HUD) y "Cerrar" (solo cerrar).
- Implementación: Phaser (Graphics + Text) o DOM overlay (`add.dom`) con HTML/CSS para la carta; mantenerla encima del canvas y ocultarla al pulsar Comprar o Cerrar.
- Tras cerrar la carta: avanzar turno (`jugadorActualIndex`), `actualizarHUD()`, `moviendo = false`.

---

## 7. Orden de implementación sugerido

1. Añadir interfaz y datos Title Deed (`game.ts` + `titleDeeds.ts`) y asegurar que cada `casillaIndex` de propiedad tenga su entrada.
2. Assets: crear/cargar iconos dados 1–6 e icono de botón (o dibujar con Graphics).
3. MainScene: rediseño del HUD (panel y textos) y mover botón Tirar al centro con icono.
4. MainScene: implementar overlay de tirada (blur, dados grandes, texto destino, timer 2 s, luego movimiento).
5. MainScene: al finalizar movimiento, si propiedad sin dueño → mostrar carta con datos de Title Deed y botones Comprar/Cerrar.

---

## 8. Diagrama del flujo de tirada

```mermaid
sequenceDiagram
    participant User
    participant MainScene
    participant Overlay
    participant State

    User->>MainScene: Clic "Tirar dados"
    MainScene->>MainScene: d1, d2, pasos, casillaDestino
    MainScene->>MainScene: camera.postFX.addBlur()
    MainScene->>Overlay: Mostrar dados grandes + "Mover a: X"
    MainScene->>MainScene: time.delayedCall(2000)
    Note over MainScene: 2 segundos
    MainScene->>MainScene: Quitar blur y overlay
    MainScene->>MainScene: Tweens movimiento ficha
    MainScene->>State: Actualizar casillaActual
    alt Propiedad sin dueño
        MainScene->>Overlay: Mostrar carta Title Deed
        User->>MainScene: Comprar o Cerrar
        MainScene->>State: comprarPropiedad (si Comprar)
    end
    MainScene->>State: Siguiente turno
    MainScene->>MainScene: actualizarHUD()
```



---

## 9. Detalles técnicos

- **Blur**: `this.cameras.main.postFX.addBlur()` y al cerrar el overlay guardar referencia al efecto para `remove()` o `setActive(false)`.
- **Dados**: Si no hay PNG, se puede usar un único sprite sheet `dados.png` con 6 frames y `this.add.image(x, y, 'dados', frameIndex)`.
- **Carta**: Si se usa DOM, reutilizar el contenedor ya existente para DOM (`dom.createContainer: true` en [main.ts](j:\Proyecto\bancodigitalmonopolio\src\game\main.ts)); crear un div con la estructura de la carta y mostrarlo/ocultarlo según convenga.
- **Sincronización**: Deshabilitar el botón Tirar mientras `moviendo === true` y hasta que se cierre la carta si se muestra (para no permitir otra tirada antes de cerrar).

