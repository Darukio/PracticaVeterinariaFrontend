import { Link, useNavigate } from "react-router-dom";
import usePropietarios from "../hooks/usePropietarios";

export default function PropietariosList() {
  const {
    propietarios,
    loading,
    error,
    query,
    setQuery,
    refresh,
    deletePropietario,
  } = usePropietarios();

  const navigate = useNavigate();

  if (loading) return <div className="card">Cargando propietarios...</div>;
  if (error)
    return (
      <div className="card error">
        Error: {error}{" "}
        <button className="btn" onClick={refresh} style={{ marginLeft: 8 }}>
          Reintentar
        </button>
      </div>
    );

  return (
    <div className="card">
      <div className="card-header">
        <h2>Propietarios</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            placeholder="Buscar por nombre, teléfono o email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd" }}
          />
          <button
            onClick={() => navigate("/propietarios/crear")}
            className="btn"
          >
            + Nuevo
          </button>
          <button
            onClick={refresh}
            className="btn alt"
            style={{ marginLeft: 4 }}
          >
            Actualizar
          </button>
        </div>
      </div>

      {propietarios.length === 0 ? (
        <div style={{ padding: 12 }}>No hay propietarios todavía.</div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {propietarios.map((p) => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.telefono || "-"}</td>
                  <td>{p.email || "-"}</td>
                  <td className="actions">
                    <Link to={`/propietarios/${p.id}/editar`} className="link">
                      Editar
                    </Link>
                    <button
                      onClick={() => deletePropietario(p.id)}
                      className="btn-link"
                      style={{ marginLeft: 8 }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
