import React from "react";

export default function ListingCard({ listing }) {
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h3 style={{ margin: 0 }}>{listing.title}</h3>
        <strong>₹{listing.price}</strong>
      </div>
      <p className="muted">
        {listing.category} · {listing.condition.replace("_", " ")}
      </p>
      <p>{listing.description}</p>
      <p className="muted">Sold by {listing.seller?.fullName}</p>
    </div>
  );
}
