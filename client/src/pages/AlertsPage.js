import React, { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = { title: "", body: "", category: "other", severity: "info" };

export default function AlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const canPostAlerts = (user?.verificationTier || 0) >= 2;

  useEffect(() => {
    api
      .get("/alerts")
      .then(({ data }) => setAlerts(data.alerts))
      .catch((err) => setError(err?.response?.data?.error || "Couldn't load alerts."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post("/alerts", form);
      setAlerts([data.alert, ...alerts]);
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't post the alert.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <h1>Alerts</h1>

      {error && <div className="error-box">{error}</div>}

      {canPostAlerts ? (
        <>
          <button className="btn" onClick={() => setShowForm((s) => !s)} style={{ marginBottom: "16px" }}>
            {showForm ? "Cancel" : "+ Post an alert"}
          </button>

          {showForm && (
            <form onSubmit={handleSubmit} className="card">
              <label className="label">Title</label>
              <input
                className="input"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <label className="label" style={{ marginTop: "8px", display: "block" }}>
                Details
              </label>
              <textarea
                className="input"
                required
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
              />
              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <div style={{ flex: 1 }}>
                  <label className="label">Category</label>
                  <select
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="crime">Crime</option>
                    <option value="weather">Weather</option>
                    <option value="utility_outage">Utility outage</option>
                    <option value="emergency">Emergency</option>
                    <option value="lost_pet">Lost pet</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label className="label">Severity</label>
                  <select
                    className="input"
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <button className="btn" type="submit" disabled={submitting} style={{ marginTop: "12px" }}>
                {submitting ? "Posting..." : "Post alert"}
              </button>
            </form>
          )}
        </>
      ) : (
        <p className="muted">
          Only verified residents (tier 2+) and admins can post safety alerts. Ask a verified
          neighbor to vouch for you to unlock this.
        </p>
      )}

      {loading ? (
        <p className="muted">Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <p className="muted">No active alerts right now.</p>
      ) : (
        alerts.map((alert) => (
          <div key={alert._id} className={`card severity-${alert.severity}`}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{alert.title}</h3>
              <span className="badge">{alert.severity.toUpperCase()}</span>
            </div>
            <p className="muted">
              {alert.category.replace("_", " ")} · {new Date(alert.createdAt).toLocaleString()}
            </p>
            <p>{alert.body}</p>
            <p className="muted">Posted by {alert.author?.fullName}</p>
          </div>
        ))
      )}
    </div>
  );
}
