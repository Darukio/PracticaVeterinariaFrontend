import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import NavBar from "./components/NavBar";
import PropietariosList from "./components/PropietariosList";
import PropietarioForm from "./components/PropietarioForm";

function App() {
  return (
    <div className="app-container">
      <NavBar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/propietarios" replace />} />

          {/* Propietarios */}
          <Route path="/propietarios" element={<PropietariosList />} />
          <Route path="/propietarios/crear" element={<PropietarioForm />} />
          <Route
            path="/propietarios/:id/editar"
            element={<PropietarioForm />}
          />

          {/* Next features */}
          <Route
            path="/mascotas"
            element={<div style={{ padding: 20 }}>Página no encontrada</div>}
          />
          <Route
            path="/citas"
            element={<div style={{ padding: 20 }}>Página no encontrada</div>}
          />
          <Route
            path="/tratamientos"
            element={<div style={{ padding: 20 }}>Página no encontrada</div>}
          />

          <Route
            path="*"
            element={<div style={{ padding: 20 }}>Página no encontrada</div>}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
