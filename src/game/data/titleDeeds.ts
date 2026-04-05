import type { TitleDeedDatos } from '../../types/game';

export const TITLE_DEEDS_BY_CASILLA: Record<number, TitleDeedDatos> = {
    1: {
        tipo: 'propiedad',
        nombre: 'Mediterranean Avenue',
        precio: 60,
        rent: 2,
        rentWithHouses: [10, 30, 90, 160],
        rentWithHotel: 250,
        mortgageValue: 30,
        houseCost: 50,
        hotelCost: 50
    },
    3: {
        tipo: 'propiedad',
        nombre: 'Baltic Avenue',
        precio: 60,
        rent: 4,
        rentWithHouses: [20, 60, 180, 320],
        rentWithHotel: 450,
        mortgageValue: 30,
        houseCost: 50,
        hotelCost: 50
    },
    5: {
        tipo: 'estacion',
        nombre: 'Reading Railroad',
        precio: 200,
        rent: 25,
        rentIf2: 50,
        rentIf3: 100,
        rentIf4: 200,
        mortgageValue: 100
    },
    6: {
        tipo: 'propiedad',
        nombre: 'Oriental Avenue',
        precio: 100,
        rent: 6,
        rentWithHouses: [30, 90, 270, 400],
        rentWithHotel: 550,
        mortgageValue: 50,
        houseCost: 50,
        hotelCost: 50
    },
    8: {
        tipo: 'propiedad',
        nombre: 'Vermont Avenue',
        precio: 100,
        rent: 6,
        rentWithHouses: [30, 90, 270, 400],
        rentWithHotel: 550,
        mortgageValue: 50,
        houseCost: 50,
        hotelCost: 50
    },
    9: {
        tipo: 'propiedad',
        nombre: 'Connecticut Avenue',
        precio: 120,
        rent: 8,
        rentWithHouses: [40, 100, 300, 450],
        rentWithHotel: 600,
        mortgageValue: 60,
        houseCost: 50,
        hotelCost: 50
    },
    11: {
        tipo: 'propiedad',
        nombre: 'St. Charles Place',
        precio: 140,
        rent: 10,
        rentWithHouses: [50, 150, 450, 625],
        rentWithHotel: 750,
        mortgageValue: 70,
        houseCost: 100,
        hotelCost: 100
    },
    12: {
        tipo: 'servicio',
        nombre: 'Electric Company',
        precio: 150,
        rentMultiplierOne: 4,
        rentMultiplierBoth: 10,
        mortgageValue: 75
    },
    13: {
        tipo: 'propiedad',
        nombre: 'States Avenue',
        precio: 140,
        rent: 10,
        rentWithHouses: [50, 150, 450, 625],
        rentWithHotel: 750,
        mortgageValue: 70,
        houseCost: 100,
        hotelCost: 100
    },
    14: {
        tipo: 'propiedad',
        nombre: 'Virginia Avenue',
        precio: 160,
        rent: 12,
        rentWithHouses: [60, 180, 500, 700],
        rentWithHotel: 900,
        mortgageValue: 80,
        houseCost: 100,
        hotelCost: 100
    },
    15: {
        tipo: 'estacion',
        nombre: 'Pennsylvania Railroad',
        precio: 200,
        rent: 25,
        rentIf2: 50,
        rentIf3: 100,
        rentIf4: 200,
        mortgageValue: 100
    },
    16: {
        tipo: 'propiedad',
        nombre: 'St. James Place',
        precio: 180,
        rent: 14,
        rentWithHouses: [70, 200, 550, 750],
        rentWithHotel: 950,
        mortgageValue: 90,
        houseCost: 100,
        hotelCost: 100
    },
    18: {
        tipo: 'propiedad',
        nombre: 'Tennessee Avenue',
        precio: 180,
        rent: 14,
        rentWithHouses: [70, 200, 550, 750],
        rentWithHotel: 950,
        mortgageValue: 90,
        houseCost: 100,
        hotelCost: 100
    },
    19: {
        tipo: 'propiedad',
        nombre: 'New York Avenue',
        precio: 200,
        rent: 16,
        rentWithHouses: [80, 220, 600, 800],
        rentWithHotel: 1000,
        mortgageValue: 100,
        houseCost: 100,
        hotelCost: 100
    },
    21: {
        tipo: 'propiedad',
        nombre: 'Kentucky Avenue',
        precio: 220,
        rent: 18,
        rentWithHouses: [90, 250, 700, 875],
        rentWithHotel: 1050,
        mortgageValue: 110,
        houseCost: 150,
        hotelCost: 150
    },
    23: {
        tipo: 'propiedad',
        nombre: 'Indiana Avenue',
        precio: 220,
        rent: 18,
        rentWithHouses: [90, 250, 700, 875],
        rentWithHotel: 1050,
        mortgageValue: 110,
        houseCost: 150,
        hotelCost: 150
    },
    24: {
        tipo: 'propiedad',
        nombre: 'Illinois Avenue',
        precio: 240,
        rent: 20,
        rentWithHouses: [100, 300, 750, 925],
        rentWithHotel: 1100,
        mortgageValue: 120,
        houseCost: 150,
        hotelCost: 150
    },
    25: {
        tipo: 'estacion',
        nombre: 'B. & O. Railroad',
        precio: 200,
        rent: 25,
        rentIf2: 50,
        rentIf3: 100,
        rentIf4: 200,
        mortgageValue: 100
    },
    26: {
        tipo: 'propiedad',
        nombre: 'Atlantic Avenue',
        precio: 260,
        rent: 22,
        rentWithHouses: [110, 330, 800, 975],
        rentWithHotel: 1150,
        mortgageValue: 130,
        houseCost: 150,
        hotelCost: 150
    },
    27: {
        tipo: 'propiedad',
        nombre: 'Ventnor Avenue',
        precio: 260,
        rent: 22,
        rentWithHouses: [110, 330, 800, 975],
        rentWithHotel: 1150,
        mortgageValue: 130,
        houseCost: 150,
        hotelCost: 150
    },
    28: {
        tipo: 'servicio',
        nombre: 'Water Works',
        precio: 150,
        rentMultiplierOne: 4,
        rentMultiplierBoth: 10,
        mortgageValue: 75
    },
    29: {
        tipo: 'propiedad',
        nombre: 'Marvin Gardens',
        precio: 280,
        rent: 24,
        rentWithHouses: [120, 360, 850, 1025],
        rentWithHotel: 1200,
        mortgageValue: 140,
        houseCost: 150,
        hotelCost: 150
    },
    31: {
        tipo: 'propiedad',
        nombre: 'Pacific Avenue',
        precio: 300,
        rent: 26,
        rentWithHouses: [130, 390, 900, 1100],
        rentWithHotel: 1275,
        mortgageValue: 150,
        houseCost: 200,
        hotelCost: 200
    },
    32: {
        tipo: 'propiedad',
        nombre: 'North Carolina Avenue',
        precio: 300,
        rent: 26,
        rentWithHouses: [130, 390, 900, 1100],
        rentWithHotel: 1275,
        mortgageValue: 150,
        houseCost: 200,
        hotelCost: 200
    },
    34: {
        tipo: 'propiedad',
        nombre: 'Pennsylvania Avenue',
        precio: 320,
        rent: 28,
        rentWithHouses: [150, 450, 1000, 1200],
        rentWithHotel: 1400,
        mortgageValue: 160,
        houseCost: 200,
        hotelCost: 200
    },
    35: {
        tipo: 'estacion',
        nombre: 'Short Line',
        precio: 200,
        rent: 25,
        rentIf2: 50,
        rentIf3: 100,
        rentIf4: 200,
        mortgageValue: 100
    },
    37: {
        tipo: 'propiedad',
        nombre: 'Park Place',
        precio: 350,
        rent: 35,
        rentWithHouses: [175, 500, 1100, 1300],
        rentWithHotel: 1500,
        mortgageValue: 175,
        houseCost: 200,
        hotelCost: 200
    },
    39: {
        tipo: 'propiedad',
        nombre: 'Boardwalk',
        precio: 400,
        rent: 50,
        rentWithHouses: [200, 600, 1400, 1700],
        rentWithHotel: 2000,
        mortgageValue: 200,
        houseCost: 200,
        hotelCost: 200
    }
};

export function getTitleDeed(casillaIndex: number): TitleDeedDatos | undefined {
    return TITLE_DEEDS_BY_CASILLA[casillaIndex];
}
