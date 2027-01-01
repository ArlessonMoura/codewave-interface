import { Outlet } from "react-router";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useBootTransition } from "@/lib/bootTransition";

export default function AuthLayout() {
  const { isSupabaseConfigured } = useAuth();
  const { phase } = useBootTransition();
  const isExiting = phase === "exiting-auth";

  return (
    <div className="relative z-10 flex min-h-screen w-full items-center justify-center overflow-hidden bg-transparent p-4 sm:p-6 lg:justify-end lg:pr-14 xl:pr-24">
      {/* Telemetria de canto estilo HUD de OVA anos 80/90 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed top-4 left-5 z-20 hidden flex-col gap-0.5 font-mono text-xs tracking-[0.2em] text-secondary/85 transition-opacity duration-400 sm:flex ${
          isExiting ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="flex items-center gap-2">
          <span className="ova-led text-secondary" />
          CH-01 // NEURAL_LINK_STANDBY
        </span>
        <span className="text-[11px] text-muted-foreground/85">
          UNIT-01: CODEWAVE // HANGAR BAY 04
        </span>
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed bottom-4 left-5 z-20 hidden flex-col gap-0.5 font-mono text-xs tracking-[0.2em] text-primary/85 transition-opacity duration-400 lg:flex ${
          isExiting ? "opacity-0" : "opacity-100"
        }`}
      >
        <span>神経接続 // IGNITION SEQUENCE</span>
        <span className="text-[11px] text-[#c4ff00]/85">
          SYNC RATIO: 99.8% // 24.0 FPS
        </span>
      </div>

      {/* Container de Login — desliza fluidamente para o canto direito ao confirmar acesso */}
      <div
        className={`relative z-20 flex w-full max-w-md flex-col gap-5 ${
          isExiting ? "ova-auth-exit pointer-events-none" : ""
        }`}
      >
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
