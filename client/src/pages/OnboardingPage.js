import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [neighborhoods, setNeighborhoods] = useState([]);
  const [neighborhoodId, setNeighborhoodId] = useState("");
  const [unitNumber, setUnitNumber] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.neighborhood) {
      navigate("/feed");
      return;
    }
    api.get("/auth/neighborhoods").then(({ data }) => {
      setNeighborhoods(data.neighborhoods);
      if (data.neighborhoods.length > 0) setNeighborhoodId(data.neighborhoods[0]._id);
    });
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/address/claim", { neighborhoodId, unitNumber });
      refreshUser(data.user);
      navigate("/feed");
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't join that neighborhood. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: "420px" }}>
      <h1>Join your neighborhood</h1>
      <p className="muted">
        Pick your neighborhood and unit/flat number. This is a simplified demo version of
        address verification — in production this step also supports document upload and
        neighbor vouching before you're marked as a fully verified resident.
      </p>

      {error && <div className="error-box">{error}</div>}

      {neighborhoods.length === 0 ? (
        <p className="muted">No neighborhoods exist yet. Run the seed script on the server first.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "12px" }}>
            <label className="label">Neighborhood</label>
            <select
              className="input"
              value={neighborhoodId}
              onChange={(e) => setNeighborhoodId(e.target.value)}
            >
              {neighborhoods.map((n) => (
                <option key={n._id} value={n._id}>
                  {n.name} — {n.city}, {n.state}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label className="label">Unit / flat number</label>
            <input
              className="input"
              type="text"
              required
              placeholder="e.g. B-204"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
            />
          </div>

          <button className="btn" type="submit" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Joining..." : "Join neighborhood"}
          </button>
        </form>
      )}
    </div>
  );
}
