import { useEffect } from "react";

export default function Toast({ message, tone = "success", onDismiss }) {
  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      onDismiss?.();
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [message, tone, onDismiss]);

  if (!message) {
    return null;
  }

  const isError = tone === "error";

  return (
    <div className={`toast toast--${isError ? "error" : "success"}`} role="status">
      <span className="toast-icon" aria-hidden="true">
        {isError ? (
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
        ) : (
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
            <path d="M8 12.5l2.5 2.5L16 9.5" />
          </svg>
        )}
      </span>
      <p className="toast-message">{message}</p>
      <button
        type="button"
        className="icon-button toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
