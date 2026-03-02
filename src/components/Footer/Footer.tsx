import "./Footer.css";
import WompiLogo from "../../assets/icons/Wompi_LogoPrincipal.svg";

export const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="footer-svg-container">
        <svg
          className="footer-svg"
          preserveAspectRatio="none"
          viewBox="0 0 1200 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1200 120L0 120 1200 0z"></path>
        </svg>
      </div>
      <div className="footer-content">
        <div>
          <img alt="Wompi Logo" className="footer-logo" src={WompiLogo} />
          <p className="footer-description">
            La pasarela de pagos que hace crecer tu negocio.
          </p>
        </div>
      </div>
    </footer>
  );
};
