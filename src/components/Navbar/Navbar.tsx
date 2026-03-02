import { useState } from "react";
import "./Navbar.css";
import wompiLogo from "../../assets/icons/Wompi_LogoPrincipal.svg";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="home-nav">
      <div className="home-nav-content">
        <div className="home-nav-left">
          <a
            href="https://docs.wompi.co/docs/colombia/inicio-rapido/"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link desktop-only"
          >
            Desarrolladores
          </a>
        </div>

        <div className="home-nav-center">
          <Link to="/">
            <img alt="Wompi Logo" className="home-logo" src={wompiLogo} />
          </Link>
        </div>

        <div className="home-nav-right">
          <Link to="/rastreo" className="nav-link track-link desktop-only">
            <span className="dot"></span>
            Rastrear paquete
          </Link>

          <button
            className="mobile-menu-btn"
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="mobile-menu">
          <a
            href="https://docs.wompi.co/en/docs/"
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-nav-link"
            onClick={toggleMenu}
          >
            Desarrolladores
          </a>
          <Link
            to="/rastreo"
            className="mobile-nav-link track-link-mobile"
            onClick={toggleMenu}
          >
            <span className="dot"></span>
            Rastrear paquete
          </Link>
        </div>
      )}
    </nav>
  );
};
