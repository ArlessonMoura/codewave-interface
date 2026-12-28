import { Outlet } from "react-router";
import { Terminal } from "lucide-react";
import backgroundVideo from "@/assets/img/background.mp4";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout() {
  const { isSupabaseConfigured } = useAuth();

  return (
    <div className="ova-stage relative flex min-h-screen w-full items-center justify-center overflow-hidden p-4 sm:p-6">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55 mix-blend-screen"
      >
        <source src={backgroundVideo} type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#070116]/70 via-[#12042c]/50 to-[#070116]/85"
      />
      <div aria-hidden="true" className="ova-horizon-grid opacity-70" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      {/* Telemetria de canto estilo HUD de OVA anos 80/90 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-4 left-5 z-20 hidden flex-col gap-0.5 font-mono text-xs tracking-[0.2em] text-secondary/75 sm:flex"
      >
        <span className="flex items-center gap-2">
          <span className="ova-led text-secondary" />
          CH-01 // TERMINAL_ACESSO
        </span>
        <span className="text-[11px] text-muted-foreground/75">
          SECTOR: NEO-CODEWAVE // 1989.09
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-4 right-5 z-20 hidden flex-col items-end gap-0.5 font-mono text-xs tracking-[0.2em] text-primary/80 sm:flex"
      >
        <span>ネオン・ゲートウェイ</span>
        <span className="text-[11px] text-secondary/70">SYNC: 60.0Hz</span>
      </div>

      <div className="relative z-20 flex w-full max-w-md flex-col gap-5">
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="ova-glass-panel inline-flex items-center gap-2.5 rounded-full px-4 py-1.5">
            <span className="ova-led text-[#c4ff00]" />
            <Terminal className="size-4 text-secondary" />
            <span className="font-mono text-sm uppercase tracking-[0.24em] text-secondary">
              trilha_neon_v_1.0
            </span>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-muted-foreground">
            CodeWave Interface // ネオン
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
