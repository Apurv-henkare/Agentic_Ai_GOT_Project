import type { CSSProperties } from "react";

// Falling snow and rising embers behind every page. Decoration only:
// fixed positions (no randomness, so server and browser render the same)
// and CSS animations of transform and opacity, which are cheap to draw.
// People who ask for reduced motion do not see it (globals.css).

// left %, size px, seconds to fall, delay in seconds, sideways drift px
const SNOW = [
  [3, 3, 17, 0, 40], [9, 2, 23, -8, -30], [15, 4, 14, -3, 55], [22, 2, 20, -14, 25],
  [28, 3, 18, -6, -45], [35, 2, 25, -19, 35], [41, 4, 15, -10, -25], [48, 2, 21, -2, 50],
  [54, 3, 17, -12, -40], [61, 2, 24, -5, 30], [67, 4, 14, -9, -55], [73, 2, 22, -17, 45],
  [79, 3, 19, -1, -30], [85, 2, 20, -11, 40], [91, 4, 16, -7, -35], [97, 2, 23, -15, -50],
];
const EMBERS = [
  [6, 3, 11, 0, 30], [18, 2, 14, -6, -25], [33, 3, 12, -9, 35], [52, 2, 15, -3, -30],
  [66, 3, 11, -7, 25], [82, 2, 13, -11, -35], [94, 3, 12, -4, -20],
];

function particles(rows: number[][], className: string) {
  return rows.map(([left, size, seconds, delay, drift]) => (
    <span
      key={left}
      className={className}
      style={
        {
          left: `${left}%`,
          width: size,
          height: size,
          animationDuration: `${seconds}s`,
          animationDelay: `${delay}s`,
          "--drift": `${drift}px`,
        } as CSSProperties
      }
    />
  ));
}

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      {particles(SNOW, "snowflake")}
      {particles(EMBERS, "ember")}
    </div>
  );
}
