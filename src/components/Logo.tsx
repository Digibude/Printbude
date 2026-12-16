export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`display inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight ${className}`}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
        <circle cx="9" cy="9" r="7" fill="#009fe3" opacity=".92" />
        <circle cx="17" cy="9" r="7" fill="#e5007d" opacity=".92" />
        <circle cx="13" cy="16" r="7" fill="#ffe500" opacity=".92" />
      </svg>
      printbude
    </span>
  );
}
