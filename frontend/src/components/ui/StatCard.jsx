export default function StatCard({ label, value, hint, accent = false }) {
  return (
    <article
      className={`stat-card${accent ? " stat-card--accent" : ""}`}
    >
      <p className="stat-label">{label}</p>
      <p className="stat-value tabular-nums">{value}</p>
      {hint && <p className="stat-hint">{hint}</p>}
    </article>
  );
}
