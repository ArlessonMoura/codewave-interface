import { useCallback, useEffect, useState } from "react";
import { Copy, KeyRound, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/services/adminService";

export default function AdminInvitesPage() {
  const { isDevPreview } = useAuth();
  const [invites, setInvites] = useState([]);
  const [cohorts, setCohorts] = useState([]);
  const [count, setCount] = useState(5);
  const [cohortId, setCohortId] = useState("");
  const [targetRole, setTargetRole] = useState("student");
  const [expiresInDays, setExpiresInDays] = useState(14);
  const [generating, setGenerating] = useState(false);

  const reload = useCallback(async () => {
    const data = await adminService.loadInvites({ isDevPreview });
    setInvites(data.invites);
    setCohorts(data.cohorts.filter((c) => !c.deleted_at));
  }, [isDevPreview]);

  useEffect(() => {
    let active = true;
    adminService.loadInvites({ isDevPreview }).then((data) => {
      if (!active) return;
      setInvites(data.invites);
      setCohorts(data.cohorts.filter((c) => !c.deleted_at));
    });
    return () => {
      active = false;
    };
  }, [isDevPreview]);

  async function handleGenerate(e) {
    e.preventDefault();
    setGenerating(true);
    try {
      const selectedCohort = cohorts.find((c) => c.id === cohortId);
      const created = await adminService.generateInviteBatch({
        isDevPreview,
        count,
        cohortId: cohortId || null,
        cohortCode: selectedCohort?.code ?? "Geral",
        targetRole,
        expiresInDays,
      });
      await reload();
      toast.success(`${created.length}_CHAVE(S)_DE_CONVITE_GERADAS`);
    } catch {
      toast.error("ERRO_AO_GERAR_CONVITES");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy(text, label = "CHAVE_COPIADA") {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      toast.error("NÃO_FOI_POSSÍVEL_COPIAR");
    }
  }

  async function handleRevoke(inviteId) {
    await adminService.deleteInvite({ isDevPreview, inviteId });
    await reload();
    toast.success("CONVITE_REVOGADO");
  }

  const availableKeys = invites.filter((i) => !i.is_used);

  return (
    <div className="space-y-6">
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="space-y-1 px-6 pt-5 pb-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-secondary/85">
            <span className="ova-led size-1.5 text-secondary" />
            <span>GOV.04 // キー発行 // TOKENS_DE_CONVITE</span>
          </div>
          <h1 className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            CHAVES_DE_CONVITE
          </h1>
          <CardDescription className="text-sm text-foreground/80">
            Emita e gerencie chaves seguras de entrada vinculadas às turmas e
            papéis da escola Code Wave.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Gerador Unitário / Lote */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />
        <CardHeader className="px-6 pt-5 pb-3">
          <CardTitle className="font-mono text-xl tracking-wider text-secondary">
            GERAR_CONVITES_EM_LOTE
          </CardTitle>
          <CardDescription className="text-xs">
            Gere de 1 a 30 chaves criptograficamente seguras vinculadas a uma
            turma e com prazo de validade opcional.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <form
            onSubmit={handleGenerate}
            className="grid grid-cols-1 gap-4 sm:grid-cols-4"
          >
            <div className="grid gap-2">
              <Label
                htmlFor="invite-count"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                quantidade (1–30)
              </Label>
              <Input
                id="invite-count"
                type="number"
                min="1"
                max="30"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground"
              />
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="invite-cohort"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                turma_vinculada
              </Label>
              <select
                id="invite-cohort"
                value={cohortId}
                onChange={(e) => setCohortId(e.target.value)}
                className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground"
              >
                <option value="">Sem turma fixa (Geral)</option>
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="invite-role"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                perfil_destino
              </Label>
              <select
                id="invite-role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground"
              >
                <option value="student">Estudante</option>
                <option value="admin_master">Adm Master</option>
              </select>
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="invite-expires"
                className="font-mono text-sm uppercase tracking-[0.14em] text-secondary"
              >
                validade (dias, 0 = sem)
              </Label>
              <Input
                id="invite-expires"
                type="number"
                min="0"
                max="365"
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-4">
              {availableKeys.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    handleCopy(
                      availableKeys.map((k) => k.key).join("\n"),
                      `${availableKeys.length}_CHAVES_DISPONÍVEIS_COPIADAS`
                    )
                  }
                  className="border-secondary/40 bg-secondary/10 font-mono text-xs uppercase text-secondary"
                >
                  <Copy className="size-3.5" />
                  COPIAR_TODAS_DISPONÍVEIS ({availableKeys.length})
                </Button>
              ) : (
                <span />
              )}

              <Button
                type="submit"
                disabled={generating}
                className="ova-btn-cyber font-mono text-xs uppercase tracking-[0.18em]"
              >
                <Plus className="size-3.5" />
                {generating ? "GERANDO..." : "GERAR_CHAVES"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Lista de Chaves Emitidas */}
      <Card className="ova-glass-panel ova-hud-frame overflow-hidden rounded-2xl p-0">
        <CardContent className="divide-y divide-secondary/15 p-0">
          {invites.map((inv) => (
            <div
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="size-4 text-secondary" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold tracking-[0.2em] text-foreground">
                      {inv.key}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        inv.is_used
                          ? "border-muted bg-muted/20 font-mono text-[10px] text-muted-foreground"
                          : "border-[#c4ff00]/55 bg-[#c4ff00]/12 font-mono text-[10px] text-[#c4ff00]"
                      }
                    >
                      {inv.is_used ? "USADA" : "DISPONÍVEL"}
                    </Badge>
                    {inv.target_role === "admin_master" && (
                      <Badge
                        variant="outline"
                        className="border-amber-400/55 bg-amber-500/12 font-mono text-[10px] text-amber-300"
                      >
                        ADM_MASTER
                      </Badge>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    Turma: {inv.cohort_code || "Geral"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {!inv.is_used && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleCopy(inv.key)}
                    className="min-h-11 border-secondary/45 bg-secondary/12 px-4 font-mono text-xs font-bold uppercase text-secondary"
                  >
                    <Copy className="size-4" />
                    COPIAR
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleRevoke(inv.id)}
                  className="min-h-11 px-4 font-mono text-xs font-bold uppercase text-red-300 hover:bg-destructive/15"
                >
                  <Trash2 className="size-4" />
                  REVOGAR
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
