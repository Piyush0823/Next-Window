import React from "react";
import { Link } from "react-router-dom";

const highlights = [
  {
    icon: "🏡",
    title: "Verified neighbors",
    text: "Meet trusted people nearby and share what matters most in your block.",
  },
  {
    icon: "🛍️",
    title: "Local marketplace",
    text: "Discover deals, offers, and community swaps without leaving your neighborhood.",
  },
  {
    icon: "🎉",
    title: "Live events",
    text: "Find gatherings, cleanups, and celebrations that bring people together.",
  },
];

export default function HomePage() {
  return (
    <div className="page-shell">
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Neighborhood life, elevated</span>
          <h1>Welcome to Next Window</h1>
          <p>
            Connect with verified neighbors, buy and sell locally, organize events, and stay
            informed about what matters in your neighborhood.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn">
              Get started
            </Link>
            <Link to="/feed" className="btn btn-secondary">
              Browse feed
            </Link>
          </div>
          <div className="stats-row">
            <div className="stat-pill">
              <strong>4.9/5</strong>
              <span>Neighbor rating</span>
            </div>
            <div className="stat-pill">
              <strong>24/7</strong>
              <span>Local updates</span>
            </div>
            <div className="stat-pill">
              <strong>100%</strong>
              <span>Community focused</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-ring" />
            <div className="visual-badge">Live now</div>
            <div className="visual-list">
              <div className="visual-item">
                <strong>Block cleanup</strong>
                <span>Today · 6:00 PM</span>
              </div>
              <div className="visual-item">
                <strong>Fresh produce swap</strong>
                <span>Tomorrow · 11:00 AM</span>
              </div>
              <div className="visual-item">
                <strong>Community alert</strong>
                <span>Updated 2 min ago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        {highlights.map((item) => (
          <article className="card" key={item.title}>
            <div className="card-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
