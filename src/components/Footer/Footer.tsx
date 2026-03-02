import "./Footer.css";
import WompiLogo from "../../assets/icons/Wompi_LogoPrincipal.svg";

export const Footer = () => {
  return (
    <footer className="footer-section">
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
