import type { GameStateSnapshot, Jugador, Propiedad, Prestamo } from '../types/game';

const MONEDA = 'M$';

export class GameState {
    jugadores: Jugador[] = [];
    jugadorActualIndex: number = 0;
    propiedades: Propiedad[] = [];
    prestamos: Prestamo[] = [];
    turno: number = 0;

    constructor() {
        this.inicializarDemo();
    }

    private inicializarDemo() {
        this.jugadores = [
            {
                id: 'j1',
                nombre: 'Jugador 1',
                saldo: { cantidad: 1500, moneda: MONEDA },
                propiedades: [],
                casillaActual: 0
            },
            {
                id: 'j2',
                nombre: 'Jugador 2',
                saldo: { cantidad: 1500, moneda: MONEDA },
                propiedades: [],
                casillaActual: 0
            }
        ];
        const propiedadesIniciales: Array<{ casillaIndex: number; nombre: string; precio: number }> = [
            { casillaIndex: 1, nombre: 'Mediterranean Avenue', precio: 60 },
            { casillaIndex: 3, nombre: 'Baltic Avenue', precio: 60 },
            { casillaIndex: 5, nombre: 'Reading Railroad', precio: 200 },
            { casillaIndex: 6, nombre: 'Oriental Avenue', precio: 100 },
            { casillaIndex: 8, nombre: 'Vermont Avenue', precio: 100 },
            { casillaIndex: 9, nombre: 'Connecticut Avenue', precio: 120 },
            { casillaIndex: 11, nombre: 'St. Charles Place', precio: 140 },
            { casillaIndex: 12, nombre: 'Electric Company', precio: 150 },
            { casillaIndex: 13, nombre: 'States Avenue', precio: 140 },
            { casillaIndex: 14, nombre: 'Virginia Avenue', precio: 160 },
            { casillaIndex: 15, nombre: 'Pennsylvania Railroad', precio: 200 },
            { casillaIndex: 16, nombre: 'St. James Place', precio: 180 },
            { casillaIndex: 18, nombre: 'Tennessee Avenue', precio: 180 },
            { casillaIndex: 19, nombre: 'New York Avenue', precio: 200 },
            { casillaIndex: 21, nombre: 'Kentucky Avenue', precio: 220 },
            { casillaIndex: 23, nombre: 'Indiana Avenue', precio: 220 },
            { casillaIndex: 24, nombre: 'Illinois Avenue', precio: 240 },
            { casillaIndex: 25, nombre: 'B. & O. Railroad', precio: 200 },
            { casillaIndex: 26, nombre: 'Atlantic Avenue', precio: 260 },
            { casillaIndex: 27, nombre: 'Ventnor Avenue', precio: 260 },
            { casillaIndex: 28, nombre: 'Water Works', precio: 150 },
            { casillaIndex: 29, nombre: 'Marvin Gardens', precio: 280 },
            { casillaIndex: 31, nombre: 'Pacific Avenue', precio: 300 },
            { casillaIndex: 32, nombre: 'North Carolina Avenue', precio: 300 },
            { casillaIndex: 34, nombre: 'Pennsylvania Avenue', precio: 320 },
            { casillaIndex: 35, nombre: 'Short Line', precio: 200 },
            { casillaIndex: 37, nombre: 'Park Place', precio: 350 },
            { casillaIndex: 39, nombre: 'Boardwalk', precio: 400 }
        ];
        propiedadesIniciales.forEach((p) => {
            this.propiedades.push({
                id: `prop-${p.casillaIndex}`,
                nombre: p.nombre,
                precio: p.precio,
                dueñoId: null,
                casillaIndex: p.casillaIndex
            });
        });
    }

    getJugadorActual(): Jugador {
        return this.jugadores[this.jugadorActualIndex] ?? this.jugadores[0];
    }

    getJugadores(): Jugador[] {
        return this.jugadores;
    }

    getPropiedades(): Propiedad[] {
        return this.propiedades;
    }

    getPropiedadPorCasilla(casillaIndex: number): Propiedad | undefined {
        return this.propiedades.find((p) => p.casillaIndex === casillaIndex);
    }

    actualizarSaldo(jugadorId: string, delta: number): void {
        const j = this.jugadores.find((x) => x.id === jugadorId);
        if (j) j.saldo.cantidad += delta;
    }

    comprarPropiedad(jugadorId: string, propiedadId: string): boolean {
        const prop = this.propiedades.find((p) => p.id === propiedadId);
        const jug = this.jugadores.find((j) => j.id === jugadorId);
        if (!prop || !jug || prop.dueñoId !== null || jug.saldo.cantidad < prop.precio) return false;
        jug.saldo.cantidad -= prop.precio;
        prop.dueñoId = jugadorId;
        jug.propiedades.push(propiedadId);
        return true;
    }

    avanzarJugador(jugadorId: string, pasos: number): number {
        const j = this.jugadores.find((x) => x.id === jugadorId);
        if (!j) return 0;
        const siguiente = (j.casillaActual + pasos) % 40;
        j.casillaActual = siguiente;
        return siguiente;
    }

    agregarPrestamo(p: Prestamo): void {
        this.prestamos.push(p);
        const j = this.jugadores.find((x) => x.id === p.jugadorId);
        if (j) j.saldo.cantidad += p.monto;
    }

    getPrestamosActivos(jugadorId: string): Prestamo[] {
        return this.prestamos.filter((p) => p.jugadorId === jugadorId && p.turnosRestantes > 0);
    }

    inicializarJugadores(cantidad: number, nombres: string[]): void {
        this.jugadores = [];
        this.prestamos = [];
        this.jugadorActualIndex = 0;
        this.turno = 0;
        this.propiedades.forEach((p) => { p.dueñoId = null; });
        const n = Math.min(Math.max(2, cantidad), 4);
        for (let i = 0; i < n; i++) {
            this.jugadores.push({
                id: `j${i + 1}`,
                nombre: (nombres[i]?.trim() || `Jugador ${i + 1}`),
                saldo: { cantidad: 1500, moneda: MONEDA },
                propiedades: [],
                casillaActual: 0
            });
        }
    }

    toSnapshot(): GameStateSnapshot {
        return {
            jugadores: structuredClone(this.jugadores),
            jugadorActualIndex: this.jugadorActualIndex,
            propiedades: structuredClone(this.propiedades),
            prestamos: structuredClone(this.prestamos),
            turno: this.turno
        };
    }

    static fromSnapshot(s: GameStateSnapshot): GameState {
        const g = Object.create(GameState.prototype) as GameState;
        g.jugadores = structuredClone(s.jugadores);
        g.jugadorActualIndex = s.jugadorActualIndex;
        g.propiedades = structuredClone(s.propiedades);
        g.prestamos = structuredClone(s.prestamos);
        g.turno = s.turno;
        return g;
    }
}

export const REGISTRY_KEY_GAME_STATE = 'gameState';
