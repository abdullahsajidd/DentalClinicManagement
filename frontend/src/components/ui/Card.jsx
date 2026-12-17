const PADDING_CLASSES = {
  none: "card-body--none",
  sm: "card-body--sm",
  md: "card-body--md",
  lg: "card-body--lg",
};

export default function Card({
  title,
  subtitle,
  action,
  padding = "md",
  children,
  className = "",
}) {
  const hasHeader = Boolean(title || subtitle || action);
  const paddingClass = PADDING_CLASSES[padding] || PADDING_CLASSES.md;
  const classes = ["card", className].filter(Boolean).join(" ");

  return (
    <section className={classes}>
      {hasHeader && (
        <header className="card-header">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card-action">{action}</div>}
        </header>
      )}
      <div className={`card-body ${paddingClass}`}>{children}</div>
    </section>
  );
}
