/** The house mark: a hand roll seen from above, its first piece marked. A cone of nori, one salmon disc. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M8.5 4.5h9.2L24 27.5h-9.4z" fill="currentColor" />
      <circle cx="21" cy="9.4" r="5" fill="var(--salmon, #f2836b)" />
    </svg>
  );
}
