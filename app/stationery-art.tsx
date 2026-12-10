export function Monogram({ initials, className = "" }: { initials: readonly [string, string]; className?: string }) {
  return (
    <span className={"monogram " + className} aria-hidden="true">
      <span data-monogram-glyph={initials[0]} />
      <span className="monogram-amp" data-monogram-glyph="&" />
      <span data-monogram-glyph={initials[1]} />
    </span>
  );
}

export function Ornament() {
  return (
    <svg className="flourish" viewBox="0 0 250 28" fill="none" aria-hidden="true">
      <path d="M2 14h57c21 0 27-10 39-10 6 0 9 3 9 7-16-5-25 12-42 12-5 0-8-2-9-5m192-4h-57c-21 0-27-10-39-10-6 0-9 3-9 7 16-5 25 12 42 12 5 0 8-2 9-5M118 14l7-8 7 8-7 8z" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" />
      <path d="M125 11.5l2.2 2.5-2.2 2.5-2.2-2.5zM105 14l2 2 2-2-2-2zm36 0 2 2 2-2-2-2z" fill="currentColor" />
    </svg>
  );
}
