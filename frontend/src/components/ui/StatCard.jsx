export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "blue",
}) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <p className="stat-label">{label}</p>
        {icon && (
          <span className={`stat-icon stat-icon--${tone}`} aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <p className="stat-value tabular-nums">{value}</p>
      {hint && <p className="stat-hint">{hint}</p>}
    </article>
  );
}
