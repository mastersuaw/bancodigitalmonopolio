import { Scene, GameObjects } from 'phaser';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabaseClient';
import { crearPartidaEnSupabase } from '../persistence/supabasePartidas';
import { REGISTRY_KEY_CLOUD_PARTIDA_ID, REGISTRY_KEY_CLOUD_SHARE_TOKEN } from '../persistence/registryKeys';
import { GameState, REGISTRY_KEY_GAME_STATE } from '../state';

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

        const panelY = 360;
        crearBoton(this, CX, panelY, 'JUGAR', () => this.scene.start('SeleccionJugadores'));
        crearBoton(this, CX, panelY + 58, 'CONFIGURAR', () => this.scene.start('Configuracion'));
        crearBoton(this, CX, panelY + 116, 'CREAR PARTIDA EN NUBE', () => void this.crearPartidaEnNube());
        crearBoton(this, CX, panelY + 174, 'CARGAR DESDE NUBE', () => this.scene.start('CloudCargarScene'));
        crearBoton(this, CX, panelY + 232, 'SALIR', () => this.salir());
    }

    private async crearPartidaEnNube() {
        if (!isSupabaseConfigured()) {
            window.alert(
                'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en un archivo .env. El juego funciona sin ellas, pero la nube no.'
            );
            return;
        }
        const client = getSupabaseClient();
        if (!client) {
            window.alert('No se pudo inicializar el cliente de Supabase.');
            return;
        }
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state) {
            window.alert('No hay estado de partida en memoria.');
            return;
        }
        const res = await crearPartidaEnSupabase(client, state, null);
        if (!res.ok) {
            window.alert(res.mensaje);
            return;
        }
        this.registry.set(REGISTRY_KEY_CLOUD_PARTIDA_ID, res.data.id);
        this.registry.set(REGISTRY_KEY_CLOUD_SHARE_TOKEN, res.data.shareToken);
        window.alert(
            `Partida creada en la nube.\n\nID:\n${res.data.id}\n\nToken (guárdalo en lugar seguro):\n${res.data.shareToken}`
        );
    }

    private salir() {
        try {
            window.close();
        } catch {
            // En muchos entornos window.close() no cierra la pestaña
        }
    }
}
