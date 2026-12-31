import { Outlet } from "react-router";
import { BrandLogo } from "@/components/BrandLogo";
import openingMechaMp4 from "@/assets/img/opening-mecha.mp4";
import openingMechaPoster from "@/assets/img/opening-mecha-poster.webp";
import openingMechaWebm from "@/assets/img/opening-mecha.webm";
import { useAuth } from "@/context/AuthContext";

function shouldSkipBackgroundVideo() {
  if (typeof window === "undefined") return false;
  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches;
  const conn = navigator.connection;
  const lowBandwidth = Boolean(
    conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g"
  );
  return Boolean(reducedMotion || lowBandwidth);
}

export default function AuthLayout() {
  const { isSupabaseConfigured } = useAuth();
  const skipVideo = shouldSkipBackgroundVideo();

  return (
    <div className="ova-stage relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4 sm:p-6 lg:justify-end lg:pr-14 xl:pr-24">
      {/* Abertura cinematográfica (poster WebP instantâneo; vídeo pula em saveData / reduced-motion) */}
      {skipVideo ? (
        <img
          src={openingMechaPoster}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 h-full w-full object-cover object-[40%_center] opacity-85"
        />
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster={openingMechaPoster}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 h-full w-full object-cover object-[40%_center] opacity-85"
        >
          <source src={openingMechaWebm} type="video/webm" />
          <source src={openingMechaMp4} type="video/mp4" />
        </video>
      )}

      {/* Vinheta atmosférica preservando a cena à esquerda e garantindo contraste ao card à direita */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-r from-[#070116]/30 via-[#0b0320]/45 to-[#070116]/85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#070116]/45 via-transparent to-[#070116]/75"
      />
      <div aria-hidden="true" className="ova-crt-overlay" />

      {/* Telemetria de canto estilo HUD de OVA anos 80/90 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-4 left-5 z-20 hidden flex-col gap-0.5 font-mono text-xs tracking-[0.2em] text-secondary/85 sm:flex"
      >
        <span className="flex items-center gap-2">
          <span className="ova-led text-secondary" />
          CH-01 // NEURAL_LINK_ACTIVE
        </span>
        <span className="text-[11px] text-muted-foreground/85">
          UNIT-01: CODEWAVE // HANGAR BAY 04
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 left-5 z-20 hidden flex-col gap-0.5 font-mono text-xs tracking-[0.2em] text-primary/85 lg:flex"
      >
        <span>神経接続 // IGNITION SEQUENCE</span>
        <span className="text-[11px] text-[#c4ff00]/85">
          SYNC RATIO: 99.8% // 24.0 FPS
        </span>
      </div>

      <div className="relative z-20 flex w-full max-w-md flex-col gap-5">
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="ova-glass-panel inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
            <span className="ova-led text-[#c4ff00]" />
            <BrandLogo className="size-5 shrink-0" />
            <span className="font-mono text-sm uppercase tracking-[0.24em] text-secondary">
              code_wave // v2.0
            </span>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Escola Code Wave • Trilha Neon // ネオン
          </p>
        </header>

        {!isSupabaseConfigured && (
          <div
            role="status"
            className="ova-glass-panel rounded-xl border-amber-400/50 bg-amber-950/55 px-4 py-3 text-xs leading-relaxed text-amber-200"
          >
            <strong className="font-mono uppercase tracking-wider text-amber-300">
              [AVISO_DEV] Supabase não configurado:
            </strong>{" "}
            copie <code className="rounded bg-black/50 px-1 py-0.5">.env.example</code>{" "}
            para <code className="rounded bg-black/50 px-1 py-0.5">.env.local</code> e
            preencha{" "}
            <code className="rounded bg-black/50 px-1 py-0.5">VITE_SUPABASE_URL</code> e{" "}
            <code className="rounded bg-black/50 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>.
          </div>
        )}

        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
