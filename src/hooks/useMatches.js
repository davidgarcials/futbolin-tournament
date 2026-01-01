import { useState, useEffect } from "react";
import { getAllMatches, subscribeToMatches } from "../services/matchService";

/**
 * Hook para gestionar el estado de los partidos con tiempo real
 */
export function useMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMatches = async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getAllMatches();

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setMatches(data || []);
    setLoading(false);
  };

  useEffect(() => {
    // Cargar partidos inicialmente
    fetchMatches();

    // Suscribirse a cambios en tiempo real
    const channel = subscribeToMatches(() => {
      // Cuando hay cambios, recargar los partidos
      fetchMatches();
    });

    // Cleanup: desuscribirse al desmontar
    return () => {
      channel.unsubscribe();
    };
  }, []);

  return { matches, loading, error, refetch: fetchMatches };
}
