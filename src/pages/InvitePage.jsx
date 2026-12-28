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
import { inviteService } from "@/services/inviteService";

export default function InvitePage() {
  const navigate = useNavigate();
  const { setValidatedInviteKey } = useAuth();
  const [inviteKey, setInviteKey] = useState("");
  const [loading, setLoading] = useState(false);

  function handleDevInvite() {
    setValidatedInviteKey("DEV0000000");
    toast.success("TOKEN_DEV_SIMULADO // MODO_PREVIEW_DEV");
    navigate("/cadastro");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const normalizedKey = inviteKey.trim().toUpperCase();

    if (normalizedKey.length !== 10) {
      toast.error("TOKEN_DEVE_POSSUIR_10_CARACTERES");
      return;
    }

    setLoading(true);
    try {
      const isValid = await inviteService.validateInviteKey(normalizedKey);
      if (!isValid) {
        toast.error("CHAVE_INVÁLIDA_OU_JÁ_UTILIZADA");
        return;
      }

      setValidatedInviteKey(normalizedKey);
      toast.success("ACESSO_AUTORIZADO");
      navigate("/cadastro");
    } catch (error) {
      toast.error(
        error?.message?.startsWith("SUPABASE_NÃO_CONFIGURADO")
          ? "CONFIGURE_O_SUPABASE_EM_.ENV.LOCAL"
          : "ERRO_DE_CONEXÃO"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="border-primary/35 bg-card/85 shadow-[0_0_32px_rgba(0,245,255,0.2)] backdrop-blur-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="font-mono text-4xl font-bold tracking-wider text-primary drop-shadow-[0_0_12px_rgba(255,0,217,0.6)]">
          ACESSO
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-widest text-muted-foreground">
          Insira_seu_token_de_convite
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id="invite-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <Label
              htmlFor="invite-token"
              className="text-center font-mono text-sm uppercase tracking-widest text-primary"
            >
              token_de_convite_criptografado
            </Label>
            <Input
              id="invite-token"
              type="text"
              placeholder="XXXXXXXXXX"
              required
              minLength={10}
              maxLength={10}
              value={inviteKey}
              onChange={(e) => setInviteKey(e.target.value.toUpperCase())}
              className="h-12 bg-background/60 text-center font-mono text-2xl tracking-[0.35em]"
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        <Button
          form="invite-form"
          type="submit"
          disabled={loading}
          className="h-11 w-full font-mono text-base font-bold uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(255,0,217,0.35)]"
        >
          {loading ? "VALIDANDO..." : "VERIFICAR_AUTORIZAÇÃO"}
        </Button>

        <Button
          asChild
          variant="ghost"
          className="w-full font-mono text-sm uppercase tracking-widest text-muted-foreground hover:text-secondary"
        >
          <Link to="/login">VOLTAR_AO_LOGIN</Link>
        </Button>

        {import.meta.env.DEV && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleDevInvite}
            className="h-9 w-full border border-dashed border-emerald-400/40 font-mono text-xs uppercase tracking-widest text-emerald-300 hover:bg-emerald-500/10 hover:text-emerald-200"
          >
            SIMULAR_CONVITE_VÁLIDO [DEV]
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
