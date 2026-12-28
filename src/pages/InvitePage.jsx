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
    <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
      <div className="ova-hazard-strip" aria-hidden="true" />

      <CardHeader className="space-y-1.5 px-6 pt-6 pb-4 text-center">
        <div className="font-mono text-xs uppercase tracking-[0.26em] text-secondary/80">
          GATE.02 // 招待キー確認
        </div>
        <CardTitle className="ova-chromatic-title ova-cursor font-mono text-5xl font-bold tracking-[0.14em]">
          ACESSO
        </CardTitle>
        <CardDescription className="font-mono text-base uppercase tracking-[0.2em] text-muted-foreground">
          Insira_seu_token_de_convite
        </CardDescription>
      </CardHeader>

      <div className="ova-laser-line opacity-75" aria-hidden="true" />

      <CardContent className="px-6 py-6">
        <form id="invite-form" onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-2">
            <Label
              htmlFor="invite-token"
              className="text-center font-mono text-sm uppercase tracking-[0.2em] text-secondary"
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
              className="ova-input-hud h-12 text-center font-mono text-2xl tracking-[0.35em]"
            />
          </div>
        </form>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 px-6 pt-0 pb-6">
        <Button
          form="invite-form"
          type="submit"
          disabled={loading}
          className="ova-btn-cyber h-11 w-full font-mono text-base font-bold uppercase tracking-[0.22em]"
        >
          {loading ? "VALIDANDO..." : "VERIFICAR_AUTORIZAÇÃO"}
        </Button>

        <Button
          asChild
          variant="ghost"
          className="w-full font-mono text-sm uppercase tracking-[0.2em] text-muted-foreground hover:text-secondary"
        >
          <Link to="/login">VOLTAR_AO_LOGIN</Link>
        </Button>

        {import.meta.env.DEV && (
          <Button
            type="button"
            variant="ghost"
            onClick={handleDevInvite}
            className="h-9 w-full border border-dashed border-[#c4ff00]/45 bg-[#c4ff00]/5 font-mono text-xs uppercase tracking-[0.2em] text-[#c4ff00] hover:bg-[#c4ff00]/15 hover:text-[#c4ff00]"
          >
            SIMULAR_CONVITE_VÁLIDO [DEV]
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
