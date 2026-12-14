/**
 * Vector illustrations & botanical accents matching the Sort Depot Figma spec.
 * All decorative SVGs use aria-hidden="true" and zero raster/blur filters.
 */

export function SortDepotRecycleMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="10" fill="#294735" />
      <path
        d="M18 8.5L21.5 14.5H14.5L18 8.5Z"
        fill="#E5F2DF"
      />
      <path
        d="M11.2 15.8L14.2 17.5L10.8 23.4C10.2 24.4 10.9 25.6 12.1 25.6H16.2V22.5H13.6L16.1 18.2L11.2 15.8Z"
        fill="#9AD392"
      />
      <path
        d="M24.8 15.8L19.9 18.2L22.4 22.5H19.8V25.6H23.9C25.1 25.6 25.8 24.4 25.2 23.4L21.8 17.5L24.8 15.8Z"
        fill="#CBE5C3"
      />
    </svg>
  );
}

export function TwinLeafEmblem({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" fill="none" aria-hidden="true" className={className}>
      <circle cx="26" cy="26" r="25" fill="#E5F2DF" stroke="#CBE5C3" strokeWidth="1.5" />
      <path
        d="M25.5 36C25.5 26 20 19 13 17C13 26 17.5 32.5 25.5 36Z"
        fill="#538D5C"
      />
      <path
        d="M26.5 36C26.5 25 32.5 17 40 15C40 25 35 32.5 26.5 36Z"
        fill="#294735"
      />
      <path
        d="M26 37V23"
        stroke="#F7F5EE"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SunburstAccent({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <path
        d="M7 22L14 10"
        stroke="#EAB308"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M14 25L25 14"
        stroke="#F59E0B"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M18 28L28 24"
        stroke="#EAB308"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SproutAccent({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 20V11"
        stroke="#294735"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 13C7.5 13 5 10 5 6C9.5 6 12 8.5 12 13Z"
        fill="#538D5C"
      />
      <path
        d="M12 11C16.5 11 19 8 19 4C14.5 4 12 6.5 12 11Z"
        fill="#82BC7E"
      />
    </svg>
  );
}

export function SidebarLeavesAccent({ className = 'w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 72" fill="none" aria-hidden="true" className={className}>
      <path
        d="M18 72C18 42 42 22 68 20C64 46 46 66 18 72Z"
        fill="#396047"
        opacity="0.7"
      />
      <path
        d="M54 72C56 48 82 32 108 34C98 54 78 68 54 72Z"
        fill="#4A7A5B"
        opacity="0.55"
      />
      <path
        d="M126 72C126 44 150 22 182 18C176 48 156 66 126 72Z"
        fill="#396047"
        opacity="0.7"
      />
      <path
        d="M92 72C96 52 118 40 142 44C130 60 112 69 92 72Z"
        fill="#538D5C"
        opacity="0.45"
      />
    </svg>
  );
}

/**
 * Dashboard Top Banner Mascot: Happy winking green bin + Sort Depot house
 * designed to sit cleanly above the filter bar.
 */
export function DashboardDepotBannerIllustration({ className = 'h-24 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 104" fill="none" aria-hidden="true" className={className}>
      {/* Sort Depot house */}
      <g transform="translate(124, 10)">
        <rect x="10" y="34" width="118" height="60" rx="6" fill="#FAF6EB" stroke="#294735" strokeWidth="2.5" />
        <path d="M2 38L69 6L136 38H2Z" fill="#538D5C" stroke="#294735" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="34" y="18" width="70" height="18" rx="5" fill="#FFFFFF" stroke="#294735" strokeWidth="2" />
        <text
          x="69"
          y="30"
          textAnchor="middle"
          fill="#294735"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="Bricolage Grotesque, sans-serif"
        >
          Sort Depot
        </text>
        <rect x="54" y="58" width="30" height="36" rx="3" fill="#CBE5C3" stroke="#294735" strokeWidth="2" />
        <rect x="20" y="54" width="22" height="18" rx="3" fill="#E5F2DF" stroke="#294735" strokeWidth="2" />
        <rect x="96" y="54" width="22" height="18" rx="3" fill="#E5F2DF" stroke="#294735" strokeWidth="2" />
      </g>

      {/* Happy green bin mascot */}
      <g transform="translate(24, 18)">
        <rect x="12" y="16" width="64" height="68" rx="12" fill="#538D5C" stroke="#294735" strokeWidth="2.5" />
        <rect x="6" y="8" width="76" height="14" rx="7" fill="#82BC7E" stroke="#294735" strokeWidth="2.5" />
        <rect x="32" y="2" width="24" height="8" rx="4" fill="#294735" />
        {/* Eyes + smile */}
        <circle cx="32" cy="42" r="4" fill="#FFFFFF" />
        <circle cx="33" cy="42" r="2" fill="#1E2922" />
        <path d="M50 43C53 38 59 38 62 43" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M36 56C41 62 49 62 54 56" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
        {/* Leaf badge */}
        <circle cx="44" cy="72" r="6.5" fill="#E5F2DF" />
        <path d="M44 68L48 75H40L44 68Z" fill="#294735" />
        {/* Waving hand */}
        <path d="M78 46C88 40 94 30 92 22" stroke="#294735" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="92" cy="20" r="5" fill="#FAF6EB" stroke="#294735" strokeWidth="2" />
      </g>
    </svg>
  );
}

/**
 * Small Depot Illustration inside the Tindak Lanjut Operasional card.
 */
export function MiniDepotIllustration({ className = 'h-24 w-28 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 100" fill="none" aria-hidden="true" className={className}>
      <rect x="16" y="38" width="88" height="54" rx="10" fill="#E5F2DF" stroke="#538D5C" strokeWidth="2" />
      <path d="M8 42L60 12L112 42H8Z" fill="#538D5C" stroke="#294735" strokeWidth="2" strokeLinejoin="round" />
      <rect x="44" y="54" width="32" height="38" rx="5" fill="#FFFFFF" stroke="#294735" strokeWidth="2" />
      <circle cx="60" cy="72" r="8" fill="#CBE5C3" />
      <path d="M60 67L64 75H56L60 67Z" fill="#294735" />
      <rect x="24" y="56" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#538D5C" strokeWidth="1.5" />
      <rect x="82" y="56" width="14" height="14" rx="3" fill="#FFFFFF" stroke="#538D5C" strokeWidth="1.5" />
    </svg>
  );
}
