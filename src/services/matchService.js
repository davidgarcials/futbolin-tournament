import { supabase } from "./supabase";

/**
 * Obtiene todos los partidos con información de los equipos
 * @returns {Promise<{data: array, error: object|null}>}
 */
export async function getAllMatches() {
  const { data, error } = await supabase
    .from("partidos")
    .select(
      `
      *,
      equipo_local:equipos!partidos_equipo_local_id_fkey(id, nombre_equipo),
      equipo_visitante:equipos!partidos_equipo_visitante_id_fkey(id, nombre_equipo),
      ganador:equipos!partidos_ganador_id_fkey(id, nombre_equipo)
    `
    )
    .order("ronda")
    .order("posicion_bracket");

  return { data, error };
}

/**
 * Actualiza el resultado de un partido y avanza al ganador
 * @param {number} matchId - ID del partido
 * @param {number} golesLocal - Goles del equipo local
 * @param {number} golesVisitante - Goles del equipo visitante
 * @param {number} equipoLocalId - ID del equipo local
 * @param {number} equipoVisitanteId - ID del equipo visitante
 * @param {string} userEmail - Email del usuario que registra el resultado
 * @returns {Promise<{success: boolean, error: object|null}>}
 */
export async function updateMatchResult(
  matchId,
  golesLocal,
  golesVisitante,
  equipoLocalId,
  equipoVisitanteId,
  userEmail
) {
  try {
    // Determinar ganador
    const ganadorId =
      golesLocal > golesVisitante ? equipoLocalId : equipoVisitanteId;

    // 1. Actualizar partido actual
    const { error: updateError } = await supabase
      .from("partidos")
      .update({
        goles_local: golesLocal,
        goles_visitante: golesVisitante,
        ganador_id: ganadorId,
        actualizado_por_email: userEmail,
        updated_at: new Date().toISOString(),
      })
      .eq("id", matchId);

    if (updateError) throw updateError;

    // 2. Obtener el siguiente partido
    const { data: currentMatch, error: fetchError } = await supabase
      .from("partidos")
      .select("siguiente_partido_id, ronda")
      .eq("id", matchId)
      .single();

    if (fetchError) throw fetchError;

    // 3. Si hay siguiente partido, actualizar con el ganador
    if (currentMatch?.siguiente_partido_id) {
      const { data: nextMatch, error: nextFetchError } = await supabase
        .from("partidos")
        .select("equipo_local_id, equipo_visitante_id")
        .eq("id", currentMatch.siguiente_partido_id)
        .single();

      if (nextFetchError) throw nextFetchError;

      // Determinar en qué posición colocar al ganador
      const updateData =
        nextMatch.equipo_local_id === null
          ? { equipo_local_id: ganadorId }
          : { equipo_visitante_id: ganadorId };

      const { error: nextUpdateError } = await supabase
        .from("partidos")
        .update(updateData)
        .eq("id", currentMatch.siguiente_partido_id);

      if (nextUpdateError) throw nextUpdateError;
    }

    // 4. Verificar si es la final (no tiene siguiente_partido_id)
    const isFinal = !currentMatch?.siguiente_partido_id;

    return { success: true, error: null, isFinal };
  } catch (error) {
    console.error("Error actualizando partido:", error);
    return { success: false, error };
  }
}

/**
 * Resetea un partido (para el panel de admin)
 * @param {number} matchId - ID del partido
 * @returns {Promise<{success: boolean, error: object|null}>}
 */
export async function resetMatch(matchId) {
  try {
    const { error } = await supabase
      .from("partidos")
      .update({
        goles_local: null,
        goles_visitante: null,
        ganador_id: null,
        actualizado_por_email: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", matchId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error("Error reseteando partido:", error);
    return { success: false, error };
  }
}

/**
 * Reinicia todos los partidos del torneo
 * Resetea todos los resultados y limpia los equipos de semifinales y final
 * @returns {Promise<{success: boolean, error: object|null}>}
 */
export async function resetAllMatches() {
  try {
    // 1. Obtener todos los partidos
    const { data: allMatches, error: fetchError } = await supabase
      .from("partidos")
      .select("*")
      .order("ronda");

    if (fetchError) throw fetchError;

    // 2. Resetear todos los partidos
    // Para partidos de ronda 1 (Cuartos), solo resetear resultados
    // Para partidos de ronda > 1 (Semi y Final), también limpiar equipos
    const updates = allMatches.map((match) => {
      if (match.ronda === 1) {
        // Cuartos: solo resetear resultados, mantener equipos
        return supabase
          .from("partidos")
          .update({
            goles_local: null,
            goles_visitante: null,
            ganador_id: null,
            actualizado_por_email: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", match.id);
      } else {
        // Semifinales y Final: resetear todo incluyendo equipos
        return supabase
          .from("partidos")
          .update({
            equipo_local_id: null,
            equipo_visitante_id: null,
            goles_local: null,
            goles_visitante: null,
            ganador_id: null,
            actualizado_por_email: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", match.id);
      }
    });

    // Ejecutar todas las actualizaciones
    const results = await Promise.all(updates);

    // Verificar si hubo errores
    const hasErrors = results.some((result) => result.error);
    if (hasErrors) {
      throw new Error("Error al resetear algunos partidos");
    }

    return { success: true, error: null };
  } catch (error) {
    console.error("Error reseteando todos los partidos:", error);
    return { success: false, error };
  }
}

/**
 * Verifica si un partido puede ser editado por un equipo
 * @param {object} match - Datos del partido
 * @param {number} teamId - ID del equipo
 * @returns {boolean}
 */
export function canEditMatch(match, teamId) {
  if (!match || !teamId) return false;

  const isParticipant =
    match.equipo_local_id === teamId || match.equipo_visitante_id === teamId;
  const hasNoResult =
    match.goles_local === null && match.goles_visitante === null;

  return isParticipant && hasNoResult;
}

/**
 * Suscribirse a cambios en tiempo real de los partidos
 * @param {function} callback - Función a ejecutar cuando hay cambios
 * @returns {object} Canal de suscripción
 */
export function subscribeToMatches(callback) {
  const channel = supabase
    .channel("partidos-changes")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "partidos",
      },
      callback
    )
    .subscribe();

  return channel;
}
