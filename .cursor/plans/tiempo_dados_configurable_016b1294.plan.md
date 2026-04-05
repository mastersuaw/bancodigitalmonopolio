---
name: Tiempo dados configurable
overview: Tiempo de visualización de dados (5 s por defecto) y temporizador de turno (2 min por defecto) al ocultar los dados, ambos configurables en Configuración con Aplicar cambios.
todos: []
isProject: false
---

# Plan: Tiempo de dados y temporizador de turno configurables

## 1. Tiempo de visualización de dados en MainScene

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

- Sustituir el valor fijo en `tirarDados()` por el registry, defecto 5 segundos:
  - Duración en ms: `(this.registry.get('diceOverlaySeconds') ?? 5) * 1000`.
  - `this.time.delayedCall(duracionMs, () => { this.ocultarOverlayDados(); ... })`.

## 2. Temporizador de turno (2 min por defecto) al ocultar los dados

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

- **Cuándo inicia**: al ocultar el overlay de dados (dentro del callback del `delayedCall`, tras `ocultarOverlayDados()` y antes o después de ejecutar el movimiento). Es decir, cuando el turno continúa tras ver los dados.
- **Duración**: valor en registry `turnTimerMinutes` (minutos), por defecto 2. Duración en ms: `(this.registry.get('turnTimerMinutes') ?? 2) * 60 * 1000`.
- **Implementación**:
  - Guardar referencia al timer (ej. `private temporizadorTurno: Phaser.Time.TimerEvent | null`) para poder cancelarlo si el turno termina antes (p. ej. al cerrar la carta de propiedad o al pasar turno).
  - Al iniciar el temporizador: cancelar el anterior si existe; crear `this.time.delayedCall(duracionMs, () => this.alTiempoTurnoAcabado())`.
  - **Al acabar el tiempo**: en `alTiempoTurnoAcabado()` pasar turno automáticamente (`jugadorActualIndex` siguiente), actualizar HUD, poner `moviendo = false` y opcionalmente mostrar un texto breve ("Tiempo agotado"). No repetir si ya se pasó turno (comprobar estado).
- **Cancelar temporizador** cuando el turno termina por flujo normal: al cerrar la carta de propiedad (Comprar/Cerrar) o cuando tras el movimiento no se muestra carta (ya se pasa turno ahí). En esos puntos llamar a `this.temporizadorTurno?.destroy()` o similar y poner la referencia a null.

## 3. Botón "Ceder el paso" (solo visible con temporizador activo)

**Archivo**: [src/game/scenes/MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)

- **Ubicación**: debajo del botón "Tirar dados", en el centro de la pantalla (misma X, Y algo menor, ej. ~60 px debajo del botón Tirar).
- **Comportamiento al pulsar**: pasar el turno al siguiente jugador (avanzar `jugadorActualIndex`, actualizar HUD, `moviendo = false`), cancelar el temporizador de turno y ocultar de nuevo el botón.
- **Visibilidad**:
  - El botón debe permanecer **oculto** por defecto (`setVisible(false)` o no añadirlo al display list hasta que haga falta).
  - **Mostrar** el botón solo cuando el temporizador de turno está en curso: es decir, al iniciar el temporizador (tras ocultar los dados y arrancar el countdown), hacer `btnCederPaso.setVisible(true)`.
  - **Ocultar** el botón cuando: (a) el jugador pulse "Ceder el paso", (b) se acabe el tiempo del temporizador, (c) el turno termine por otro motivo (p. ej. al cerrar la carta de propiedad). En todos esos casos cancelar el temporizador y `btnCederPaso.setVisible(false)`.
- Crear el botón en `create()` (igual estilo que los demás: texto "Ceder el paso", interactivo, hover), guardar referencia (ej. `private btnCederPaso`) y dejarlo oculto hasta que se inicie un temporizador de turno.

## 4. Inicializar valores por defecto en Preloader

**Archivo**: [src/game/scenes/Preloader.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\Preloader.ts)

- En `create()`, tras el GameState:
  - `this.registry.set('diceOverlaySeconds', this.registry.get('diceOverlaySeconds') ?? 5);`
  - `this.registry.set('turnTimerMinutes', this.registry.get('turnTimerMinutes') ?? 2);`

## 5. Ajustes en la escena Configuración

**Archivo**: [src/game/scenes/Configuracion.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\Configuracion.ts)

- Quitar "Próximamente" y añadir dos filas de opciones:

**Opción 1 – Tiempo visualización dados**

- Etiqueta: "Tiempo visualización dados (seg.):".
- Valor mostrado + botones "-" y "+" (rango ej. 1–10 o 2–15 segundos), valor por defecto 5.

**Opción 2 – Temporizador de turno**

- Etiqueta: "Temporizador por turno (min.):".
- Valor mostrado + botones "-" y "+" (rango ej. 1–5 o 1–10 minutos), valor por defecto 2.
- Este valor es el que se usa como temporizador de 2 minutos (o el elegido) al ocultar los dados.
- **Botón "Aplicar cambios"**: al pulsar, guardar ambos en registry:
  - `this.registry.set('diceOverlaySeconds', valorDados);`
  - `this.registry.set('turnTimerMinutes', valorTemporizador);`
  - Opcional: texto breve "Cambios aplicados".
- Mantener botón **"Volver"** a MainMenu.

## 6. Flujo de datos

```mermaid
sequenceDiagram
    participant Preloader
    participant Registry
    participant Configuracion
    participant MainScene

    Preloader->>Registry: set diceOverlaySeconds 5, turnTimerMinutes 2
    Configuracion->>Registry: get both
    Configuracion->>Registry: set both on Aplicar
    MainScene->>Registry: get diceOverlaySeconds for overlay delay
    MainScene->>Registry: get turnTimerMinutes for timer after overlay
    MainScene->>MainScene: delayedCall overlay then start turn timer
```



## 7. Resumen de cambios


| Archivo                                                                                | Cambio                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [MainScene.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\MainScene.ts)         | (1) Usar `(registry.get('diceOverlaySeconds') ?? 5) * 1000` en el delayedCall del overlay. (2) Tras ocultar overlay, iniciar temporizador; al acabar, pasar turno y actualizar HUD; cancelar temporizador cuando el turno termina por carta o por flujo normal. (3) Botón "Ceder el paso" debajo de "Tirar dados", creado en create() y oculto; mostrarlo solo al iniciar el temporizador de turno; al pulsar o al terminar/cancelar temporizador, ocultarlo y cancelar timer. |
| [Preloader.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\Preloader.ts)         | Inicializar `diceOverlaySeconds` en 5 y `turnTimerMinutes` en 2 si no existen.                                                                                                                                                                                                                                                                                                                                                                                                 |
| [Configuracion.ts](j:\Proyecto\bancodigitalmonopolio\src\game\scenes\Configuracion.ts) | Dos opciones: tiempo dados (seg.) y temporizador por turno (min.) con -/+, y "Aplicar cambios" que guarde ambos en registry; quitar "Próximamente".                                                                                                                                                                                                                                                                                                                            |


Claves de registry sugeridas: `'diceOverlaySeconds'` (número, segundos) y `'turnTimerMinutes'` (número, minutos).