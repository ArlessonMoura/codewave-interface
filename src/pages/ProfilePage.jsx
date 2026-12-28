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
import { useAuth } from "@/context/AuthContext";
import { authService } from "@/services/authService";

export default function ProfilePage() {
  const { user, isDevPreview } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (import.meta.env.DEV && isDevPreview) {
      toast.info("MODO_PREVIEW_DEV: alterações reais requerem sessão Supabase");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailChanged = normalizedEmail && normalizedEmail !== user?.email;
    const passwordChanged = password.length > 0;

    if (!emailChanged && !passwordChanged) {
      toast.info("NENHUMA_ALTERAÇÃO_DETECTADA");
      return;
    }

    setLoading(true);
    try {
      await authService.updateProfile({
        email: emailChanged ? normalizedEmail : undefined,
        password: passwordChanged ? password : undefined,
      });
      setPassword("");
      toast.success("DADOS_ATUALIZADOS_COM_SUCESSO");
    } catch {
      toast.error("ERRO_AO_ATUALIZAR_PERFIL");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <Card className="border-secondary/35 bg-card/85 shadow-[0_0_28px_rgba(0,245,255,0.12)]">
        <CardHeader className="space-y-1">
          <CardTitle className="font-mono text-3xl font-bold tracking-wider text-primary">
            EDITAR_PERFIL
          </CardTitle>
          <CardDescription className="font-mono text-base uppercase tracking-widest text-muted-foreground">
            Atualize_suas_credenciais_de_acesso
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            id="edit-profile-form"
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div className="grid gap-2">
              <Label
                htmlFor="profile-email"
                className="font-mono text-sm uppercase tracking-widest text-primary"
              >
                email_usuário
              </Label>
              <Input
                id="profile-email"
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
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="profile-password"
                  className="font-mono text-sm uppercase tracking-widest text-primary"
                >
                  nova_chave_acesso
                </Label>
                <span className="font-mono text-xs uppercase text-secondary/75">
                  [opcional • 6-10 chars]
                </span>
              </div>
              <Input
                id="profile-password"
                type="password"
                autoComplete="new-password"
                placeholder="Deixe vazio para manter a atual"
                minLength={6}
                maxLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 bg-background/60"
              />
            </div>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <Button
            asChild
            variant="outline"
            className="w-full sm:w-auto font-mono uppercase tracking-widest"
          >
            <Link to="/home">VOLTAR</Link>
          </Button>

          <Button
            form="edit-profile-form"
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto font-mono text-base font-bold uppercase tracking-[0.15em]"
          >
            {loading ? "SALVANDO..." : "ATUALIZAR_DADOS"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
