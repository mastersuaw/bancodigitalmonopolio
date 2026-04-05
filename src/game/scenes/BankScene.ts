import { Scene } from 'phaser';
import { GameState, REGISTRY_KEY_GAME_STATE } from '../state';

export class BankScene extends Scene {
    private panel: Phaser.GameObjects.Rectangle | null = null;
    private txtSaldo: Phaser.GameObjects.Text | null = null;

    constructor() {
        super('BankScene');
    }

    create() {
        const w = 400;
        const h = 400;
        const x = 512 - w / 2;
        const y = 384 - h / 2;

        this.panel = this.add.rectangle(512, 384, w, h, 0x1a1a2e, 0.95).setStrokeStyle(2, 0x4a90d9);
        this.add.text(512, y + 40, 'Banco', { fontSize: '28px', color: '#fff' }).setOrigin(0.5);

        this.actualizarTextoSaldo();

        const btnLogin = this.add
            .text(512, y + 100, 'Iniciar sesión (simulado)', { fontSize: '20px', color: '#aaccff' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.loginSimulado());
        const btnTransfer = this.add
            .text(512, y + 160, 'Transferir P2P', { fontSize: '20px', color: '#aaccff' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.transferirP2P());
        const btnPrestamo = this.add
            .text(512, y + 220, 'Solicitar préstamo', { fontSize: '20px', color: '#aaccff' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.solicitarPrestamo());
        const btnCerrar = this.add
            .text(512, y + h - 50, 'Cerrar', { fontSize: '20px', color: '#ffaa66' })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.cerrar());

        [btnLogin, btnTransfer, btnPrestamo, btnCerrar].forEach((t) =>
            t.on('pointerover', () => t.setStyle({ color: '#ffff88' })).on('pointerout', () => t.setStyle({ color: t === btnCerrar ? '#ffaa66' : '#aaccff' }))
        );
    }

    private actualizarTextoSaldo() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (this.txtSaldo) this.txtSaldo.destroy();
        if (state) {
            const j = state.getJugadorActual();
            this.txtSaldo = this.add
                .text(512, 384 - 160, `Saldo: ${j.saldo.cantidad} ${j.saldo.moneda}`, { fontSize: '18px', color: '#aaffaa' })
                .setOrigin(0.5);
        }
    }

    private loginSimulado() {
        console.log('Login simulado');
    }

    private animarBilletes(cantidad: number, haciaArriba: boolean) {
        const startY = 384;
        const endY = haciaArriba ? 200 : 500;
        for (let i = 0; i < Math.min(cantidad, 5); i++) {
            const bill = this.add.rectangle(512 + (i - 2) * 30, startY, 24, 12, 0x2ecc71);
            this.tweens.add({
                targets: bill,
                y: endY,
                alpha: 0,
                duration: 600,
                delay: i * 80,
                onComplete: () => bill.destroy()
            });
        }
    }

    private transferirP2P() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (state) {
            const jugadores = state.getJugadores();
            if (jugadores.length >= 2) {
                state.actualizarSaldo(jugadores[0].id, -50);
                state.actualizarSaldo(jugadores[1].id, 50);
                this.animarBilletes(3, false);
                this.time.delayedCall(400, () => this.actualizarTextoSaldo());
            }
        }
    }

    private solicitarPrestamo() {
        const state = this.registry.get(REGISTRY_KEY_GAME_STATE) as GameState | undefined;
        if (state) {
            state.agregarPrestamo({
                id: 'p' + Date.now(),
                jugadorId: state.getJugadorActual().id,
                monto: 200,
                turnosRestantes: 5,
                montoPorTurno: 40
            });
            this.animarBilletes(4, true);
            this.time.delayedCall(500, () => this.actualizarTextoSaldo());
        }
    }

    private cerrar() {
        this.scene.stop('BankScene');
    }
}
