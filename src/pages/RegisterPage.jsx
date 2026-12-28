import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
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
import { inviteService } from "@/services/inviteService";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { validatedInviteKey, setValidatedInviteKey } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (!validatedInviteKey) {
    return <Navigate to="/convite" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("AS_CHAVES_DE_ACESSO_NÃO_COINCIDEM");
      return;
    }

    setLoading(true);
    try {
      const data = await authService.signUp({ email, password });
      const consumed = await inviteService.consumeInviteKey(validatedInviteKey);

      if (!consumed) {
        toast.warning("CONVITE_JÁ_CONSUMIDO_VERIFIQUE_COM_SUPORTE");
      }

      setValidatedInviteKey("");

      if (data?.session) {
        toast.success("PERFIL_CRIADO_COM_SUCESSO");
        navigate("/home", { replace: true });
      } else {
        toast.success("PERFIL_CRIADO: CONFIRME_SEU_EMAIL_PARA_ENTRAR");
        navigate("/login", { replace: true });
      }
    } catch (error) {
      toast.error(
        error?.message?.startsWith("SUPABASE_NÃO_CONFIGURADO")
          ? "CONFIGURE_O_SUPABASE_EM_.ENV.LOCAL"
          : "NÃO_FOI_POSSÍVEL_FINALIZAR_REGISTRO"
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
          REG.03 // 新規登録
        </div>
        <CardTitle className="ova-chromatic-title ova-cursor font-mono text-4xl font-bold tracking-[0.14em]">
          NOVO_PERFIL
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-[0.2em] text-muted-foreground">
          Inicie_sua_jornada_na_Trilha_Neon
        </CardDescription>
      </CardHeader>

      <div className="ova-laser-line opacity-75" aria-hidden="true" />

      <CardContent className="px-6 py-6">
        <form id="register-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label
              htmlFor="register-email"
              className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
            >
              email_usuário
            </Label>
            <Input
              id="register-email"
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
            <div className="flex items-center justify-between">
              <Label
                htmlFor="register-password"
                className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
              >
                chave_acesso
              </Label>
              <span className="font-mono text-xs uppercase text-primary/85">
                [6-10 chars]
              </span>
            </div>
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              required
              minLength={6}
              maxLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="ova-input-hud h-11"
            />
          </div>

          <div className="grid gap-2">
            <Label
              htmlFor="register-confirm-password"
              className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
            >
              confirmar_chave
            </Label>
            <Input
              id="register-confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              required
              minLength={6}
              maxLength={10}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="ova-input-hud h-11"
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 px-6 pt-0 pb-6">
        <Button
          form="register-form"
          type="submit"
          disabled={loading}
          className="ova-btn-cyber h-11 w-full font-mono text-base font-bold uppercase tracking-[0.22em]"
        >
          {loading ? "REGISTRANDO..." : "FINALIZAR_REGISTRO"}
        </Button>

        <Button
          asChild
          variant="ghost"
          className="w-full font-mono text-sm uppercase tracking-[0.2em] text-muted-foreground hover:text-secondary"
        >
          <Link to="/login">VOLTAR_AO_LOGIN</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
