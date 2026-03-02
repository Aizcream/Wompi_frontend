import "./Navbar.css";
import wompiLogo from "../../assets/icons/Wompi_LogoPrincipal.svg";

export const Navbar = () => {
  return (
    <nav className="home-nav">
      <div className="home-nav-content">
        <div className="home-nav-left">
          <img alt="Wompi Logo" className="home-logo" src={wompiLogo} />
        </div>
        <div className="home-nav-right">
          <button className="nav-link">¿Qué es Wompi?</button>
          <button className="nav-link">Soluciones</button>
          <div className="nav-actions">
            <button className="btn-primary">Crea tu cuenta</button>
            <button className="btn-outline">Inicia sesión</button>
          </div>
        </div>
      </div>
    </nav>
  );
};
