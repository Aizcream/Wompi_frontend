import "./Navbar.css";
import wompiLogo from "../../assets/icons/Wompi_LogoPrincipal.svg";
import { Link } from "react-router-dom";

export const Navbar = () => {
  return (
    <nav className="home-nav">
      <div className="home-nav-content">
        <div className="home-nav-left">
          <button className="nav-link">Personal</button>
          <button className="nav-link">Negocios</button>
          <button className="nav-link">Precios</button>
          <button className="nav-link">Desarrolladores</button>
        </div>

        <div className="home-nav-center">
          <Link to="/">
            <img alt="Wompi Logo" className="home-logo" src={wompiLogo} />
          </Link>
        </div>

        <div className="home-nav-right">
          <Link to="/rastreo" className="nav-link track-link">
            <span className="dot"></span>
            Rastrear paquete
          </Link>
          <div className="nav-actions">
            <button className="btn-outline">Inicia sesión</button>
            <button className="btn-primary">Crea tu cuenta</button>
          </div>
        </div>
      </div>
    </nav>
  );
};
