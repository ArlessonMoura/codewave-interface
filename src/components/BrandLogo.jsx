import { useId } from "react";
import PropTypes from "prop-types";

/**
 * Logo oficial da Escola Code Wave:
 * Semiótica explícita de Código (< >) + Onda elétrica (~) projetados em um
 * retículo HUD holográfico translúcido (Head-Up Display OVA 80s–90s).
 */
export function BrandLogo({ className = "size-8", variant = "neon" }) {
  const uid = useId().replace(/:/g, "");
  const isAdmin = variant === "admin";
  const ringId = `cw-ring-${uid}`;
  const glassId = `cw-glass-${uid}`;
  const waveId = `cw-wave-${uid}`;
  const leftId = `cw-left-${uid}`;
  const rightId = `cw-right-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={glassId} cx="50%" cy="46%" r="54%">
          <stop
            offset="0%"
            stopColor={isAdmin ? "#fde047" : "#00f5ff"}
            stopOpacity="0.16"
          />
          <stop
            offset="60%"
            stopColor={isAdmin ? "#ff9e00" : "#a855f7"}
            stopOpacity="0.08"
          />
          <stop offset="100%" stopColor="#070116" stopOpacity="0.04" />
        </radialGradient>
        <linearGradient
          id={ringId}
          x1="10"
          y1="10"
          x2="118"
          y2="118"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isAdmin ? "#fde047" : "#00f5ff"} />
          <stop offset="52%" stopColor={isAdmin ? "#ff9e00" : "#a855f7"} />
          <stop offset="100%" stopColor="#ff14c8" />
        </linearGradient>
        <linearGradient
          id={waveId}
          x1="38"
          y1="64"
          x2="90"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isAdmin ? "#fde047" : "#00f5ff"} />
          <stop offset="50%" stopColor="#f4feff" />
          <stop offset="100%" stopColor="#ff14c8" />
        </linearGradient>
        <linearGradient
          id={leftId}
          x1="16"
          y1="42"
          x2="40"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isAdmin ? "#fef9c3" : "#e0faff"} />
          <stop offset="100%" stopColor={isAdmin ? "#fde047" : "#00f5ff"} />
        </linearGradient>
        <linearGradient
          id={rightId}
          x1="88"
          y1="42"
          x2="112"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isAdmin ? "#ff9e00" : "#c084fc"} />
          <stop offset="100%" stopColor="#ff14c8" />
        </linearGradient>
      </defs>

      {/* Retículo HUD holográfico translúcido */}
      <circle
        cx="64"
        cy="64"
        r="57"
        fill={`url(#${glassId})`}
        stroke={`url(#${ringId})`}
        strokeWidth="3.4"
        strokeOpacity="0.88"
      />
      <circle
        cx="64"
        cy="64"
        r="47"
        stroke={isAdmin ? "#fde047" : "#00f5ff"}
        strokeOpacity="0.32"
        strokeWidth="1.5"
        strokeDasharray="16 9 6 9"
      />
      <circle
        cx="64"
        cy="64"
        r="36"
        stroke="#ff14c8"
        strokeOpacity="0.2"
        strokeWidth="1.2"
        strokeDasharray="5 7"
      />

      {/* Linhas de mira do Head-Up Display */}
      <path
        d="M64 7V17M64 111V121M7 64H17M111 64H121"
        stroke={isAdmin ? "#fde047" : "#00f5ff"}
        strokeOpacity="0.72"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M24 24L30 30M104 24L98 30M24 104L30 98M104 104L98 98"
        stroke="#ff14c8"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Onda fantasma translúcida (profundidade holográfica) */}
      <path
        d="M40 66C46 50 54 50 60 66C66 82 74 82 80 66C83 58 86 58 88 64"
        stroke={isAdmin ? "#fde047" : "#00f5ff"}
        strokeOpacity="0.28"
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      {/* Código (< >) + Onda (~) */}
      <path
        d="M37 45L20 64L37 83"
        stroke={`url(#${leftId})`}
        strokeWidth="7.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M91 45L108 64L91 83"
        stroke={`url(#${rightId})`}
        strokeWidth="7.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 64C48 44 56 44 64 64C72 84 80 84 86 64"
        stroke={`url(#${waveId})`}
        strokeWidth="7.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle cx="53" cy="49" r="3.6" fill={isAdmin ? "#00f5ff" : "#c4ff00"} />
      <circle
        cx="75"
        cy="79"
        r="2.5"
        fill={isAdmin ? "#fde047" : "#00f5ff"}
        fillOpacity="0.9"
      />
    </svg>
  );
}

BrandLogo.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.oneOf(["neon", "admin"]),
};
