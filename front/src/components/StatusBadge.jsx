const COLORS = {
  ACTIVE: "badge-green",
  AVAILABLE: "badge-green",
  COMPLETED: "badge-gray",
  BLOCKED: "badge-red",
  OUT_OF_SERVICE: "badge-red",
};

export default function StatusBadge({ status }) {
  const className = COLORS[status] || "badge-gray";
  return <span className={`badge ${className}`}>{status}</span>;
}