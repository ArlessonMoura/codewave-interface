import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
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
import { getAccessStatusLabel } from "@/lib/domainLabels";
import { authService } from "@/services/authService";

export default function ProfilePage() {
  const {
    user,
    profile,
    accessState,
    isAdminMaster,
    viewAsStudent,
    isDevPreview,
  } = useAuth();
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
    <div className="mx-auto w-full max-w-2xl space-y-5">
      {!isAdminMaster && profile && (
        <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
          <div className="ova-hazard-strip" aria-hidden="true" />
          <CardHeader className="flex flex-col gap-2 px-6 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-secondary/85">
                CAD.01 // DADOS_DO_ESTUDANTE
              </div>
              <CardTitle className="font-mono text-2xl tracking-wider text-foreground">
                {profile.full_name || "Estudante"}
              </CardTitle>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-secondary/40 bg-secondary/10 font-mono text-xs uppercase tracking-[0.16em] text-secondary hover:bg-secondary/20"
            >
              <Link to="/completar-perfil">ATUALIZAR_CADASTRO</Link>
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 border-t border-secondary/20 px-6 py-4 text-xs sm:grid-cols-3">
            <div>
              <span className="block font-mono uppercase tracking-widest text-muted-foreground">
                Celular
              </span>
              <span className="font-mono text-sm text-foreground">
                {profile.phone || "—"}{" "}
                {profile.has_whatsapp ? "(WhatsApp)" : ""}
              </span>
            </div>
            <div>
              <span className="block font-mono text-xs uppercase tracking-widest text-foreground/75">
                Situação do Acesso
              </span>
              <span className="font-mono text-base font-bold text-[#c4ff00]">
                {getAccessStatusLabel(accessState?.status)}
              </span>
            </div>
            <div>
              <span className="block font-mono uppercase tracking-widest text-muted-foreground">
                Módulo Especial
              </span>
              <span className="font-mono text-sm text-secondary">
                {accessState?.canAccessExtra ? "HABILITADO" : "VITRINE"}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="space-y-1.5 px-6 pt-6 pb-4">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
            <span className="ova-led size-1.5 text-secondary" />
            <span>USR.01 // プロフィール設定</span>
          </div>
          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-4xl font-bold tracking-[0.12em]">
            EDITAR_PERFIL
          </CardTitle>
          <CardDescription className="font-mono text-base uppercase tracking-[0.18em] text-muted-foreground">
            Atualize_suas_credenciais_de_acesso
          </CardDescription>
        </CardHeader>

        <div className="ova-laser-line opacity-75" aria-hidden="true" />

        <CardContent className="space-y-6 px-6 py-6">
          <AvatarUploader />

          <form
            id="edit-profile-form"
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <div className="grid gap-2">
              <Label
                htmlFor="profile-email"
                className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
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
                className="ova-input-hud h-11"
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="profile-password"
                  className="font-mono text-sm uppercase tracking-[0.2em] text-secondary"
                >
                  nova_chave_acesso
                </Label>
                <span className="font-mono text-xs uppercase text-primary/85">
                  [opcional • 8-64 chars]
                </span>
              </div>
              <Input
                id="profile-password"
                type="password"
                autoComplete="new-password"
                placeholder="Deixe vazio para manter a atual"
                minLength={8}
                maxLength={64}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="ova-input-hud h-11"
              />
            </div>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 px-6 pt-0 pb-6 sm:flex-row sm:justify-between">
          <Button
            asChild
            variant="outline"
            className="w-full border-secondary/45 bg-secondary/8 font-mono uppercase tracking-[0.2em] text-secondary hover:bg-secondary/18 hover:text-secondary sm:w-auto"
          >
            <Link to={isAdminMaster && !viewAsStudent ? "/admin" : "/home"}>
              VOLTAR
            </Link>
          </Button>

          <Button
            form="edit-profile-form"
            type="submit"
            disabled={loading}
            className="ova-btn-cyber w-full font-mono text-base font-bold uppercase tracking-[0.18em] sm:w-auto"
          >
            {loading ? "SALVANDO..." : "ATUALIZAR_DADOS"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
