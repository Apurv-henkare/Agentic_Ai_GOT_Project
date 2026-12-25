// An original night scene drawn for this project: mountains, a ruined
// hall, two torches and something winged far away.

function Torch({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 128)`}>
      <circle r="34" cy="-4" fill="url(#torch-glow)" className="torch-glow" />
      <path d="M-2 8h4l-1 24h-2z" fill="#3a3125" />
      <path
        d="M0-14c5 6 7 10 5 15-1 4-3 6-5 6s-4-2-5-6c-2-5 0-9 5-15z"
        fill="var(--gold-bright)"
        className="torch-flame"
      />
    </g>
  );
}

export function Scene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 200"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a20" />
          <stop offset="1" stopColor="#2b1b14" />
        </linearGradient>
        <radialGradient id="torch-glow">
          <stop offset="0" stopColor="#d4a85c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#d4a85c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="200" fill="url(#scene-sky)" />
      <circle cx="610" cy="52" r="20" fill="#b8a988" opacity="0.5" />
      <path
        d="M0 130l70-52 48 34 74-70 66 58 50-32 72 54 78-66 60 48 62-40 70 58 58-36 92 50v64H0z"
        fill="#1f2429"
      />
      <path
        d="M192 42l-22 21 12 3 10-7 11 9 10-5zM458 56l-20 17 13 2 8-6 9 8 8-6z"
        fill="#8a8f90"
        opacity="0.45"
      />
      <g className="wings">
        <path
          d="M0 0c-7-9-17-12-28-9 7 1 10 4 12 8 5-2 9 0 12 4l4 9 4-9c3-4 7-6 12-4 2-4 5-7 12-8C17-12 7-9 0 0z"
          fill="#0b0a08"
        />
      </g>
      <path
        d="M0 176l120-14 90 8 60-6V96l8-8v10h10V84l10-10 10 10v14h12v-12l8 8v26l24-20 48-22 48 22 24 20V90l10 10v-14h10v12h12V82l9 14v68l70 6 90-10 107 12L800 188V200H0z"
        fill="#0f0d0b"
      />
      <path d="M384 164v-30a16 16 0 0 1 32 0v30z" fill="#d4a85c" opacity="0.22" />
      <Torch x={362} />
      <Torch x={438} />
    </svg>
  );
}
