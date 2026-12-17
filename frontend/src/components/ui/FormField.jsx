import { Children, cloneElement, isValidElement } from "react";

export default function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  children,
}) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  const control = Children.map(children, (child) => {
    if (!isValidElement(child)) {
      return child;
    }

    const controlProps = {};
    if (error) {
      controlProps["aria-invalid"] = true;
    }
    if (describedBy) {
      controlProps["aria-describedby"] = describedBy;
    }

    return cloneElement(child, controlProps);
  });

  return (
    <div className={`form-field${error ? " form-field--error" : ""}`}>
      <label className="form-label" htmlFor={id}>
        {label}
        {required && (
          <span className="form-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {control}
      {error ? (
        <p id={`${id}-error`} className="form-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="form-hint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
