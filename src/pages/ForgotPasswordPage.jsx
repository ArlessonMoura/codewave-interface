import { useState } from "react";
import { Link } from "react-router";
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
import { authService } from "@/services/authService";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.resetPassword(email);
      setSent(true);
      toast.success("SE_O_EMAIL_EXISTIR_ENVIAREMOS_AS_INSTRUÇÕES");
    } catch (error) {
      toast.error(
        error?.message?.startsWith("SUPABASE_NÃO_CONFIGURADO")
          ? "CONFIGURE_O_SUPABASE_EM_.ENV.LOCAL"
          : "ERRO_AO_SOLICITAR_RECUPERAÇÃO"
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
          REC.04 // キー再発行
        </div>
        <CardTitle className="ova-chromatic-title ova-cursor font-mono text-4xl font-bold tracking-[0.12em]">
          RECUPERAR_CHAVE
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-[0.2em] text-muted-foreground">
          Envie_instruções_para_seu_email
        </CardDescription>
      </CardHeader>

      <div className="ova-laser-line opacity-75" aria-hidden="true" />

      <CardContent className="px-6 py-6">
        {sent ? (
          <div className="rounded-xl border border-secondary/45 bg-secondary/12 p-4 text-center text-sm text-foreground shadow-[0_0_20px_rgba(0,245,255,0.16)]">
            Se o e-mail informado estiver cadastrado, você receberá um link para
            redefinir sua chave de acesso.
          </div>
        ) : (
          <form id="forgot-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-2">
              <Label
                htmlFor="forgot-email"
                className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
              >
                email_usuário
              </Label>
              <Input
                id="forgot-email"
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
          </form>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3 px-6 pt-0 pb-6">
        {!sent && (
          <Button
            form="forgot-form"
            type="submit"
            disabled={loading}
            className="ova-btn-cyber h-11 w-full font-mono text-base font-bold uppercase tracking-[0.22em]"
          >
            {loading ? "ENVIANDO..." : "ENVIAR_INSTRUÇÕES"}
          </Button>
        )}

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
