// hook para obtener/crear/editar/un solo propietario
import { useEffect, useState, useCallback } from "react";
import {
  getPropietario as apiGet,
  createPropietario as apiCreate,
  updatePropietario as apiUpdate,
} from "../api/propietarios";

export default function usePropietario(id) {
  const [propietario, setPropietario] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet(id);
      setPropietario(data);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createPropietario = useCallback(async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const created = await apiCreate(payload);
      setPropietario(created);
      return created;
    } catch (err) {
      setError(err.message || String(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePropietario = useCallback(
    async (payload) => {
      if (!id) throw new Error("No id provided for update");
      setLoading(true);
      setError(null);
      try {
        const updated = await apiUpdate(id, payload);
        setPropietario(updated);
        return updated;
      } catch (err) {
        setError(err.message || String(err));
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  return {
    propietario,
    loading,
    error,
    fetch,
    createPropietario,
    updatePropietario,
  };
}
