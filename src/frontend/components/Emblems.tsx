// Original line-drawn emblems for the court. Drawn for this project;
// no house sigils or show artwork.

type Props = { className?: string; title?: string };

function Svg({ className, title, children }: Props & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

// The Tribunal: a balance hanging from a sword-like beam.
export function ScalesEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M24 6v34M17 42h14M24 6l-2 3h4z" />
      <path d="M9 13h30" />
      <path d="M12 13l-5 11h10zM36 13l-5 11h10z" />
      <path d="M7 24a5 3 0 0 0 10 0M31 24a5 3 0 0 0 10 0" />
    </Svg>
  );
}

// Defence: an upright sword.
export function SwordEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M24 4l3 5v22h-6V9z" />
      <path d="M15 31h18M24 34v7M21 44h6" />
      <circle cx="24" cy="42" r="0.5" />
    </Svg>
  );
}

// Prosecution: a broken crown.
export function CrownEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M8 34l-2-18 9 8 5-12 4 7" />
      <path d="M27 17l1-5 5 12 9-8-2 18z" />
      <path d="M8 34h32M9 39h30" />
    </Svg>
  );
}

// A judge's wax seal, stamped with a letter.
export function Seal({ letter, tone }: { letter: string; tone: "blood" | "steel" | "ash" }) {
  const fill = tone === "blood" ? "var(--blood)" : tone === "steel" ? "#3d4d57" : "var(--iron-3)";
  const ring = tone === "blood" ? "var(--blood-bright)" : tone === "steel" ? "var(--steel)" : "var(--rule)";
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 shrink-0" aria-hidden>
      <path
        d="M24 3c3 0 4 2 7 2.5s5-.5 7 1.5.5 4.5 2 7 3.5 3.5 3.5 6.5-2 4-2.5 7 1 5-1 7-4.5 1-7 2.5-3.5 3.5-6.5 3.5-4-2-7-2.5-5 .5-7-1.5-.5-4.5-2-7S3.5 27 3.5 24s2-4 2.5-7-1-5 1-7 4.5-1 7-2.5S21 3 24 3z"
        fill={fill}
        stroke={ring}
        strokeWidth={1}
      />
      <circle cx="24" cy="24" r="13" fill="none" stroke={ring} strokeWidth={0.75} opacity={0.7} />
      <text
        x="24"
        y="29.5"
        textAnchor="middle"
        fontFamily="var(--font-cinzel), serif"
        fontSize="16"
        fill="var(--parchment)"
      >
        {letter}
      </text>
    </svg>
  );
}
