type OrganicLilySvgProps = {
  className?: string;
  variant?: "bloom" | "bud" | "accent";
  idPrefix?: string;
};

export function OrganicLilyBloomSvg({
  className = "",
  variant = "bloom",
  idPrefix = "ol"
}: OrganicLilySvgProps) {
  const isBud = variant === "bud";
  const isAccent = variant === "accent";

  const petalA = `${idPrefix}-lily-petal-a`;
  const petalB = `${idPrefix}-lily-petal-b`;
  const petalC = `${idPrefix}-lily-petal-c`;

  return (
    <svg
      viewBox="0 0 120 160"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M60 118 C48 104 34 92 28 74 C22 56 30 38 46 30 C58 24 72 28 78 40"
        stroke="#6b2f2f"
        strokeWidth={isAccent ? 2.4 : 3.2}
        strokeLinecap="round"
      />
      <path
        d="M60 118 C72 100 84 84 88 64 C92 46 82 30 66 24"
        stroke="#3f8f52"
        strokeWidth={isAccent ? 2 : 2.8}
        strokeLinecap="round"
        opacity="0.85"
      />
      <ellipse cx="42" cy="88" rx="14" ry="7" fill="var(--ol-stem-secondary)" opacity="0.55" transform="rotate(-24 42 88)" />
      <ellipse cx="78" cy="72" rx="12" ry="6" fill="var(--ol-stem-secondary)" opacity="0.45" transform="rotate(18 78 72)" />

      {!isBud ? (
        <>
          <path
            d="M60 34 C44 34 30 48 28 64 C26 78 34 92 48 98 C58 102 70 98 76 88 C82 76 78 58 68 46 C64 40 62 36 60 34Z"
            fill={`url(#${petalA})`}
          />
          <path
            d="M60 30 C72 28 86 36 92 50 C98 64 94 82 82 92 C74 98 62 98 54 90 C46 80 48 58 56 42 C58 38 59 34 60 30Z"
            fill={`url(#${petalB})`}
            opacity="0.92"
          />
          <path
            d="M60 38 C50 42 42 54 40 68 C38 80 44 92 56 96 C64 98 72 94 76 84 C80 72 74 54 66 44 C64 41 62 39 60 38Z"
            fill={`url(#${petalC})`}
            opacity="0.88"
          />
          <path
            d="M58 52 C54 58 52 66 54 74 C56 80 60 84 64 82 C68 80 70 72 68 64 C66 58 62 54 58 52Z"
            fill="var(--ol-center-gold)"
            opacity="0.75"
          />
          <circle cx="60" cy="66" r="4.5" fill="var(--ol-center-gold)" opacity="0.8" />
          <path d="M58 66 L56 78 M62 66 L64 78 M60 70 L60 82" stroke="var(--ol-center-gold)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d="M60 48 C50 48 42 58 40 70 C38 80 44 90 54 94 C62 96 70 90 74 80 C78 68 72 54 64 50 C62 49 61 48 60 48Z"
            fill={`url(#${petalA})`}
          />
          <path d="M58 66 C56 72 58 78 62 78 C66 78 68 72 66 66Z" fill="var(--ol-center-gold)" opacity="0.7" />
        </>
      )}

      <defs>
        <linearGradient id={petalA}>
  <stop stopColor="var(--ol-petal-light)" />
  <stop offset="1" stopColor="var(--ol-petal-primary)" />
</linearGradient>
        <linearGradient id={petalB}>
  <stop stopColor="var(--ol-petal-light)" />
  <stop offset="1" stopColor="var(--ol-petal-primary)" />
</linearGradient>
        <linearGradient id={petalC}>
  <stop stopColor="var(--ol-petal-light)" />
  <stop offset="1" stopColor="var(--ol-petal-primary)" />
</linearGradient>
      </defs>
    </svg>
  );
}

export function OrganicLilyStemSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" className={className} fill="none" aria-hidden>
      <path
        d="M12 108 C34 92 48 72 58 52 C66 36 72 24 78 14"
        stroke="var(--ol-stem-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M188 108 C166 90 150 68 140 46 C132 30 126 18 120 8"
        stroke="var(--ol-stem-secondary)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M24 96 C52 88 74 70 88 48"
        fill="var(--ol-stem-primary)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <ellipse cx="36" cy="82" rx="16" ry="8" fill="var(--ol-stem-primary, #4ade80)" opacity="0.5" transform="rotate(-18 36 82)" />
      <ellipse cx="156" cy="74" rx="14" ry="7" fill="var(--ol-stem-primary, #86efac)" opacity="0.42" transform="rotate(22 156 74)" />
    </svg>
  );
}

export function OrganicLilyPetalMarkSvg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} fill="none" aria-hidden>
      <path
        d="M12 2 C8 8 6 16 8 24 C9 28 12 30 14 28 C16 24 16 14 14 8 C13 5 12 3 12 2Z"
        fill="url(#ol-petal-mark)"
        opacity="0.85"
      />
      <defs>
        <linearGradient id="ol-petal-mark">
  <stop stopColor="var(--ol-petal-light)" />
  <stop offset="1" stopColor="var(--ol-petal-primary)" />
</linearGradient>
      </defs>
    </svg>
  );
}
