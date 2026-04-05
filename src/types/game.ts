export interface Saldo {
    cantidad: number;
    moneda: string;
}

export interface Propiedad {
    id: string;
    nombre: string;
    precio: number;
    dueñoId: string | null;
    casillaIndex: number;
}

export interface Jugador {
    id: string;
    nombre: string;
    saldo: Saldo;
    propiedades: string[];
    casillaActual: number;
    fichaKey?: string;
}

export interface Transaccion {
    id: string;
    tipo: 'transferencia' | 'prestamo' | 'compra' | 'venta';
    origenId: string;
    destinoId: string;
    monto: number;
    fecha: number;
}

export interface Prestamo {
    id: string;
    jugadorId: string;
    monto: number;
    turnosRestantes: number;
    montoPorTurno: number;
}

/** Snapshot serializable de GameState para persistencia (p. ej. Supabase jsonb). */
export interface GameStateSnapshot {
    jugadores: Jugador[];
    jugadorActualIndex: number;
    propiedades: Propiedad[];
    prestamos: Prestamo[];
    turno: number;
}

export type TipoCasilla = 'propiedad' | 'suerte' | 'caja_comunidad' | 'banco' | 'salida' | 'carcel' | 'go_to_jail' | 'free_parking' | 'impuesto' | 'estacion' | 'servicio';

export interface Casilla {
    index: number;
    tipo: TipoCasilla;
    nombre?: string;
    propiedadId?: string;
    x: number;
    y: number;
}

export interface TitleDeedCalle {
    tipo: 'propiedad';
    nombre: string;
    precio: number;
    rent: number;
    rentWithHouses: [number, number, number, number];
    rentWithHotel: number;
    mortgageValue: number;
    houseCost: number;
    hotelCost: number;
}

export interface TitleDeedEstacion {
    tipo: 'estacion';
    nombre: string;
    precio: number;
    rent: number;
    rentIf2: number;
    rentIf3: number;
    rentIf4: number;
    mortgageValue: number;
}

export interface TitleDeedServicio {
    tipo: 'servicio';
    nombre: string;
    precio: number;
    rentMultiplierOne: number;
    rentMultiplierBoth: number;
    mortgageValue: number;
}

export type TitleDeedDatos = TitleDeedCalle | TitleDeedEstacion | TitleDeedServicio;
