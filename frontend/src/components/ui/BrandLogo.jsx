import { useId } from "react";

export default function BrandLogo({ size = 36, className = "" }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      className={`brand-logo${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="BrightSmile Dental Clinic logo"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="2"
          x2="28"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path
        d="M6 12.5C6 8.36 9.36 5 13.5 5h5C22.64 5 26 8.36 26 12.5v1.2c-.7-3.1-3.45-5.4-6.75-5.4h-6.5C9.45 8.3 6.7 10.6 6 13.7v-1.2Z"
        fill="#ffffff"
        fillOpacity="0.18"
      />
      <path
        d="M16 8.1c-1.9-1.2-4.6-1.6-6.7-.2-2.2 1.5-2.5 4.3-1.7 6.7.6 1.8 1 3.7 1.3 5.5.2 1.5.7 3.5 2.2 3.5 1.2 0 1.6-1.5 2-3.1.3-1.5.6-2.7 1.1-3.7.4-.8.9-.8 1.3 0 .5 1 .8 2.2 1.1 3.7.4 1.6.8 3.1 2 3.1 1.5 0 2-2 2.2-3.5.3-1.8.7-3.7 1.3-5.5.8-2.4.5-5.2-1.7-6.7-2.1-1.4-4.8-1-6.7.2Z"
        fill="#ffffff"
      />
      <path
        d="M25.6 4.9l.55 1.55 1.55.55-1.55.55-.55 1.55-.55-1.55-1.55-.55 1.55-.55.55-1.55Z"
        fill="#e0f2fe"
      />
    </svg>
  );
}
