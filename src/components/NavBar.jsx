import { NavLink } from "react-router-dom";

export default function NavBar() {
  const active = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <div className="brand">Veterinaria</div>
        <div className="links">
          <NavLink className={active} to="/propietarios">
            Propietarios
          </NavLink>
          <NavLink className={active} to="/mascotas">
            Mascotas
          </NavLink>
          <NavLink className={active} to="/citas">
            Citas
          </NavLink>
          <NavLink className={active} to="/tratamientos">
            Tratamientos
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
