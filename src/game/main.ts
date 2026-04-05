import { Boot } from './scenes/Boot';
import { GameOver } from './scenes/GameOver';
import { Game as MainGame } from './scenes/Game';
import { MainMenu } from './scenes/MainMenu';
import { AUTO, Game, Scale } from 'phaser';
import { Preloader } from './scenes/Preloader';
import { BankMonopoly } from './scenes/BankMonopoly';
import { MainScene } from './scenes/MainScene';
import { BankScene } from './scenes/BankScene';
import { SeleccionJugadores } from './scenes/SeleccionJugadores';
import { Configuracion } from './scenes/Configuracion';
import { CloudCargarScene } from './scenes/CloudCargarScene';

//  Find out more information about the Game Config at:
//  https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config: Phaser.Types.Core.GameConfig = {
    type: AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    },
    dom: {
        createContainer: true
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        SeleccionJugadores,
        Configuracion,
        CloudCargarScene,
        BankMonopoly,
        MainScene,
        BankScene,
        MainGame,
        GameOver
    ]
};

const StartGame = (parent: string) => {

    return new Game({ ...config, parent });

}

export default StartGame;
