import { Scene } from 'phaser';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabaseClient';
import { cargarPartidaDesdeSupabase } from '../persistence/supabasePartidas';
import { REGISTRY_KEY_CLOUD_PARTIDA_ID, REGISTRY_KEY_CLOUD_SHARE_TOKEN } from '../persistence/registryKeys';
import { REGISTRY_KEY_GAME_STATE } from '../state';

const ANCHO = 1024;
const ALTO = 768;
const CX = ANCHO / 2;
const CY = ALTO / 2;
const VERDE_TABLERO = 0x2d5a27;

export class CloudCargarScene extends Scene {
    private containerDom!: HTMLDivElement;
    private domElement!: Phaser.GameObjects.DOMElement;

    constructor() {
        super('CloudCargarScene');
    }

    create() {
        this.add.image(CX, CY, 'tablero').setDisplaySize(ANCHO, ALTO).setAlpha(0.4);
        this.add.rectangle(CX, CY, ANCHO, ALTO, VERDE_TABLERO, 0.5);

        this.add
            .text(CX, 100, 'CARGAR PARTIDA (NUBE)', {
                fontFamily: 'Arial Black',
                fontSize: 32,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 5,
                align: 'center'
            })
            .setOrigin(0.5);

        this.add
            .text(CX, 150, 'Pega el ID y el token que guardaste al crear la partida.', {
                fontFamily: 'Arial',
                fontSize: 16,
                color: '#dfe6e9',
                align: 'center',
                wordWrap: { width: 700 }
            })
            .setOrigin(0.5);

        this.crearFormularioDom();
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.domElement?.destroy();
        });

        this.add
            .text(CX, 560, 'CARGAR', {
                fontFamily: 'Arial Black',
                fontSize: 24,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => void this.intentarCargar())
            .on('pointerover', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#ffff88' }))
            .on('pointerout', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#ffffff' }));

        this.add
            .text(CX, 620, 'VOLVER', {
                fontFamily: 'Arial Black',
                fontSize: 22,
                color: '#aaaaaa',
                stroke: '#000000',
                strokeThickness: 3
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.start('MainMenu'))
            .on('pointerover', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#fff' }))
            .on('pointerout', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#aaaaaa' }));
    }

    private crearFormularioDom() {
        this.containerDom = document.createElement('div');
        this.containerDom.style.cssText =
            'width:520px;margin:0 auto;text-align:left;color:#fff;font-family:Arial;font-size:15px;';

        const filaId = document.createElement('div');
        filaId.style.marginBottom = '14px';
        const labId = document.createElement('label');
        labId.textContent = 'ID partida (UUID): ';
        labId.style.display = 'block';
        labId.style.marginBottom = '6px';
        const inputId = document.createElement('input');
        inputId.type = 'text';
        inputId.id = 'cloud-input-partida-id';
        inputId.placeholder = 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx';
        inputId.style.width = '100%';
        inputId.style.boxSizing = 'border-box';
        inputId.style.padding = '8px';
        filaId.appendChild(labId);
        filaId.appendChild(inputId);

        const filaTok = document.createElement('div');
        const labTok = document.createElement('label');
        labTok.textContent = 'Token (UUID): ';
        labTok.style.display = 'block';
        labTok.style.marginBottom = '6px';
        const inputTok = document.createElement('input');
        inputTok.type = 'text';
        inputTok.id = 'cloud-input-share-token';
        inputTok.placeholder = 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx';
        inputTok.style.width = '100%';
        inputTok.style.boxSizing = 'border-box';
        inputTok.style.padding = '8px';
        filaTok.appendChild(labTok);
        filaTok.appendChild(inputTok);

        this.containerDom.appendChild(filaId);
        this.containerDom.appendChild(filaTok);
        this.domElement = this.add.dom(CX, 340, this.containerDom);
    }

    private async intentarCargar() {
        if (!isSupabaseConfigured()) {
            window.alert('Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en un archivo .env para usar la nube.');
            return;
        }
        const client = getSupabaseClient();
        if (!client) {
            window.alert('No se pudo inicializar el cliente de Supabase.');
            return;
        }
        const inputId = document.getElementById('cloud-input-partida-id') as HTMLInputElement | null;
        const inputTok = document.getElementById('cloud-input-share-token') as HTMLInputElement | null;
        const partidaId = inputId?.value?.trim() ?? '';
        const shareToken = inputTok?.value?.trim() ?? '';
        if (!partidaId || !shareToken) {
            window.alert('Introduce el ID y el token de la partida.');
            return;
        }
        const res = await cargarPartidaDesdeSupabase(client, partidaId, shareToken);
        if (!res.ok) {
            window.alert(res.mensaje);
            return;
        }
        this.registry.set(REGISTRY_KEY_GAME_STATE, res.estado);
        this.registry.set(REGISTRY_KEY_CLOUD_PARTIDA_ID, partidaId);
        this.registry.set(REGISTRY_KEY_CLOUD_SHARE_TOKEN, shareToken);
        this.scene.start('MainScene');
    }
}
