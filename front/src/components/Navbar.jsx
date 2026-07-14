import { NavLink } from "react-router-dom";

const LINKS = [
  { to: "/", label: "Ingreso" },
  { to: "/sessions", label: "Sesiones" },
  { to: "/spots", label: "Espacios" },
  { to: "/vehicles", label: "Vehiculos" },
  { to: "/subscriptions", label: "Abonos" },
  { to: "/rates", label: "Tarifas" },
  { to: "/report", label: "Reporte" },
];

export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src="/logo_cochera.svg" alt="Logo Cochera" className="brand-logo" /> 
        <span>Cochera</span> 
      </div>
      <ul className="sidebar-links">
        {LINKS.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              className={({ isActive }) => (isActive ? "active" : "")}
              end={link.to === "/"}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}