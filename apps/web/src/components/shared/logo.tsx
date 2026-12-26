import { cn } from '@naazhi/ui';

/**
 * The Naazhi mark: a naazhigai vattil, the floating copper bowl of the old Tamil water clock,
 * seen from above as a sky. Outer ring, a crescent of time, and a single drop at the centre.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden className={cn('text-gold', className)}>
      <circle cx="24" cy="24" r="21.5" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
      <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M13.5 28.5a11 11 0 0 0 21 0"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 17.5c2.2 2.7 3.3 4.6 3.3 6a3.3 3.3 0 1 1-6.6 0c0-1.4 1.1-3.3 3.3-6Z"
        fill="currentColor"
      />
      {[0, 90, 180, 270].map((deg) => (
        <circle
          key={deg}
          cx="24"
          cy="2.5"
          r="1.3"
          fill="currentColor"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
    </svg>
  );
}

export function Logo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className="size-7" />
      <span className="font-display text-[1.6rem] leading-none text-ink lang-ta:text-[1.3rem]">
        {name}
      </span>
    </span>
  );
}
