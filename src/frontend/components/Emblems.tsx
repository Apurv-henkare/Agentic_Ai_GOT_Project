// Original line-drawn emblems for the court. Drawn for this project;
// no house sigils or show artwork.

import type { AgentKey } from "@/shared/types";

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

// Power and responsibility: a broken crown.
export function CrownEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M8 34l-2-18 9 8 5-12 4 7" />
      <path d="M27 17l1-5 5 12 9-8-2 18z" />
      <path d="M8 34h32M9 39h30" />
    </Svg>
  );
}

// Jon Snow: a sword in falling snow.
function SnowSwordEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M24 4l3 5v22h-6V9zM16 31h16M24 34v8M21 44h6" />
      <path d="M10 10v8M6.5 12l7 4M13.5 12l-7 4M38 18v8M34.5 20l7 4M41.5 20l-7 4" />
      <path d="M11 28v.01M37 9v.01M39 36v.01M8 38v.01" strokeWidth={2.5} />
    </Svg>
  );
}

// Tyrion: a cup of wine over an open book.
function BookCupEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M18 5h12c0 8-2 12-6 12s-6-4-6-12zM24 17v6M20 23h8" />
      <path d="M18.5 9h11" />
      <path d="M24 31c-5-4-11-4-18-3v13c7-1 13-1 18 3 5-4 11-4 18-3V28c-7-1-13-1-18 3zM24 31v13" />
      <path d="M11 33c3 0 6 .5 8 2M37 33c-3 0-6 .5-8 2" />
    </Svg>
  );
}

// Daenerys, and the prosecution: a flame.
export function FlameEmblem(p: Props) {
  return (
    <Svg {...p}>
      <path d="M25 4c2 9 13 14 13 25 0 9-6 15-14 15S10 38 10 29c0-6 3-9 6-13 1 4 2 6 4 7 0-8 1-14 5-19z" />
      <path d="M24 27c1 4 6 6 6 11 0 3-3 6-6 6s-6-3-6-6c0-5 5-7 6-11z" />
    </Svg>
  );
}

// Grey Worm: a round shield and a spear.
function SpearShieldEmblem(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="20" cy="28" r="14" />
      <circle cx="20" cy="28" r="4" />
      <path d="M20 14v10M20 32v10M6 28h10M24 28h10" />
      <path d="M40 16v28M40 3l-3.5 9L40 16l3.5-4z" />
    </Svg>
  );
}

// Harm and liberty: many people weighed together.
function PeopleEmblem(p: Props) {
  return (
    <Svg {...p}>
      <circle cx="24" cy="13" r="5" />
      <circle cx="10" cy="18" r="4" />
      <circle cx="38" cy="18" r="4" />
      <path d="M15 34c0-8 3-12 9-12s9 4 9 12M4 34c0-6 2-9 6-9 2 0 3.5.5 4.5 2M44 34c0-6-2-9-6-9-2 0-3.5.5-4.5 2" />
      <path d="M4 38h40M24 38l-5 6h10z" />
    </Svg>
  );
}

const AGENT_EMBLEMS: Record<AgentKey, (p: Props) => React.ReactNode> = {
  jon_snow: SnowSwordEmblem,
  tyrion: BookCupEmblem,
  daenerys: FlameEmblem,
  grey_worm: SpearShieldEmblem,
  judge_a: ScalesEmblem,
  judge_b: PeopleEmblem,
  judge_c: CrownEmblem,
};

export function AgentEmblem({ agent, ...p }: Props & { agent: AgentKey }) {
  const Emblem = AGENT_EMBLEMS[agent];
  return <Emblem {...p} />;
}

// A judge's wax seal, stamped with a letter.
export function Seal({
  letter,
  tone,
  className = "",
}: {
  letter: string;
  tone: "blood" | "steel" | "ash";
  className?: string;
}) {
  const fill = tone === "blood" ? "var(--blood)" : tone === "steel" ? "#3d4d57" : "var(--iron-3)";
  const ring = tone === "blood" ? "var(--blood-bright)" : tone === "steel" ? "var(--steel)" : "var(--rule)";
  return (
    <svg viewBox="0 0 48 48" className={`h-12 w-12 shrink-0 ${className}`} aria-hidden>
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
        fill={tone === "ash" ? "var(--parchment)" : "#f6ead0"}
      >
        {letter}
      </text>
    </svg>
  );
}
