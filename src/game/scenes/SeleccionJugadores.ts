import { Scene, GameObjects } from 'phaser';
import { GameState, REGISTRY_KEY_GAME_STATE } from '../state';

const ANCHO = 1024;
const ALTO = 768;
const CX = ANCHO / 2;
const CY = ALTO / 2;
const VERDE_TABLERO = 0x2d5a27;

export class SeleccionJugadores extends Scene {
    private cantidad = 2;
    private textoCantidad!: GameObjects.Text;
    private containerDom!: HTMLDivElement;
    private domElement!: Phaser.GameObjects.DOMElement;

    constructor() {
        super('SeleccionJugadores');
    }

    create() {
        this.add.image(CX, CY, 'tablero').setDisplaySize(ANCHO, ALTO).setAlpha(0.4);
        this.add.rectangle(CX, CY, ANCHO, ALTO, VERDE_TABLERO, 0.5);

        this.add
            .text(CX, 100, 'SELECCIÓN DE JUGADORES', {
                fontFamily: 'Arial Black',
                fontSize: 36,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center'
            })
            .setOrigin(0.5);

        this.textoCantidad = this.add
            .text(CX, 200, '2 jugadores', {
                fontFamily: 'Arial',
                fontSize: 24,
                color: '#ffffff'
            })
            .setOrigin(0.5);

        this.add
            .text(CX - 120, 200, '−', {
                fontFamily: 'Arial',
                fontSize: 36,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.cambiarCantidad(-1));

        this.add
            .text(CX + 120, 200, '+', {
                fontFamily: 'Arial',
                fontSize: 36,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 2
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.cambiarCantidad(1));

        this.crearInputsDom();
        this.actualizarVisibilidadInputs();

        this.crearBoton(CX, 620, 'INICIAR', () => this.iniciarPartida());
        this.crearBoton(CX, 690, 'VOLVER AL MENÚ', () => this.scene.start('MainMenu'));
    }

    private crearInputsDom() {
        this.containerDom = document.createElement('div');
        this.containerDom.style.cssText = 'width:360px;margin:0 auto;text-align:left;color:#fff;font-family:Arial;font-size:16px;';
        for (let i = 0; i < 4; i++) {
            const fila = document.createElement('div');
            fila.id = `fila-jugador-${i}`;
            fila.style.marginBottom = '10px';
            const label = document.createElement('label');
            label.textContent = `Jugador ${i + 1}: `;
            label.style.display = 'inline-block';
            label.style.width = '90px';
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = `Jugador ${i + 1}`;
            input.id = `input-jugador-${i}`;
            input.style.width = '240px';
            input.style.padding = '6px';
            fila.appendChild(label);
            fila.appendChild(input);
            this.containerDom.appendChild(fila);
        }
        this.domElement = this.add.dom(CX, 380, this.containerDom);
    }

    private cambiarCantidad(delta: number) {
        this.cantidad = Phaser.Math.Clamp(this.cantidad + delta, 2, 4);
        this.textoCantidad.setText(`${this.cantidad} jugadores`);
        this.actualizarVisibilidadInputs();
    }

    private actualizarVisibilidadInputs() {
        for (let i = 0; i < 4; i++) {
            const fila = document.getElementById(`fila-jugador-${i}`);
            if (fila) fila.style.display = i < this.cantidad ? 'block' : 'none';
        }
    }

    private crearBoton(x: number, y: number, texto: string, callback: () => void) {
        const btn = this.add
            .text(x, y, texto, {
                fontFamily: 'Arial Black',
                fontSize: 22,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', callback)
            .on('pointerover', () => btn.setStyle({ color: '#ffff88' }))
            .on('pointerout', () => btn.setStyle({ color: '#ffffff' }));
        return btn;
    }

    private iniciarPartida() {
        const nombres: string[] = [];
        for (let i = 0; i < this.cantidad; i++) {
            const input = document.getElementById(`input-jugador-${i}`) as HTMLInputElement;
            nombres.push(input?.value?.trim() || `Jugador ${i + 1}`);
        }
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState;
        state.inicializarJugadores(this.cantidad, nombres);
        this.scene.start('MainScene');
    }
}
