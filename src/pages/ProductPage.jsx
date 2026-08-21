import { useEffect } from "react";
import { Link } from "react-router-dom";
import InstallAppPrompt from "../components/common/InstallAppPrompt";
import "../styles/product.css";

const featureTiles = [
  { title: "Login", text: "Phone login, OTP sign-up help, and secure password storage." },
  { title: "Posting", text: "Post by category, stay anonymous, get likes, and follow daily post limits." },
  { title: "Alerts", text: "Admins can send dated alerts that reach students in real time." },
  { title: "Content Control", text: "Block or unblock users, delete posts, and run midnight cleanup." }
];

const flowSteps = [
  ["Sign in", "The user signs in or completes OTP sign-up before posting."],
  ["Create post", "Category, target, and message are checked before submit."],
  ["Daily limit check", "The app checks the daily post count to reduce spam."],
  ["Show in live feed", "The post is sent to Firebase and appears right away in the feed."],
  ["Admin review", "Admins can watch posts, remove content, block users, and send guidance."]
];

const techCards = [
  ["tech-html", "fa-brands fa-html5", "Markup", "HTML", "Semantic page structure for content and layout."],
  ["tech-css", "fa-brands fa-css3-alt", "Styling", "CSS", "Custom visual theme, responsive grid, and animations."],
  ["tech-js", "fa-brands fa-js", "Logic", "JavaScript", "Handles interactivity, validation, and real-time updates."],
  ["tech-firebase", "fa-solid fa-fire", "Backend", "Firebase Console", "Database, authentication, and project configuration."],
  ["tech-msg91", "fa-solid fa-message", "OTP", "MSG91", "SMS-based OTP verification for new user sign-up flow."]
];

function ProductPage() {
  useEffect(() => {
    const root = document.documentElement;
    const topbar = document.querySelector(".product-topbar");
    const revealItems = Array.from(document.querySelectorAll(".product-reveal"));

    const syncTopbarHeight = () => {
      if (!topbar) return;
      const height = Math.max(0, Math.ceil(topbar.getBoundingClientRect().height));
      root.style.setProperty("--product-topbar-h", `${height}px`);
    };

    syncTopbarHeight();
    window.addEventListener("resize", syncTopbarHeight);

    let resizeObserver;
    if (window.ResizeObserver && topbar) {
      resizeObserver = new ResizeObserver(syncTopbarHeight);
      resizeObserver.observe(topbar);
    }

    let intersectionObserver;
    if (revealItems.length) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              intersectionObserver.unobserve(entry.target);
            }
          });
        },
        { root: null, threshold: 0.2 }
      );
      revealItems.forEach((item) => intersectionObserver.observe(item));
    }

    return () => {
      window.removeEventListener("resize", syncTopbarHeight);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, []);

  return (
    <div className="product-page page-enter">
      <InstallAppPrompt />
      <header className="product-topbar">
        <div className="product-brand">
          <div className="product-brand-mark">
            <i className="fa-brands fa-meetup" />
          </div>
          <div className="product-brand-text">
            <h1>Mumunity</h1>
            <p>Anonymous campus app</p>
          </div>
        </div>
        <nav className="product-links" aria-label="Primary links">
          <a href="#overview">About</a>
          <a href="#features">Main Features</a>
          <a href="#security">Safety</a>
          <a href="https://mumunity.netlify.app" className="primary">
            Open App
          </a>
          <Link to="/">Back Home</Link>
        </nav>
      </header>

      <main className="product-shell" id="overview">
        <section className="product-section product-reveal">
          <div className="hero-heading">
            <p className="section-index">01 / 09</p>
            <p className="name">
              <i className="fa-solid fa-code" /> Prathamesh G. Bendarge
            </p>
          </div>
          <p className="eyebrow">Quick Intro</p>
          <h2>A simple anonymous app for college students.</h2>
          <p className="lead">
            Mumunity lets students share thoughts without showing their names, talk in real time, and get updates from
            campus admins. It includes a live feed, safer sign-up checks, and an easy dashboard.
          </p>

          <div className="hero-grid">
            <article className="hero-card">
              <h3>What it is</h3>
              <p>
                A campus space for confessions, questions, shout-outs, and alerts, built with privacy in mind and easy
                admin controls.
              </p>
              <div className="stat-row">
                <div className="metric">
                  <strong>Live</strong>
                  <span>Fast updates</span>
                </div>
                <div className="metric">
                  <strong>Secure Login</strong>
                  <span>Extra checks</span>
                </div>
                <div className="metric">
                  <strong>Daily Cap</strong>
                  <span>Spam control</span>
                </div>
              </div>
            </article>

            <article className="hero-card">
              <h3>Open the app</h3>
              <p>Open the student app directly from this page.</p>
              <div className="actions">
                <a className="btn btn-primary" href="https://mumunity.netlify.app">
                  Open Student App
                </a>
              </div>
              <p className="meta-text">Made as a responsive web application.</p>
            </article>
          </div>
        </section>

        <section className="product-section product-reveal" id="problem">
          <span className="section-index">02 / 09</span>
          <p className="eyebrow">The Problem</p>
          <h2>Students need a safe way to speak freely.</h2>
          <div className="deck-grid">
            <article className="tile half">
              <h3>What is missing</h3>
              <p>
                Most campus channels are either too public or split into many small groups. That leaves no trusted place for
                honest but safe sharing.
              </p>
            </article>
            <article className="tile half">
              <h3>What happens now</h3>
              <p>Students hold back questions, important issues stay hidden, and support comes late.</p>
            </article>
            <article className="tile full">
              <h3>How Mumunity helps</h3>
              <ul>
                <li>Anonymous posting with clear admin controls.</li>
                <li>Live feed for quick campus updates.</li>
                <li>Admin panel to review and manage posts.</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="product-section product-reveal" id="architecture">
          <span className="section-index">03 / 09</span>
          <p className="eyebrow">How It Works</p>
          <h2>Two apps working together as one system.</h2>
          <div className="deck-grid">
            <article className="tile one-third">
              <h3>Student side</h3>
              <p>Students get an anonymous feed, account page, OTP sign-up, likes, and admin updates.</p>
            </article>
            <article className="tile one-third">
              <h3>Admin side</h3>
              <p>Admins can manage users, remove posts, send notices, view charts, and set post limits.</p>
            </article>
            <article className="tile one-third">
              <h3>Backend</h3>
              <p>Firebase Realtime Database and Firestore store data and sync updates quickly.</p>
            </article>
            <article className="tile full">
              <h3>Core idea</h3>
              <p>Quick updates, daily post limits, and safety checks for every important admin action.</p>
            </article>
          </div>
          <div className="pill-row">
            {["Live feed", "Profile sync", "Admin controls", "OTP and 2FA", "Daily post limit"].map((pill) => (
              <span className="pill" key={pill}>
                {pill}
              </span>
            ))}
          </div>
        </section>

        <section className="product-section product-reveal" id="features">
          <span className="section-index">04 / 09</span>
          <p className="eyebrow">Main Features</p>
          <h2>Main tools available in this version.</h2>
          <div className="deck-grid">
            {featureTiles.map((feature) => (
              <article key={feature.title} className="tile quarter">
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="product-section product-reveal" id="flow">
          <span className="section-index">05 / 09</span>
          <p className="eyebrow">User Flow</p>
          <h2>Simple path from posting to admin review.</h2>
          <div className="flow-grid">
            {flowSteps.map(([title, text], index) => (
              <article className="flow-step" key={title}>
                <strong>{index + 1}</strong>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="product-section product-reveal" id="security">
          <span className="section-index">06 / 09</span>
          <p className="eyebrow">Safety</p>
          <h2>Safety checks for students and admins.</h2>
          <div className="security-grid">
            <article className="security-item">
              <h3>Admin login safety</h3>
              <p>Admins use password checks and Google Authenticator OTP to open the dashboard.</p>
            </article>
            <article className="security-item">
              <h3>User safety tools</h3>
              <p>Block status sync, custom block messages, and instant UI updates.</p>
            </article>
            <article className="security-item">
              <h3>System safeguards</h3>
              <p>Scheduled midnight cleanup and editable post-limit rules.</p>
            </article>
          </div>
        </section>

        <section className="product-section product-reveal" id="technology">
          <span className="section-index">07 / 09</span>
          <p className="eyebrow">Technology Used</p>
          <h2>Core technologies used in this project.</h2>
          <div className="tech-grid">
            {techCards.map(([klass, icon, tag, title, text]) => (
              <article key={title} className={`tech-card ${klass}`}>
                <div className="tech-head">
                  <div className="tech-logo">
                    <i className={icon} />
                  </div>
                  <span className="tech-tag">{tag}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="product-section product-reveal" id="roadmap">
          <span className="section-index">08 / 09</span>
          <p className="eyebrow">Next Steps</p>
          <h2>Ready now, with clear updates planned next.</h2>
          <div className="roadmap-grid">
            <article className="roadmap-item">
              <h3>Next</h3>
              <p>Thread replies, better filters, and clearer moderation logs.</p>
            </article>
            <article className="roadmap-item">
              <h3>Later</h3>
              <p>AI help for abuse detection, college-based feeds, and targeted alerts.</p>
            </article>
            <article className="roadmap-item">
              <h3>Future</h3>
              <p>Native apps, deeper analytics, and support for many campuses.</p>
            </article>
          </div>
        </section>

        <footer className="site-footer">Mumunity website designed and developed by Prathamesh G. Bendarge</footer>
      </main>
    </div>
  );
}

export default ProductPage;
