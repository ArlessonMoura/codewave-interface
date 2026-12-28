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
import { authService } from "@/services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const { enterDevPreview } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleDevPreview() {
    enterDevPreview();
    toast.success("MODO_PREVIEW_DEV_ATIVADO");
    navigate("/home", { replace: true });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.signIn({ email, password });
      toast.success("ACESSO_AUTORIZADO");
      navigate("/home", { replace: true });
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
    <Card className="border-primary/35 bg-card/85 shadow-[0_0_32px_rgba(0,245,255,0.2)] backdrop-blur-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="font-mono text-4xl font-bold tracking-wider text-primary drop-shadow-[0_0_12px_rgba(255,0,217,0.6)]">
          LOGIN
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-widest text-muted-foreground">
          Acesse_a_interface_da_Trilha_Neon
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <Label
              htmlFor="login-email"
              className="font-mono text-sm uppercase tracking-widest text-primary"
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
              className="h-11 bg-background/60"
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor="login-password"
                className="font-mono text-sm uppercase tracking-widest text-primary"
              >
                chave_acesso
              </Label>
              <Link
                to="/recuperar-chave"
                className="text-xs text-secondary underline-offset-4 transition-colors hover:text-secondary/80 hover:underline"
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
              minLength={6}
              maxLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 bg-background/60"
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        <Button
          form="login-form"
          type="submit"
          disabled={loading}
          className="h-11 w-full font-mono text-base font-bold uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,0,217,0.35)]"
        >
          {loading ? "AUTENTICANDO..." : "EXECUTAR_LOGIN"}
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-11 w-full border-secondary/50 font-mono text-base uppercase tracking-widest text-secondary hover:bg-secondary/10 hover:text-secondary"
        >
          <Link to="/convite">CRIAR_NOVO_PERFIL</Link>
        </Button>

        {import.meta.env.DEV && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleDevPreview}
            className="h-9 w-full border border-dashed border-emerald-400/40 font-mono text-xs uppercase tracking-widest text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200"
          >
            PREVIEW_DEV
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
