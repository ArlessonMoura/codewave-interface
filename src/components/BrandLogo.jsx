import { useId } from "react";
import PropTypes from "prop-types";

/**
 * Emblema vetorial oficial da Trilha Neon // CodeWave (Brasão Mecha OVA + Retículo HUD),
 * 100% coordenado com o favicon e o banner Open Graph da plataforma.
 */
export function BrandLogo({ className = "size-8", variant = "neon" }) {
  const uid = useId().replace(/:/g, "");
  const isAdmin = variant === "admin";
  const ringId = `cw-ring-${uid}`;
  const glassId = `cw-glass-${uid}`;
  const crestId = `cw-crest-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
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
          id={glassId}
          x1="16"
          y1="12"
          x2="112"
          y2="116"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0%"
            stopColor={isAdmin ? "#ff9e00" : "#00f5ff"}
            stopOpacity="0.18"
          />
          <stop offset="100%" stopColor="#ff14c8" stopOpacity="0.09" />
        </linearGradient>
        <linearGradient
          id={crestId}
          x1="18"
          y1="28"
          x2="110"
          y2="96"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isAdmin ? "#fef9c3" : "#e0faff"} />
          <stop offset="48%" stopColor={isAdmin ? "#fde047" : "#00f5ff"} />
          <stop offset="100%" stopColor={isAdmin ? "#ff9e00" : "#38bdf8"} />
        </linearGradient>
      </defs>

      <circle
        cx="64"
        cy="64"
        r="58"
        fill={`url(#${glassId})`}
        stroke={`url(#${ringId})`}
        strokeWidth="4.5"
      />
      <circle
        cx="64"
        cy="64"
        r="48"
        stroke={isAdmin ? "#fde047" : "#00f5ff"}
        strokeOpacity="0.3"
        strokeWidth="1.6"
        strokeDasharray="14 8"
      />
      <path
        d="M64 11V19M64 109V117M11 64H19M109 64H117"
        stroke="#ff14c8"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      <path d="M18 44L47 56L41 68L26 57L18 44Z" fill={`url(#${crestId})`} />
      <path d="M110 44L81 56L87 68L102 57L110 44Z" fill={`url(#${crestId})`} />
      <path
        d="M64 27L90 82L78 82L64 52L50 82L38 82L64 27Z"
        fill={`url(#${crestId})`}
      />
      <path
        d="M64 67L76 80L64 99L52 80L64 67Z"
        fill={isAdmin ? "#ff9e00" : "#00f5ff"}
        fillOpacity="0.22"
        stroke={`url(#${crestId})`}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle cx="64" cy="80" r="3.8" fill={isAdmin ? "#00f5ff" : "#c4ff00"} />
    </svg>
  );
}

BrandLogo.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.oneOf(["neon", "admin"]),
};
