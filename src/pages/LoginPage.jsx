import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { startPostLoginSequence } from "@/lib/bootTransition";
import { authService } from "@/services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const { enterDevPreview } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleDevPreview(targetRole) {
    const isAdmin = targetRole === "admin_master";
    enterDevPreview(targetRole);
    toast.success(
      isAdmin
        ? "PREVIEW_ADM_MASTER_ATIVADO [DEV]"
        : "PREVIEW_ESTUDANTE_ATIVADO [DEV]"
    );
    startPostLoginSequence(() => {
      navigate(isAdmin ? "/admin" : "/home", { replace: true });
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.signIn({ email, password });
      toast.success("ACESSO_AUTORIZADO");
      startPostLoginSequence(() => {
        navigate("/", { replace: true });
      });
    } catch (error) {
      toast.error(
        error?.message?.startsWith("SUPABASE_NÃO_CONFIGURADO")
          ? "CONFIGURE_O_SUPABASE_EM_.ENV.LOCAL"
          : "CREDENCIAIS_INVÁLIDAS_OU_ERRO_DE_CONEXÃO"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />

      <CardHeader className="space-y-1.5 px-6 pt-6 pb-4 text-center">
        <div className="font-mono text-xs uppercase tracking-[0.26em] text-secondary/80">
          AUTH.01 // アクセス認証
        </div>
        <CardTitle className="ova-chromatic-title ova-cursor font-mono text-5xl font-bold tracking-[0.14em]">
          LOGIN
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-[0.2em] text-muted-foreground">
          Acesse_a_interface_da_Code_Wave
        </CardDescription>
      </CardHeader>

      <div className="ova-laser-line opacity-75" aria-hidden="true" />

      <CardContent className="px-6 py-6">
        <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <Label
              htmlFor="login-email"
              className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
            >
              email_usuário
            </Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="user@neon.com"
              required
              maxLength={50}
              value={email}
              onChange={(e) => setEmail(e.target.value.toLowerCase())}
              className="ova-input-hud h-11"
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="login-password"
                className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
              >
                chave_acesso
              </Label>
              <Link
                to="/recuperar-chave"
                className="font-mono text-xs tracking-wider text-primary underline-offset-4 transition-colors hover:text-secondary hover:underline"
              >
                Esqueceu a chave?
              </Link>
            </div>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              minLength={8}
              maxLength={64}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="ova-input-hud h-11"
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 px-6 pt-0 pb-6">
        <Button
          form="login-form"
          type="submit"
          disabled={loading}
          className="ova-btn-cyber h-11 w-full font-mono text-base font-bold uppercase tracking-[0.22em]"
        >
          {loading ? "AUTENTICANDO..." : "EXECUTAR_LOGIN"}
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-11 w-full border-secondary/50 bg-secondary/8 font-mono text-base uppercase tracking-[0.2em] text-secondary hover:border-secondary hover:bg-secondary/18 hover:text-secondary hover:shadow-[0_0_20px_rgba(0,245,255,0.3)]"
        >
          <Link to="/convite">CRIAR_NOVO_PERFIL</Link>
        </Button>

        {import.meta.env.DEV && (
          <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleDevPreview("student")}
              className="h-9 w-full border border-dashed border-[#c4ff00]/45 bg-[#c4ff00]/5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#c4ff00] hover:bg-[#c4ff00]/15 hover:text-[#c4ff00]"
            >
              PREVIEW_ESTUDANTE
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleDevPreview("admin_master")}
              className="h-9 w-full border border-dashed border-amber-400/50 bg-amber-500/8 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300 hover:bg-amber-500/18 hover:text-amber-200"
            >
              PREVIEW_ADM_MASTER
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
