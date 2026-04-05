import { Scene } from 'phaser';
import type { Casilla, TipoCasilla } from '../../types/game';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabaseClient';
import { REGISTRY_KEY_CLOUD_PARTIDA_ID, REGISTRY_KEY_CLOUD_SHARE_TOKEN } from '../persistence/registryKeys';
import { crearPartidaEnSupabase, guardarPartidaEnSupabase } from '../persistence/supabasePartidas';
import { GameState, REGISTRY_KEY_GAME_STATE } from '../state';
import { getTitleDeed } from '../data/titleDeeds';

const ANCHO = 1024;
const ALTO = 768;
const MARGEN = 80;
const BOARD_CX = ANCHO / 2;
const BOARD_CY = ALTO / 2;
const BOARD_W = ANCHO - 2 * MARGEN;
const BOARD_H = ALTO - 2 * MARGEN;
const BOARD_LEFT = MARGEN;
const BOARD_RIGHT = ANCHO - MARGEN;
const BOARD_TOP = MARGEN;
const BOARD_BOTTOM = ALTO - MARGEN;
const TRACK_MARGIN = Math.min(BOARD_W, BOARD_H) * 0.04;
const TRACK_LEFT = BOARD_LEFT + TRACK_MARGIN;
const TRACK_RIGHT = BOARD_RIGHT - TRACK_MARGIN;
const TRACK_TOP = BOARD_TOP + TRACK_MARGIN;
const TRACK_BOTTOM = BOARD_BOTTOM - TRACK_MARGIN;
const TRACK_W = TRACK_RIGHT - TRACK_LEFT;
const TRACK_H = TRACK_BOTTOM - TRACK_TOP;
const CELL_W = TRACK_W / 10;
const CELL_H = TRACK_H / 10;
const COLORES_FICHAS = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0x95e1d3];

const TIPOS_CASILLA: TipoCasilla[] = [
    'salida', 'propiedad', 'caja_comunidad', 'propiedad', 'impuesto', 'estacion',
    'propiedad', 'suerte', 'propiedad', 'propiedad', 'carcel',
    'propiedad', 'servicio', 'propiedad', 'propiedad', 'estacion',
    'propiedad', 'caja_comunidad', 'propiedad', 'propiedad', 'free_parking',
    'propiedad', 'suerte', 'propiedad', 'propiedad', 'estacion',
    'propiedad', 'propiedad', 'servicio', 'propiedad', 'go_to_jail',
    'propiedad', 'propiedad', 'caja_comunidad', 'propiedad', 'estacion',
    'suerte', 'propiedad', 'impuesto', 'propiedad'
];

const NOMBRES_CASILLA: string[] = [
    'GO', 'Mediterranean Avenue', 'Community Chest', 'Baltic Avenue', 'Income Tax', 'Reading Railroad',
    'Oriental Avenue', 'Chance', 'Vermont Avenue', 'Connecticut Avenue', 'Just Visiting / Jail',
    'St. Charles Place', 'Electric Company', 'States Avenue', 'Virginia Avenue', 'Pennsylvania Railroad',
    'St. James Place', 'Community Chest', 'Tennessee Avenue', 'New York Avenue', 'Free Parking',
    'Kentucky Avenue', 'Chance', 'Indiana Avenue', 'Illinois Avenue', 'B. & O. Railroad',
    'Atlantic Avenue', 'Ventnor Avenue', 'Water Works', 'Marvin Gardens', 'Go To Jail',
    'Pacific Avenue', 'North Carolina Avenue', 'Community Chest', 'Pennsylvania Avenue', 'Short Line',
    'Chance', 'Park Place', 'Luxury Tax', 'Boardwalk'
];

const DADO_SIZE = 48;
const DADO_PIP_R = 4;
const PIP_POS: Record<number, { x: number; y: number }[]> = {
    1: [{ x: 24, y: 24 }],
    2: [{ x: 14, y: 14 }, { x: 34, y: 34 }],
    3: [{ x: 14, y: 14 }, { x: 24, y: 24 }, { x: 34, y: 34 }],
    4: [{ x: 14, y: 14 }, { x: 34, y: 14 }, { x: 14, y: 34 }, { x: 34, y: 34 }],
    5: [{ x: 14, y: 14 }, { x: 34, y: 14 }, { x: 24, y: 24 }, { x: 14, y: 34 }, { x: 34, y: 34 }],
    6: [{ x: 14, y: 12 }, { x: 14, y: 24 }, { x: 14, y: 36 }, { x: 34, y: 12 }, { x: 34, y: 24 }, { x: 34, y: 36 }]
};

function generarTexturasDados(scene: Scene): void {
    for (let face = 1; face <= 6; face++) {
        if (scene.textures.exists('dado' + face)) continue;
        const g = scene.add.graphics();
        g.fillStyle(0xffffff, 1);
        g.fillRoundedRect(0, 0, DADO_SIZE, DADO_SIZE, 6);
        g.fillStyle(0x222222, 1);
        const positions = PIP_POS[face];
        for (const p of positions) g.fillCircle(p.x, p.y, DADO_PIP_R);
        g.generateTexture('dado' + face, DADO_SIZE, DADO_SIZE);
        g.destroy();
    }
}

function generarPosicionesCasillas(): Casilla[] {
    const casillas: Casilla[] = [];
    const n = 10;
    const h = CELL_H / 2;
    const w = CELL_W / 2;
    const xRight = TRACK_RIGHT - w;
    for (let i = 0; i < n; i++) {
        const xBottom = i === 0 ? xRight : xRight - (i - 1) * CELL_W;
        casillas.push({
            index: i,
            tipo: TIPOS_CASILLA[i] ?? 'propiedad',
            nombre: NOMBRES_CASILLA[i],
            x: xBottom,
            y: TRACK_BOTTOM - h
        });
    }
    for (let i = 0; i < n; i++) {
        const yLeft = i === 0 ? TRACK_BOTTOM - h : TRACK_BOTTOM - h - i * CELL_H;
        casillas.push({
            index: n + i,
            tipo: TIPOS_CASILLA[n + i] ?? 'propiedad',
            nombre: NOMBRES_CASILLA[n + i],
            x: TRACK_LEFT + w,
            y: yLeft
        });
    }
    for (let i = 0; i < n; i++) {
        const xTop = i === 0 ? TRACK_LEFT + w : TRACK_LEFT + w + i * CELL_W;
        casillas.push({
            index: 2 * n + i,
            tipo: TIPOS_CASILLA[2 * n + i] ?? 'propiedad',
            nombre: NOMBRES_CASILLA[2 * n + i],
            x: xTop,
            y: TRACK_TOP + h
        });
    }
    for (let i = 0; i < n; i++) {
        const yRight = i === 0 ? TRACK_TOP + h : TRACK_TOP + h + i * CELL_H;
        casillas.push({
            index: 3 * n + i,
            tipo: TIPOS_CASILLA[3 * n + i] ?? 'propiedad',
            nombre: NOMBRES_CASILLA[3 * n + i],
            x: TRACK_RIGHT - w,
            y: yRight
        });
    }
    return casillas;
}

export class MainScene extends Scene {
    private casillas: Casilla[] = [];
    private fichas: Phaser.GameObjects.Arc[] = [];
    private btnTirarContainer!: Phaser.GameObjects.Container;
    private txtHudSaldo!: Phaser.GameObjects.Text;
    private txtHudPropiedades!: Phaser.GameObjects.Text;
    private txtHudTurno!: Phaser.GameObjects.Text;
    private moviendo = false;
    private overlayContainer: Phaser.GameObjects.Container | null = null;
    private cartaContainer: Phaser.GameObjects.Container | null = null;
    private temporizadorTurno: Phaser.Time.TimerEvent | null = null;
    private btnCederPaso!: Phaser.GameObjects.Text;

    constructor() {
        super('MainScene');
    }

    preload() {
        this.load.setPath('');
        this.load.image('tablero', 'assets/tablero.png');
    }

    create() {
        generarTexturasDados(this);
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        this.casillas = generarPosicionesCasillas();

        const tableroImg = this.add.image(BOARD_CX, BOARD_CY, 'tablero');
        tableroImg.setDisplaySize(BOARD_W, BOARD_H);

        const hitSize = Math.min(CELL_W, CELL_H) * 0.6;
        this.casillas.forEach((c) => {
            const rect = this.add.rectangle(c.x, c.y, hitSize, hitSize, 0x000000, 0).setInteractive();
            rect.on('pointerdown', () => !this.moviendo && this.emitirEventoCasilla(c));
        });

        const fichaRadio = Math.min(CELL_W, CELL_H) * 0.2;
        const fichaOffset = Math.min(CELL_W, CELL_H) * 0.15;
        if (state) {
            state.getJugadores().forEach((jug, i) => {
                const casilla = this.casillas[jug.casillaActual];
                const offset = (i - state.getJugadores().length / 2) * fichaOffset;
                const ficha = this.add.circle(
                    casilla.x + offset,
                    casilla.y,
                    fichaRadio,
                    COLORES_FICHAS[i % COLORES_FICHAS.length]
                ).setStrokeStyle(2, 0x000000);
                this.fichas.push(ficha);
            });
        }

        const btnTirarBg = this.add.graphics();
        btnTirarBg.fillStyle(0x2d5a27, 0.95);
        btnTirarBg.fillRoundedRect(-70, -36, 140, 72, 12);
        const btnTirarIcon = this.add.image(0, -8, 'dado1').setDisplaySize(36, 36);
        const btnTirarText = this.add.text(0, 18, 'TIRAR', { fontSize: '18px', color: '#fff', fontFamily: 'Arial Black' }).setOrigin(0.5);
        this.btnTirarContainer = this.add.container(ANCHO / 2, ALTO / 2, [btnTirarBg, btnTirarIcon, btnTirarText]);
        this.btnTirarContainer.setSize(140, 72).setInteractive({ useHandCursor: true });
        this.btnTirarContainer.on('pointerdown', () => !this.moviendo && this.tirarDados());
        this.btnTirarContainer.on('pointerover', () => { this.btnTirarContainer.setScale(1.05); });
        this.btnTirarContainer.on('pointerout', () => { this.btnTirarContainer.setScale(1); });

        this.btnCederPaso = this.add
            .text(ANCHO / 2, ALTO / 2 + 60, 'Ceder el paso', { fontSize: '18px', color: '#fff', fontFamily: 'Arial' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.cederPaso())
            .on('pointerover', () => this.btnCederPaso.setStyle({ color: '#ffff88' }))
            .on('pointerout', () => this.btnCederPaso.setStyle({ color: '#fff' }));
        this.btnCederPaso.setVisible(false);

        this.add
            .text(ANCHO - 120, ALTO / 2, 'Banco', { fontSize: '24px', color: '#fff' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.launch('BankScene'));

        this.add
            .text(ANCHO - 120, ALTO / 2 + 44, 'Guardar nube', { fontSize: '16px', color: '#a8e6cf' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => void this.guardarEnNube())
            .on('pointerover', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#fff' }))
            .on('pointerout', (t: Phaser.GameObjects.Text) => t.setStyle({ color: '#a8e6cf' }));

        this.crearHUD();

        const btnVolver = this.add
            .text(80, ALTO - 40, 'Volver', { fontSize: '20px', color: '#aaa' })
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.start('MainMenu'))
            .on('pointerover', () => btnVolver.setStyle({ color: '#fff' }))
            .on('pointerout', () => btnVolver.setStyle({ color: '#aaa' }));
    }

    private async guardarEnNube() {
        if (!isSupabaseConfigured()) {
            window.alert(
                'Configura VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env para guardar en la nube.'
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
            window.alert('No hay estado de partida.');
            return;
        }
        const id = this.registry.get(REGISTRY_KEY_CLOUD_PARTIDA_ID) as string | undefined;
        const token = this.registry.get(REGISTRY_KEY_CLOUD_SHARE_TOKEN) as string | undefined;
        if (id && token) {
            const res = await guardarPartidaEnSupabase(client, id, token, state);
            if (!res.ok) {
                window.alert(res.mensaje);
                return;
            }
            window.alert('Partida guardada en la nube.');
            return;
        }
        const creado = await crearPartidaEnSupabase(client, state, null);
        if (!creado.ok) {
            window.alert(creado.mensaje);
            return;
        }
        this.registry.set(REGISTRY_KEY_CLOUD_PARTIDA_ID, creado.data.id);
        this.registry.set(REGISTRY_KEY_CLOUD_SHARE_TOKEN, creado.data.shareToken);
        window.alert(
            `Primera copia en la nube creada.\n\nID:\n${creado.data.id}\n\nToken:\n${creado.data.shareToken}\n\nGuárdalos para cargar después.`
        );
    }

    private crearHUD() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state) return;
        const j = state.getJugadorActual();
        const panelY = 24;
        const panelW = 420;
        const panelH = 56;
        const g = this.add.graphics();
        g.fillStyle(0x1a1a2e, 0.92);
        g.fillRoundedRect((ANCHO - panelW) / 2, panelY - panelH / 2, panelW, panelH, 10);
        this.txtHudSaldo = this.add.text(ANCHO / 2 - 180, panelY, `Saldo: ${j.saldo.cantidad} ${j.saldo.moneda}`, { fontSize: '16px', color: '#7bed9f', fontFamily: 'Arial' }).setOrigin(0, 0.5);
        this.txtHudPropiedades = this.add.text(ANCHO / 2 - 180, panelY + 20, `Propiedades: ${j.propiedades.length}`, { fontSize: '14px', color: '#74b9ff', fontFamily: 'Arial' }).setOrigin(0, 0.5);
        this.txtHudTurno = this.add.text(ANCHO / 2 + 90, panelY, `Turno: ${state.jugadores[state.jugadorActualIndex]?.nombre ?? '-'}`, { fontSize: '16px', color: '#ffeaa7', fontFamily: 'Arial' }).setOrigin(0.5);
    }

    private actualizarHUD() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state || !this.txtHudSaldo) return;
        const j = state.getJugadorActual();
        this.txtHudSaldo.setText(`Saldo: ${j.saldo.cantidad} ${j.saldo.moneda}`);
        this.txtHudPropiedades.setText(`Propiedades: ${j.propiedades.length}`);
        this.txtHudTurno.setText(`Turno: ${state.jugadores[state.jugadorActualIndex]?.nombre ?? '-'}`);
    }

    private tirarDados(d1Fijo?: number, d2Fijo?: number) {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state || this.moviendo) return;
        const d1 = d1Fijo ?? Phaser.Math.Between(1, 6);
        const d2 = d2Fijo ?? Phaser.Math.Between(1, 6);
        const pasos = d1 + d2;
        const jug = state.getJugadorActual();
        const inicio = jug.casillaActual;
        const posicionFinal = (inicio + pasos) % 40;
        const casillaDestino = this.casillas[posicionFinal];
        this.moviendo = true;
        this.mostrarOverlayDados(d1, d2, casillaDestino.nombre ?? `Casilla ${posicionFinal}`);
        const overlayMs = (this.registry.get('diceOverlaySeconds') as number | undefined ?? 5) * 1000;
        this.time.delayedCall(overlayMs, () => {
            this.ocultarOverlayDados();
            this.iniciarTemporizadorTurno();
            this.ejecutarMovimiento(state, jug.id, state.jugadorActualIndex, inicio, pasos, posicionFinal);
        });
    }

    private iniciarTemporizadorTurno() {
        this.cancelarTemporizadorTurno();
        const minutos = (this.registry.get('turnTimerMinutes') as number | undefined ?? 2);
        const ms = minutos * 60 * 1000;
        this.temporizadorTurno = this.time.delayedCall(ms, () => this.alTiempoTurnoAcabado());
        this.btnCederPaso.setVisible(true);
    }

    private cancelarTemporizadorTurno() {
        if (this.temporizadorTurno) {
            this.temporizadorTurno.destroy();
            this.temporizadorTurno = null;
        }
        this.btnCederPaso.setVisible(false);
    }

    private alTiempoTurnoAcabado() {
        this.temporizadorTurno = null;
        this.btnCederPaso.setVisible(false);
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state) return;
        state.jugadorActualIndex = (state.jugadorActualIndex + 1) % state.getJugadores().length;
        this.actualizarHUD();
        this.moviendo = false;
    }

    private cederPaso() {
        this.cancelarTemporizadorTurno();
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (!state) return;
        state.jugadorActualIndex = (state.jugadorActualIndex + 1) % state.getJugadores().length;
        this.actualizarHUD();
        this.moviendo = false;
    }

    private mostrarOverlayDados(d1: number, d2: number, nombreDestino: string) {
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.7);
        overlay.fillRect(0, 0, ANCHO, ALTO);
        const panelBg = this.add.graphics();
        panelBg.fillStyle(0xffffff, 1);
        panelBg.fillRoundedRect(ANCHO / 2 - 165, ALTO / 2 - 125, 330, 250, 16);
        panelBg.lineStyle(3, 0x2d3436);
        panelBg.strokeRoundedRect(ANCHO / 2 - 165, ALTO / 2 - 125, 330, 250, 16);
        const dado1Img = this.add.image(ANCHO / 2 - 55, ALTO / 2 - 25, 'dado' + d1).setDisplaySize(110, 110);
        const dado2Img = this.add.image(ANCHO / 2 + 55, ALTO / 2 - 25, 'dado' + d2).setDisplaySize(110, 110);
        const txtDestino = this.add.text(ANCHO / 2, ALTO / 2 + 80, `Mover a: ${nombreDestino}`, { fontSize: '24px', color: '#2d3436', fontFamily: 'Arial', align: 'center' }).setOrigin(0.5);
        this.overlayContainer = this.add.container(0, 0, [overlay, panelBg, dado1Img, dado2Img, txtDestino]);
        this.overlayContainer.setDepth(1000);
    }

    private ocultarOverlayDados() {
        if (this.overlayContainer) {
            this.overlayContainer.destroy();
            this.overlayContainer = null;
        }
    }

    private ejecutarMovimiento(state: GameState, jugadorId: string, idxJug: number, inicio: number, pasos: number, posicionFinal: number) {
        const ficha = this.fichas[idxJug];
        const casillasOrden = this.ordenCasillasParaAvance(inicio, pasos);
        let step = 0;
        const moverSiguiente = () => {
            if (step >= casillasOrden.length) {
                const j = state.jugadores.find((x) => x.id === jugadorId);
                if (j) j.casillaActual = posicionFinal;
                this.registry.events.emit('casilla_aterrizaje', this.casillas[posicionFinal]);
                this.events.emit('casilla_aterrizaje', this.casillas[posicionFinal]);
                const prop = state.getPropiedadPorCasilla(posicionFinal);
                if (prop && prop.dueñoId === null) {
                    this.mostrarCartaPropiedad(posicionFinal, prop.id, state);
                } else {
                    this.cancelarTemporizadorTurno();
                    state.jugadorActualIndex = (state.jugadorActualIndex + 1) % state.getJugadores().length;
                    this.actualizarHUD();
                    this.moviendo = false;
                }
                return;
            }
            const c = casillasOrden[step];
            state.avanzarJugador(jugadorId, 1);
            const fichaOffset = Math.min(CELL_W, CELL_H) * 0.15;
            this.tweens.add({
                targets: ficha,
                x: c.x + (idxJug - state.getJugadores().length / 2) * fichaOffset,
                y: c.y,
                duration: 200,
                onComplete: moverSiguiente
            });
            step++;
        };
        moverSiguiente();
    }

    private mostrarCartaPropiedad(casillaIndex: number, propiedadId: string, state: GameState) {
        const deed = getTitleDeed(casillaIndex);
        if (!deed) {
            state.jugadorActualIndex = (state.jugadorActualIndex + 1) % state.getJugadores().length;
            this.actualizarHUD();
            this.moviendo = false;
            return;
        }
        const cardW = 340;
        const cardH = 420;
        const g = this.add.graphics();
        g.fillStyle(0xf5f6fa, 0.98);
        g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        g.lineStyle(3, 0x2d3436);
        g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        const titulo = this.add.text(0, -cardH / 2 + 28, 'TITLE DEED', { fontSize: '18px', color: '#2d3436', fontFamily: 'Arial Black' }).setOrigin(0.5);
        const nombre = this.add.text(0, -cardH / 2 + 55, deed.nombre.toUpperCase(), { fontSize: '14px', color: '#2d3436', fontFamily: 'Arial', align: 'center' }).setOrigin(0.5);
        const lineas: Phaser.GameObjects.Text[] = [];
        let y = -cardH / 2 + 95;
        const line = (text: string) => {
            const t = this.add.text(-cardW / 2 + 20, y, text, { fontSize: '13px', color: '#2d3436', fontFamily: 'Arial' }).setOrigin(0, 0).setWordWrapWidth(cardW - 40);
            y += 22;
            lineas.push(t);
            return t;
        };
        if (deed.tipo === 'propiedad') {
            line(`Rent $${deed.rent}`);
            deed.rentWithHouses.forEach((r, i) => line(`With ${i + 1} House${i === 0 ? '' : 's'} $${r}`));
            line(`With HOTEL $${deed.rentWithHotel}`);
            line(`Mortgage Value $${deed.mortgageValue}`);
            line(`Houses cost $${deed.houseCost} each`);
            line(`Hotels, $${deed.hotelCost} plus 4 houses`);
        } else if (deed.tipo === 'estacion') {
            line(`Rent $${deed.rent}`);
            line(`If 2 R.R.'s are owned $${deed.rentIf2}`);
            line(`If 3 R.R.'s are owned $${deed.rentIf3}`);
            line(`If 4 R.R.'s are owned $${deed.rentIf4}`);
            line(`Mortgage Value $${deed.mortgageValue}`);
        } else {
            line(`If one Utility is owned, Rent is ${deed.rentMultiplierOne}× amount on dice.`);
            line(`If both Utilities are owned, Rent is ${deed.rentMultiplierBoth}× amount on dice.`);
            line(`Mortgage Value $${deed.mortgageValue}`);
        }
        const btnComprar = this.add.text(-75, cardH / 2 - 45, 'Comprar', { fontSize: '16px', color: '#fff', fontFamily: 'Arial', backgroundColor: '#00b894' }).setOrigin(0.5).setPadding(12, 8).setInteractive({ useHandCursor: true });
        const btnCerrar = this.add.text(75, cardH / 2 - 45, 'Cerrar', { fontSize: '16px', color: '#2d3436', fontFamily: 'Arial' }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        const cerrarCarta = () => {
            if (this.cartaContainer) {
                this.cartaContainer.destroy();
                this.cartaContainer = null;
            }
            this.cancelarTemporizadorTurno();
            state.jugadorActualIndex = (state.jugadorActualIndex + 1) % state.getJugadores().length;
            this.actualizarHUD();
            this.moviendo = false;
        };
        btnComprar.on('pointerdown', () => {
            const jug = state.getJugadorActual();
            if (state.comprarPropiedad(jug.id, propiedadId)) this.actualizarHUD();
            cerrarCarta();
        });
        btnCerrar.on('pointerdown', cerrarCarta);
        btnComprar.on('pointerover', () => btnComprar.setStyle({ color: '#dfe6e9' }));
        btnComprar.on('pointerout', () => btnComprar.setStyle({ color: '#fff' }));
        btnCerrar.on('pointerover', () => btnCerrar.setStyle({ color: '#636e72' }));
        btnCerrar.on('pointerout', () => btnCerrar.setStyle({ color: '#2d3436' }));
        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.6);
        bg.fillRect(-ANCHO / 2, -ALTO / 2, ANCHO, ALTO);
        this.cartaContainer = this.add.container(ANCHO / 2, ALTO / 2, [bg, g, titulo, nombre, ...lineas, btnComprar, btnCerrar]);
    }

    /** Casillas por las que pasa el jugador al avanzar; no incluye la posición inicial (esa no cuenta como paso). */
    private ordenCasillasParaAvance(desde: number, pasos: number): Casilla[] {
        const resultado: Casilla[] = [];
        for (let i = 1; i <= pasos; i++) {
            const idx = (desde + i) % 40;
            const c = this.casillas[idx];
            if (c) resultado.push(c);
        }
        return resultado;
    }

    private emitirEventoCasilla(casilla: Casilla) {
        this.registry.events.emit('casilla_aterrizaje', casilla);
        this.events.emit('casilla_aterrizaje', casilla);
    }

    getCasillas(): Casilla[] {
        return this.casillas;
    }
}
