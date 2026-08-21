function HeroSection({ posterSrc, posterVisible }) {
  return (
    <section className="hero">
      <div className="hero-panel">
        <div>
          <h2>Say it here. Stay anonymous.</h2>
          <p>
            Share confessions, shoutouts, questions, and stories. Every new post appears live for everyone in
            real-time.
          </p>
          <div className="category">
            <span className="category-stat c">Confession</span>
            <span className="category-stat s">Shoutout</span>
            <span className="category-stat q">Question</span>
            <span className="category-stat e">Exam Mode</span>
            <span className="category-stat g">General</span>
            <span className="category-stat r">College Talk</span>
            <span className="category-stat c">Relatable</span>
          </div>
        </div>

        <div className="poster-container">
          <img
            id="poster"
            src={posterSrc}
            alt="Campus moments"
            style={{
              transform: posterVisible ? "translateX(0)" : "translateX(-100%)",
              opacity: posterVisible ? 1 : 0
            }}
          />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
