import React from "react";

const TIER_CONFIG = {
  0: null,
  1: { label: "Claimed", className: "badge-claimed" },
  2: { label: "Verified neighbor", className: "badge-verified" },
  3: { label: "Society admin", className: "badge-admin" },
};

export default function VerificationBadge({ tier }) {
  const config = TIER_CONFIG[tier];
  if (!config) return null;
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}
