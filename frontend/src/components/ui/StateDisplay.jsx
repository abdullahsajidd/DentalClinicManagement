import Button from "./Button.jsx";

function EmptyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="4" width="16" height="16" rx="2.5" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  );
}

export default function StateDisplay({
  variant = "loading",
  title,
  description,
  actionLabel,
  onAction,
}) {
  if (variant === "loading") {
    return (
      <div
        className="state-display state-display--loading"
        role="status"
        aria-live="polite"
      >
        <span className="sr-only">{title || "Loading..."}</span>
        <div className="skeleton skeleton--title" aria-hidden="true" />
        <div className="skeleton skeleton--line" aria-hidden="true" />
        <div
          className="skeleton skeleton--line skeleton--short"
          aria-hidden="true"
        />
      </div>
    );
  }

  const isError = variant === "error";
  const fallbackTitle = isError ? "Something went wrong" : "Nothing here yet";
  const buttonLabel = actionLabel || (isError ? "Try again" : undefined);

  return (
    <div
      className={`state-display ${
        isError ? "state-display--error" : "state-display--empty"
      }`}
      role={isError ? "alert" : "status"}
    >
      <span className="state-icon" aria-hidden="true">
        {isError ? <ErrorIcon /> : <EmptyIcon />}
      </span>
      <h3 className="state-title">{title || fallbackTitle}</h3>
      {description && <p className="state-description">{description}</p>}
      {buttonLabel && onAction && (
        <div className="state-action">
          <Button
            variant={isError ? "secondary" : "primary"}
            onClick={onAction}
          >
            {buttonLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
