import "./Hero.css";

export const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1 className="hero-title animate-on-load slide-up">
          ¡Explora nuestra
          <br />
          colección!
        </h1>
        <p className="hero-subtitle animate-on-load slide-up delay-200">
          Descubre los mejores productos en Wompi Shop y llévatelos al mejor
          precio!
        </p>
      </div>
      <div className="hero-svg-container">
        <svg
          className="hero-svg"
          preserveAspectRatio="none"
          viewBox="0 0 1200 120"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1200 120L0 120 1200 0z"></path>
        </svg>
      </div>
    </section>
  );
};
