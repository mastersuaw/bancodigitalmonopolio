import { Scene } from 'phaser';
import { GameState, REGISTRY_KEY_GAME_STATE } from '../state';

const ANCHO = 1024;
const ALTO = 768;
const MARGEN = 80;
const BOARD_CX = ANCHO / 2;
const BOARD_CY = ALTO / 2;
const BOARD_W = ANCHO - 2 * MARGEN;
const BOARD_H = ALTO - 2 * MARGEN;

export class BankMonopoly extends Scene {
    constructor() {
        super('BankMonopoly');
    }

    preload() {
        this.load.setPath('');
        this.load.image('tablero', 'assets/tablero.png');
    }

    create() {
        this.add.image(BOARD_CX, BOARD_CY, 'tablero').setDisplaySize(BOARD_W, BOARD_H);

        const btnTransfer = this.add
            .text(100, 650, 'Transferir', { fontSize: '32px', color: '#fff' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.transferirDinero())
            .on('pointerover', () => btnTransfer.setStyle({ color: '#ffff00' }))
            .on('pointerout', () => btnTransfer.setStyle({ color: '#fff' }));

        const btnTablero = this.add
            .text(350, 650, 'Ver tablero', { fontSize: '32px', color: '#fff' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.start('MainScene'))
            .on('pointerover', () => btnTablero.setStyle({ color: '#ffff00' }))
            .on('pointerout', () => btnTablero.setStyle({ color: '#fff' }));
    }

    transferirDinero() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (state) {
            const jug = state.getJugadorActual();
            const prop = state.getPropiedadPorCasilla(jug.casillaActual);
            if (prop && state.comprarPropiedad(jug.id, prop.id)) {
                console.log(`¡Propiedad comprada! ${prop.nombre}`);
            } else {
                console.log('¡Transferir / sin propiedad en esta casilla!');
            }
        }
    }
}
