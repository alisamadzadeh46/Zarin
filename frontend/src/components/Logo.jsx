/**
 * Zarrin wordmark. Geometric Z monogram in a circular bezel,
 * paired with the Instrument Serif wordmark.
 */
export default function Logo({ className = 'h-8 w-auto', wordmark = true }) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-full w-auto" aria-label="Zarrin">
        <circle cx="16" cy="16" r="15" className="fill-none stroke-accent" strokeWidth="1.5" />
        <path
          d="M10 11 L22 11 L11 21 L22 21"
          className="stroke-accent"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      {wordmark && (
        <span className="font-display text-2xl leading-none italic text-text">
          Zarrin
        </span>
      )}
    </div>
  )
}
