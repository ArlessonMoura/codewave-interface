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
    <Card className="border-secondary/35 bg-card/85 shadow-[0_0_32px_rgba(0,245,255,0.2)] backdrop-blur-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="font-mono text-4xl font-bold tracking-wider text-primary drop-shadow-[0_0_12px_rgba(255,0,217,0.6)]">
          RECUPERAR_CHAVE
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-widest text-muted-foreground">
          Envie_instruções_para_seu_email
        </CardDescription>
      </CardHeader>

      <CardContent>
        {sent ? (
          <div className="rounded-lg border border-secondary/40 bg-secondary/10 p-4 text-center text-sm text-foreground">
            Se o e-mail informado estiver cadastrado, você receberá um link para
            redefinir sua chave de acesso.
          </div>
        ) : (
          <form id="forgot-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-2">
              <Label
                htmlFor="forgot-email"
                className="font-mono text-sm uppercase tracking-widest text-primary"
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
                className="h-11 bg-background/60"
              />
            </div>
          </form>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        {!sent && (
          <Button
            form="forgot-form"
            type="submit"
            disabled={loading}
            className="h-11 w-full font-mono text-base font-bold uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,0,217,0.35)]"
          >
            {loading ? "ENVIANDO..." : "ENVIAR_INSTRUÇÕES"}
          </Button>
        )}

        <Button
          asChild
          variant="ghost"
          className="w-full font-mono text-sm uppercase tracking-widest text-muted-foreground hover:text-secondary"
        >
          <Link to="/login">VOLTAR_AO_LOGIN</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
