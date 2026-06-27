import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();

  return (
    <div className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark">🪟</span>
        <span>Next Window</span>
      </Link>
      <nav>
        <NavLink to="/feed" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Feed
        </NavLink>
        <NavLink to="/marketplace" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Marketplace
        </NavLink>
        <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Events
        </NavLink>
        <NavLink to="/alerts" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Alerts
        </NavLink>
        {user ? (
          <button onClick={logout}>Log out</button>
        ) : (
          <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Log in
          </NavLink>
        )}
      </nav>
    </div>
  );
}
