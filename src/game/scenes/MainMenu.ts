import { Scene, GameObjects } from 'phaser';

const ANCHO = 1024;
const ALTO = 768;
const CX = ANCHO / 2;
const CY = ALTO / 2;
const VERDE_TABLERO = 0x2d5a27;
const ROJO_MONOPOLY = 0xc41e3a;

function crearBoton(
    scene: Scene,
    x: number,
    y: number,
    texto: string,
    callback: () => void
): GameObjects.Text {
    const btn = scene.add
        .text(x, y, texto, {
            fontFamily: 'Arial Black',
            fontSize: 28,
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            align: 'center'
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', callback)
        .on('pointerover', () => btn.setStyle({ color: '#ffff88' }))
        .on('pointerout', () => btn.setStyle({ color: '#ffffff' }));
    return btn;
}

export class MainMenu extends Scene {
    constructor() {
        super('MainMenu');
    }

    create() {
        const bg = this.add.image(CX, CY, 'tablero').setDisplaySize(ANCHO, ALTO).setAlpha(0.45);
        this.add.rectangle(CX, CY, ANCHO, ALTO, VERDE_TABLERO, 0.4);

        this.add
            .text(CX, 140, 'BANCO MONOPOLY', {
                fontFamily: 'Arial Black',
                fontSize: 52,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 8,
                align: 'center'
            })
            .setOrigin(0.5);

        const panelY = 380;
        crearBoton(this, CX, panelY, 'JUGAR', () => this.scene.start('SeleccionJugadores'));
        crearBoton(this, CX, panelY + 70, 'CONFIGURAR', () => this.scene.start('Configuracion'));
        crearBoton(this, CX, panelY + 140, 'SALIR', () => this.salir());
    }

    private salir() {
        try {
            window.close();
        } catch {
            // En muchos entornos window.close() no cierra la pestaña
        }
    }
}
