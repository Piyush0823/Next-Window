import React, { useEffect, useState } from "react";
import api from "../api/client";

const EMPTY_FORM = { title: "", description: "", location: "", startsAt: "" };

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/events")
      .then(({ data }) => setEvents(data.events))
      .catch((err) => setError(err?.response?.data?.error || "Couldn't load events."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post("/events", form);
      setEvents([...events, data.event].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)));
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't create the event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRsvp(eventId, status) {
    await api.post(`/events/${eventId}/rsvp`, { status });
    alert(`RSVP'd as "${status}"`);
  }

  return (
    <div className="container">
      <h1>Events</h1>

      {error && <div className="error-box">{error}</div>}

      <button className="btn" onClick={() => setShowForm((s) => !s)} style={{ marginBottom: "16px" }}>
        {showForm ? "Cancel" : "+ Create event"}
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
            Description
          </label>
          <textarea
            className="input"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <label className="label" style={{ marginTop: "8px", display: "block" }}>
            Location
          </label>
          <input
            className="input"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
          <label className="label" style={{ marginTop: "8px", display: "block" }}>
            Starts at
          </label>
          <input
            className="input"
            type="datetime-local"
            required
            value={form.startsAt}
            onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
          />
          <button className="btn" type="submit" disabled={submitting} style={{ marginTop: "12px" }}>
            {submitting ? "Creating..." : "Create event"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading events...</p>
      ) : events.length === 0 ? (
        <p className="muted">No upcoming events yet.</p>
      ) : (
        events.map((event) => (
          <div key={event._id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0 }}>{event.title}</h3>
              {event.isOfficial && <span className="badge badge-admin">Official</span>}
            </div>
            <p className="muted">
              {new Date(event.startsAt).toLocaleString()} {event.location && `· ${event.location}`}
            </p>
            <p>{event.description}</p>
            <p className="muted">Organized by {event.organizer?.fullName}</p>
            <div style={{ display: "flex", gap: "8px" }}>
              <button className="btn btn-secondary" onClick={() => handleRsvp(event._id, "going")}>
                Going
              </button>
              <button className="btn btn-secondary" onClick={() => handleRsvp(event._id, "interested")}>
                Interested
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
