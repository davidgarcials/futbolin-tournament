import { supabase } from "./supabase";

/**
 * Busca un equipo por email de cualquiera de los jugadores
 * @param {string} email - Email del jugador
 * @returns {Promise<{data: object|null, error: object|null}>}
 */
export async function findTeamByEmail(email) {
  try {
    const { data, error } = await supabase
      .from("equipos")
      .select("*")
      .or(`jugador1_email.eq.${email},jugador2_email.eq.${email}`)
      .single();

    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

/**
 * Obtiene todos los equipos
 * @returns {Promise<{data: array, error: object|null}>}
 */
export async function getAllTeams() {
  const { data, error } = await supabase
    .from("equipos")
    .select("*")
    .order("nombre_equipo");

  return { data, error };
}

/**
 * Verifica si un email pertenece a un jugador de algún equipo
 * @param {string} email - Email a verificar
 * @returns {Promise<boolean>}
 */
export async function isPlayerEmail(email) {
  const { data } = await findTeamByEmail(email);
  return !!data;
}
