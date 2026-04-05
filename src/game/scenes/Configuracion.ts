import { Scene, GameObjects } from 'phaser';

const ANCHO = 1024;
const ALTO = 768;
const CX = ANCHO / 2;
const VERDE_TABLERO = 0x2d5a27;
const MIN_DADOS = 1;
const MAX_DADOS = 15;
const MIN_TEMPO = 1;
const MAX_TEMPO = 10;

export class Configuracion extends Scene {
    private valorDados = 5;
    private valorTemporizador = 2;
    private txtValorDados!: GameObjects.Text;
    private txtValorTemporizador!: GameObjects.Text;

    constructor() {
        super('Configuracion');
    }

    create() {
        this.add.image(CX, ALTO / 2, 'tablero').setDisplaySize(ANCHO, ALTO).setAlpha(0.4);
        this.add.rectangle(CX, ALTO / 2, ANCHO, ALTO, VERDE_TABLERO, 0.5);

        this.add
            .text(CX, 160, 'CONFIGURAR', {
                fontFamily: 'Arial Black',
                fontSize: 42,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 6,
                align: 'center'
            })
            .setOrigin(0.5);

        this.valorDados = (this.registry.get('diceOverlaySeconds') as number | undefined) ?? 5;
        this.valorDados = Phaser.Math.Clamp(this.valorDados, MIN_DADOS, MAX_DADOS);
        this.valorTemporizador = (this.registry.get('turnTimerMinutes') as number | undefined) ?? 2;
        this.valorTemporizador = Phaser.Math.Clamp(this.valorTemporizador, MIN_TEMPO, MAX_TEMPO);

        this.add.text(CX - 220, 280, 'Tiempo visualización dados (seg.):', { fontFamily: 'Arial', fontSize: 20, color: '#fff' }).setOrigin(0, 0.5);
        this.txtValorDados = this.add.text(CX, 280, String(this.valorDados), { fontFamily: 'Arial', fontSize: 20, color: '#ffff88' }).setOrigin(0.5);
        this.add.text(CX - 80, 280, '−', { fontFamily: 'Arial', fontSize: 28, color: '#fff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.valorDados = Phaser.Math.Clamp(this.valorDados - 1, MIN_DADOS, MAX_DADOS); this.txtValorDados.setText(String(this.valorDados)); });
        this.add.text(CX + 80, 280, '+', { fontFamily: 'Arial', fontSize: 28, color: '#fff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.valorDados = Phaser.Math.Clamp(this.valorDados + 1, MIN_DADOS, MAX_DADOS); this.txtValorDados.setText(String(this.valorDados)); });

        this.add.text(CX - 220, 350, 'Temporizador por turno (min.):', { fontFamily: 'Arial', fontSize: 20, color: '#fff' }).setOrigin(0, 0.5);
        this.txtValorTemporizador = this.add.text(CX, 350, String(this.valorTemporizador), { fontFamily: 'Arial', fontSize: 20, color: '#ffff88' }).setOrigin(0.5);
        this.add.text(CX - 80, 350, '−', { fontFamily: 'Arial', fontSize: 28, color: '#fff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.valorTemporizador = Phaser.Math.Clamp(this.valorTemporizador - 1, MIN_TEMPO, MAX_TEMPO); this.txtValorTemporizador.setText(String(this.valorTemporizador)); });
        this.add.text(CX + 80, 350, '+', { fontFamily: 'Arial', fontSize: 28, color: '#fff' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => { this.valorTemporizador = Phaser.Math.Clamp(this.valorTemporizador + 1, MIN_TEMPO, MAX_TEMPO); this.txtValorTemporizador.setText(String(this.valorTemporizador)); });

        const btnAplicar = this.add.text(CX, 450, 'Aplicar cambios', { fontFamily: 'Arial Black', fontSize: 22, color: '#fff', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        btnAplicar.on('pointerdown', () => {
            this.registry.set('diceOverlaySeconds', this.valorDados);
            this.registry.set('turnTimerMinutes', this.valorTemporizador);
        });
        btnAplicar.on('pointerover', () => btnAplicar.setStyle({ color: '#ffff88' }));
        btnAplicar.on('pointerout', () => btnAplicar.setStyle({ color: '#fff' }));

        const btnVolver = this.add
            .text(CX, 550, 'VOLVER', {
                fontFamily: 'Arial Black',
                fontSize: 26,
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true })
            .on('pointerdown', () => this.scene.start('MainMenu'))
            .on('pointerover', function (this: GameObjects.Text) {
                this.setStyle({ color: '#ffff88' });
            })
            .on('pointerout', function (this: GameObjects.Text) {
                this.setStyle({ color: '#ffffff' });
            });
    }
}
