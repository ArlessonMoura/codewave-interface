import { Outlet } from "react-router";
import { Terminal } from "lucide-react";
import backgroundVideo from "@/assets/img/background.mp4";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout() {
  const { isSupabaseConfigured } = useAuth();

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background p-4 sm:p-6">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55"
      >
        <source src={backgroundVideo} type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-background/70 via-background/55 to-background/85"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col gap-5">
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-card/80 px-4 py-1.5 backdrop-blur-md">
            <Terminal className="size-4 text-secondary" />
            <span className="font-mono text-sm uppercase tracking-[0.2em] text-secondary">
              trilha_neon_v_1.0
            </span>
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            CodeWave Interface
          </p>
        </header>

        {!isSupabaseConfigured && (
          <div
            role="status"
            className="rounded-xl border border-amber-400/40 bg-amber-950/70 px-4 py-3 text-xs leading-relaxed text-amber-200 backdrop-blur-md"
          >
            <strong className="font-mono uppercase tracking-wider text-amber-300">
              Ambiente local sem Supabase:
            </strong>{" "}
            copie <code className="rounded bg-black/40 px-1 py-0.5">.env.example</code>{" "}
            para <code className="rounded bg-black/40 px-1 py-0.5">.env.local</code> e
            configure <code className="rounded bg-black/40 px-1 py-0.5">VITE_SUPABASE_URL</code>{" "}
            e <code className="rounded bg-black/40 px-1 py-0.5">VITE_SUPABASE_ANON_KEY</code>{" "}
            para ativar login e convites reais.
          </div>
        )}

        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
