// hook para listar, buscar, refrescar y borrar propietarios
import { useEffect, useState, useCallback } from "react";
import {
  getPropietarios,
  deletePropietario as apiDelete,
} from "../api/propietarios";

export default function usePropietarios() {
  const [propietarios, setPropietarios] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPropietarios();
      setPropietarios(Array.isArray(data) ? data : []);
      setFiltered(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // búsqueda simple en cliente
  useEffect(() => {
    const q = (query || "").trim().toLowerCase();
    if (!q) {
      setFiltered(propietarios);
      return;
    }
    setFiltered(
      propietarios.filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(q) ||
          (p.telefono || "").toLowerCase().includes(q) ||
          (p.email || "").toLowerCase().includes(q)
      )
    );
  }, [query, propietarios]);

  // eliminación
  const deletePropietario = useCallback(
    async (id) => {
      const ok = window.confirm("¿Eliminar este propietario?");
      if (!ok) return false;

      setError(null);
      const previous = propietarios;
      setPropietarios((prev) => prev.filter((p) => p.id !== id));
      setFiltered((prev) => prev.filter((p) => p.id !== id));

      try {
        await apiDelete(id);
        return true;
      } catch (err) {
        setPropietarios(previous);
        setFiltered(previous);
        setError(err.message || String(err));
        alert("Error al eliminar: " + (err.message || err));
        return false;
      }
    },
    [propietarios]
  );

  const refresh = useCallback(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    propietarios: filtered,
    raw: propietarios,
    loading,
    error,
    query,
    setQuery,
    refresh,
    deletePropietario,
  };
}
