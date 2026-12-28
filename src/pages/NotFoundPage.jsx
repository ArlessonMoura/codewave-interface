import { Link } from "react-router";
import { Terminal } from "lucide-react";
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

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const returnPath = isAuthenticated ? "/home" : "/login";

  return (
    <div className="ova-stage relative flex min-h-screen items-center justify-center overflow-hidden p-6">
      <div aria-hidden="true" className="ova-horizon-grid" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      <Card className="ova-glass-panel ova-hud-frame relative z-20 w-full max-w-md overflow-hidden rounded-2xl p-0 text-center">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="items-center space-y-2 px-6 pt-7 pb-4">
          <div className="ova-icon-dock flex size-14 items-center justify-center rounded-xl text-primary">
            <Terminal className="size-7 drop-shadow-[0_0_10px_rgba(255,20,200,0.8)]" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-secondary/80">
            SIGNAL_LOST // 信号途絶
          </span>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-5xl font-bold tracking-[0.18em]">
            ERRO_404
          </CardTitle>
          <CardDescription className="font-mono text-base uppercase tracking-[0.2em] text-muted-foreground">
            Rota_não_encontrada_na_Trilha_Neon
          </CardDescription>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="px-6 py-5 text-sm text-muted-foreground">
          O endereço solicitado não existe ou saiu de sintonia. Retorne para a
          estação principal para continuar navegando.
        </CardContent>

        <CardFooter className="justify-center px-6 pt-0 pb-6">
          <Button
            asChild
            className="ova-btn-cyber h-11 font-mono text-base font-bold uppercase tracking-[0.22em]"
          >
            <Link to={returnPath}>
              {isAuthenticated ? "VOLTAR_AO_DASHBOARD" : "IR_PARA_LOGIN"}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
