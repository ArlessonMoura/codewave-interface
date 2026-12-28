import { useNavigate } from "react-router";
import { Eye, LogOut, ShieldCheck, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

/**
 * Shell inicial lazy-loaded do caminho Adm Master (Fase 06).
 * Será expandido em AdminLayout + BI + Gestão + Studio VS Code nas Fases 08 e 09.
 */
export default function AdminEntryPlaceholder() {
  const navigate = useNavigate();
  const { user, isDevPreview, setViewAsStudent, signOut } = useAuth();

  function handleViewAsStudent() {
    setViewAsStudent(true);
    navigate("/home");
  }

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="ova-stage flex min-h-screen items-center justify-center p-6">
      <div className="ova-horizon-grid" aria-hidden="true" />
      <div className="ova-crt-overlay" aria-hidden="true" />

      <Card className="ova-glass-panel ova-hud-frame relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="space-y-2 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-amber-300">
              <ShieldCheck className="size-4" />
              ADM_MASTER // CAMINHO 2 (LAZY CHUNK)
            </span>
            {import.meta.env.DEV && isDevPreview && (
              <Badge
                variant="outline"
                className="border-amber-400/50 bg-amber-500/12 font-mono text-xs uppercase tracking-[0.18em] text-amber-300"
              >
                dev_preview // adm
              </Badge>
            )}
          </div>

          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            PAINEL_ADM_MASTER
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Sessão autenticada como{" "}
            <span className="font-mono text-secondary">{user?.email}</span>.
            Segregação de papel (<code>RoleRoute</code>) e code-splitting via{" "}
            <code>React.lazy</code> ativos.
          </CardDescription>
        </CardHeader>

        <div className="ova-laser-line opacity-80" aria-hidden="true" />

        <CardContent className="space-y-5 p-6">
          <div className="rounded-xl border border-secondary/25 bg-black/30 p-4 font-mono text-xs leading-relaxed text-muted-foreground">
            <div className="mb-2 flex items-center gap-2 text-secondary">
              <Terminal className="size-4" />
              <span>PRÓXIMOS MÓDULOS DO CAMINHO ADM MASTER (FASES 08 E 09)</span>
            </div>
            <ul className="space-y-1">
              <li>• /admin — Dashboard Executivo & BI (MRR, turmas, descontos, pendências)</li>
              <li>• /admin/alunos — Gestão soberana, overrides, descontos manuais e auditoria</li>
              <li>• /admin/turmas & /admin/convites — Turmas e geração de convites em lote</li>
              <li>• /admin/studio — Studio de Conteúdo estilo VS Code (3 painéis)</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              onClick={handleViewAsStudent}
              className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.2em]"
            >
              <Eye className="size-4" />
              VER_COMO_ESTUDANTE
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleLogout}
              className="border-destructive/50 bg-destructive/10 font-mono text-xs uppercase tracking-[0.2em] text-destructive hover:bg-destructive/20 hover:text-destructive"
            >
              <LogOut className="size-4" />
              ENCERRAR_SESSÃO
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
