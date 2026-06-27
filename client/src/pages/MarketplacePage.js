import React, { useEffect, useState } from "react";
import api from "../api/client";
import ListingCard from "../components/ListingCard";

const EMPTY_FORM = { title: "", description: "", price: "", category: "Other", condition: "good" };

export default function MarketplacePage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadListings();
  }, []);

  function loadListings(q) {
    setLoading(true);
    api
      .get("/listings", { params: q ? { q } : {} })
      .then(({ data }) => setListings(data.listings))
      .catch((err) => setError(err?.response?.data?.error || "Couldn't load the marketplace."))
      .finally(() => setLoading(false));
  }

  function handleSearch(e) {
    e.preventDefault();
    loadListings(search);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post("/listings", { ...form, price: parseFloat(form.price) });
      setListings([data.listing, ...listings]);
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't create the listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <h1>Marketplace</h1>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSearch} style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        <input
          className="input"
          placeholder="Search listings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" type="submit">
          Search
        </button>
      </form>

      <button className="btn" onClick={() => setShowForm((s) => !s)} style={{ marginBottom: "16px" }}>
        {showForm ? "Cancel" : "+ Sell an item"}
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
          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <div style={{ flex: 1 }}>
              <label className="label">Price (₹)</label>
              <input
                className="input"
                type="number"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Category</label>
              <input
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label className="label">Condition</label>
              <select
                className="input"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
              >
                <option value="new">New</option>
                <option value="like_new">Like new</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="for_parts">For parts</option>
              </select>
            </div>
          </div>
          <button className="btn" type="submit" disabled={submitting} style={{ marginTop: "12px" }}>
            {submitting ? "Listing..." : "List item"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading listings...</p>
      ) : listings.length === 0 ? (
        <p className="muted">No listings yet.</p>
      ) : (
        listings.map((listing) => <ListingCard key={listing._id} listing={listing} />)
      )}
    </div>
  );
}
