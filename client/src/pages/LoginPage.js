import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(fullName, email, password);
      }
      navigate("/onboarding");
    } catch (err) {
      setError(err?.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: "400px" }}>
      <h1>{mode === "login" ? "Log in" : "Create your account"}</h1>

      <div className="tabs">
        <div className={`tab ${mode === "login" ? "active" : ""}`} onClick={() => setMode("login")}>
          Log in
        </div>
        <div className={`tab ${mode === "signup" ? "active" : ""}`} onClick={() => setMode("signup")}>
          Sign up
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit}>
        {mode === "signup" && (
          <div style={{ marginBottom: "12px" }}>
            <label className="label">Full name</label>
            <input
              className="input"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
        )}

        <div style={{ marginBottom: "12px" }}>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="btn" type="submit" disabled={submitting} style={{ width: "100%" }}>
          {submitting ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: "16px" }}>
        Demo accounts (password: <code>password123</code>):
        <br />
        admin@example.com, priya@example.com, arjun@example.com
      </p>
    </div>
  );
}
