import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Lock, LogOut, MessageCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";

const STATUS_LABEL_MAP = {
  blocked_overdue: "DIA 11+ // INADIMPLÊNCIA",
  expired_post_grad: "PÓS-CONCLUSÃO EXPIRADO (+1 ANO)",
  blocked_manual: "SUSPENSÃO ADMINISTRATIVA",
};

export default function BlockedAccessPage() {
  const navigate = useNavigate();
  const { user, isAdminMaster, accessState, refreshProfile, signOut } =
    useAuth();
  const [refreshing, setRefreshing] = useState(false);

  if (isAdminMaster) {
    return <Navigate to="/admin" replace />;
  }

  if (!accessState?.isBlocked) {
    return <Navigate to="/home" replace />;
  }

  const badgeText =
    STATUS_LABEL_MAP[accessState.status] ?? "ACESSO_SUSPENSO";

  const whatsappUrl =
    "https://wa.me/5581998909050?text=" +
    encodeURIComponent(
      `Olá! Meu acesso na Trilha Neon (${user?.email ?? ""}) consta como suspenso (${badgeText}). Gostaria de regularizar.`
    );

  async function handleRefreshStatus() {
    setRefreshing(true);
    try {
      await refreshProfile();
      toast.info("STATUS_ATUALIZADO");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="ova-stage flex min-h-screen items-center justify-center px-4 py-8">
      <div className="ova-horizon-grid" aria-hidden="true" />
      <div className="ova-crt-overlay" aria-hidden="true" />

      <Card className="ova-glass-panel ova-hud-frame relative z-10 w-full max-w-xl overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="space-y-3 p-6 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-destructive/50 bg-destructive/15 text-destructive">
            <Lock className="size-7" />
          </div>

          <div className="flex justify-center">
            <Badge
              variant="outline"
              className="border-destructive/55 bg-destructive/12 font-mono text-xs uppercase tracking-[0.2em] text-destructive"
            >
              {badgeText}
            </Badge>
          </div>

          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em]">
            ACESSO_SUSPENSO
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-foreground/85">
            {accessState.blockReason}
          </CardDescription>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="space-y-4 p-6">
          <div className="rounded-xl border border-secondary/25 bg-black/30 p-4 font-mono text-xs leading-relaxed text-muted-foreground">
            <p>
              CONTA:{" "}
              <span className="text-secondary">{user?.email ?? "—"}</span>
            </p>
            {accessState.daysOverdue > 0 && (
              <p className="mt-1">
                ATRASO REGISTRADO:{" "}
                <span className="text-destructive">
                  {accessState.daysOverdue} dias
                </span>{" "}
                (tolerância máxima: 10 dias)
              </p>
            )}
            <p className="mt-2 text-foreground/80">
              Assim que a coordenação confirmar sua regularização ou liberar o
              acesso, clique em <strong>VERIFICAR_NOVAMENTE</strong> abaixo.
            </p>
          </div>

          <Button
            asChild
            className="ova-btn-cyber h-11 w-full font-mono text-sm font-bold uppercase tracking-[0.18em]"
          >
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" />
              REGULARIZAR_PELO_WHATSAPP
            </a>
          </Button>
        </CardContent>

        <CardFooter className="flex flex-col gap-2.5 px-6 pt-0 pb-6 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="outline"
            disabled={refreshing}
            onClick={handleRefreshStatus}
            className="w-full border-secondary/45 bg-secondary/10 font-mono text-xs uppercase tracking-[0.18em] text-secondary hover:bg-secondary/20 sm:w-auto"
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "VERIFICANDO..." : "VERIFICAR_NOVAMENTE"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleLogout}
            className="w-full font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-destructive sm:w-auto"
          >
            <LogOut className="size-3.5" />
            ENCERRAR_SESSÃO
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
