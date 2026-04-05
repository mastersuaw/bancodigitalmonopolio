import type { SupabaseClient } from '@supabase/supabase-js';
import type { GameStateSnapshot } from '../../types/game';
import { GameState } from '../state';

export interface CrearPartidaResultado {
    id: string;
    shareToken: string;
}

function esSnapshotValido(x: unknown): x is GameStateSnapshot {
    if (!x || typeof x !== 'object') return false;
    const o = x as Record<string, unknown>;
    return (
        Array.isArray(o.jugadores) &&
        Array.isArray(o.propiedades) &&
        Array.isArray(o.prestamos) &&
        typeof o.jugadorActualIndex === 'number' &&
        typeof o.turno === 'number'
    );
}

export async function crearPartidaEnSupabase(
    client: SupabaseClient,
    estado: GameState,
    nombre?: string | null
): Promise<{ ok: true; data: CrearPartidaResultado } | { ok: false; mensaje: string }> {
    const snapshot = estado.toSnapshot();
    const { data, error } = await client.rpc('crear_partida', {
        p_estado: snapshot,
        p_nombre: nombre?.trim() || null
    });
    if (error) {
        return { ok: false, mensaje: error.message || 'Error al crear partida' };
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== 'object' || !('id' in row) || !('share_token' in row)) {
        return { ok: false, mensaje: 'Respuesta inesperada del servidor' };
    }
    const r = row as { id: string; share_token: string };
    return { ok: true, data: { id: r.id, shareToken: r.share_token } };
}

export async function guardarPartidaEnSupabase(
    client: SupabaseClient,
    partidaId: string,
    shareToken: string,
    estado: GameState
): Promise<{ ok: true } | { ok: false; mensaje: string }> {
    const snapshot = estado.toSnapshot();
    const { data, error } = await client.rpc('guardar_partida', {
        p_id: partidaId,
        p_token: shareToken,
        p_estado: snapshot
    });
    if (error) {
        return { ok: false, mensaje: error.message || 'Error al guardar' };
    }
    if (data !== true) {
        return { ok: false, mensaje: 'ID o token incorrectos, o partida no encontrada' };
    }
    return { ok: true };
}

export async function cargarPartidaDesdeSupabase(
    client: SupabaseClient,
    partidaId: string,
    shareToken: string
): Promise<{ ok: true; estado: GameState } | { ok: false; mensaje: string }> {
    const { data, error } = await client.rpc('cargar_partida', {
        p_id: partidaId.trim(),
        p_token: shareToken.trim()
    });
    if (error) {
        return { ok: false, mensaje: error.message || 'Error al cargar' };
    }
    if (data == null || typeof data !== 'object') {
        return { ok: false, mensaje: 'Partida no encontrada o token inválido' };
    }
    const raw = data as Record<string, unknown>;
    const estadoJson = raw.estado;
    if (!esSnapshotValido(estadoJson)) {
        return { ok: false, mensaje: 'Formato de partida inválido' };
    }
    return { ok: true, estado: GameState.fromSnapshot(estadoJson) };
}
