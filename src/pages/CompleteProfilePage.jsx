import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { LogOut, Search, ShieldAlert, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { Badge } from "@/components/ui/badge";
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
import {
  formatCep,
  formatCpf,
  formatPhoneBr,
  isValidCpf,
  lookupAddressByCep,
  onlyDigits,
} from "@/lib/cepLookup";
import {
  calculateAge,
  isMinorFromBirthDate,
  profileService,
} from "@/services/profileService";

export default function CompleteProfilePage() {
  const navigate = useNavigate();
  const {
    user,
    profile,
    isAdminMaster,
    isDevPreview,
    refreshProfile,
    signOut,
  } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(formatPhoneBr(profile?.phone ?? ""));
  const [hasWhatsapp, setHasWhatsapp] = useState(
    profile?.has_whatsapp ?? true
  );
  const [birthDate, setBirthDate] = useState(profile?.birth_date ?? "");

  const [cep, setCep] = useState(formatCep(profile?.address_cep ?? ""));
  const [street, setStreet] = useState(profile?.address_street ?? "");
  const [number, setNumber] = useState(profile?.address_number ?? "");
  const [complement, setComplement] = useState(
    profile?.address_complement ?? ""
  );
  const [neighborhood, setNeighborhood] = useState(
    profile?.address_neighborhood ?? ""
  );
  const [city, setCity] = useState(profile?.address_city ?? "");
  const [stateUf, setStateUf] = useState(profile?.address_state ?? "");

  const [wasReferred, setWasReferred] = useState(
    Boolean(profile?.was_referred)
  );
  const [referredByName, setReferredByName] = useState(
    profile?.referred_by_name ?? ""
  );

  // Bloco obrigatório para menores de 18 anos (BR-020 / LGPD Art. 14)
  const [guardianName, setGuardianName] = useState("");
  const [guardianCpf, setGuardianCpf] = useState("");
  const [relationship, setRelationship] = useState("Mãe");
  const [guardianWhatsapp, setGuardianWhatsapp] = useState("");
  const [guardianConsentAccepted, setGuardianConsentAccepted] = useState(false);

  const [searchingCep, setSearchingCep] = useState(false);
  const [saving, setSaving] = useState(false);

  if (isAdminMaster) {
    return <Navigate to="/admin" replace />;
  }

  const age = calculateAge(birthDate);
  const isMinor = isMinorFromBirthDate(birthDate);

  async function handleCepLookup(rawCepValue) {
    const digits = onlyDigits(rawCepValue);
    if (digits.length !== 8) {
      toast.info("INFORME_UM_CEP_COM_8_DÍGITOS");
      return;
    }

    setSearchingCep(true);
    try {
      const found = await lookupAddressByCep(digits);
      if (!found) {
        toast.warning("CEP_NÃO_ENCONTRADO — PREENCHA_MANUALMENTE");
        return;
      }
      setStreet(found.street || street);
      setNeighborhood(found.neighborhood || neighborhood);
      setCity(found.city || city);
      setStateUf(found.state || stateUf);
      toast.success("ENDEREÇO_PREENCHIDO_PELO_CEP");
    } finally {
      setSearchingCep(false);
    }
  }

  function handleCepChange(value) {
    const formatted = formatCep(value);
    setCep(formatted);
    if (onlyDigits(formatted).length === 8) {
      handleCepLookup(formatted);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (onlyDigits(phone).length < 10) {
      toast.error("INFORME_UM_CELULAR_VÁLIDO_COM_DDD");
      return;
    }
    if (onlyDigits(cep).length !== 8) {
      toast.error("INFORME_UM_CEP_VÁLIDO_COM_8_DÍGITOS");
      return;
    }
    if (age === null || age < 10 || age > 110) {
      toast.error("INFORME_UMA_DATA_DE_NASCIMENTO_VÁLIDA");
      return;
    }

    if (isMinor) {
      if (!guardianName.trim()) {
        toast.error("INFORME_O_NOME_DO_RESPONSÁVEL_LEGAL");
        return;
      }
      if (!isValidCpf(guardianCpf)) {
        toast.error("CPF_DO_RESPONSÁVEL_INVÁLIDO");
        return;
      }
      if (onlyDigits(guardianWhatsapp).length < 10) {
        toast.error("INFORME_O_WHATSAPP_DO_RESPONSÁVEL");
        return;
      }
      if (!guardianConsentAccepted) {
        toast.error("ACEITE_O_TERMO_DO_RESPONSÁVEL_LEGAL_PARA_PROSSEGUIR");
        return;
      }
    }

    if (import.meta.env.DEV && isDevPreview) {
      toast.success("ONBOARDING_VALIDADO [MODO_PREVIEW_DEV]");
      navigate("/home", { replace: true });
      return;
    }

    setSaving(true);
    try {
      await profileService.saveStudentOnboarding(user.id, {
        profileData: {
          email: user.email,
          full_name: fullName.trim(),
          phone: phone.trim(),
          has_whatsapp: hasWhatsapp,
          birth_date: birthDate,
          address_cep: cep.trim(),
          address_street: street.trim(),
          address_number: number.trim(),
          address_complement: complement.trim() || null,
          address_neighborhood: neighborhood.trim(),
          address_city: city.trim(),
          address_state: stateUf.trim().toUpperCase(),
          was_referred: wasReferred,
          referred_by_name: wasReferred ? referredByName.trim() || null : null,
        },
        guardianData: isMinor
          ? {
              guardian_name: guardianName.trim(),
              guardian_cpf: onlyDigits(guardianCpf),
              relationship: relationship.trim(),
              guardian_whatsapp: guardianWhatsapp.trim(),
              evidence_metadata: {
                accepted_on_route: "/completar-perfil",
                user_agent:
                  typeof navigator !== "undefined" ? navigator.userAgent : "",
              },
            }
          : null,
      });

      await refreshProfile();
      toast.success("PERFIL_COMPLETO_COM_SUCESSO");
      navigate("/home", { replace: true });
    } catch {
      toast.error("NÃO_FOI_POSSÍVEL_SALVAR_O_PERFIL");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="ova-stage flex min-h-screen items-center justify-center px-4 py-8">
      <div className="ova-horizon-grid" aria-hidden="true" />
      <div className="ova-crt-overlay" aria-hidden="true" />

      <Card className="ova-glass-panel ova-hud-frame relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl p-0">
        <div className="ova-hazard-strip" aria-hidden="true" />

        <CardHeader className="space-y-2 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.24em] text-secondary">
              <UserCheck className="size-4" />
              ONB.01 // CADASTRO_COMPLETO_DO_ESTUDANTE
            </span>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-destructive"
            >
              <LogOut className="size-3.5" />
              SAIR
            </Button>
          </div>

          <CardTitle className="ova-chromatic-title ova-cursor font-mono text-3xl font-bold tracking-[0.12em] sm:text-4xl">
            COMPLETAR_PERFIL
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Preencha seus dados obrigatórios para liberar o catálogo da Trilha
            Neon. Todos os dados pessoais são protegidos sob sigilo e LGPD.
          </CardDescription>
        </CardHeader>

        <div className="ova-laser-line opacity-80" aria-hidden="true" />

        <CardContent className="p-6">
          <form
            id="onboarding-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Seção 1: Identificação e Contato */}
            <div className="space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
                01 // DADOS_PESSOAIS_E_CONTATO
              </h2>

              <AvatarUploader compact />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-full-name"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    nome_completo *
                  </Label>
                  <Input
                    id="onb-full-name"
                    required
                    maxLength={120}
                    placeholder="Seu nome completo"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2">
                  <Label
                    htmlFor="onb-phone"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    celular_com_ddd *
                  </Label>
                  <Input
                    id="onb-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    maxLength={15}
                    placeholder="(81) 99999-9999"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneBr(e.target.value))}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label
                      htmlFor="onb-birth"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                    >
                      data_de_nascimento *
                    </Label>
                    {age !== null && (
                      <Badge
                        variant="outline"
                        className={
                          isMinor
                            ? "border-amber-400/55 bg-amber-500/12 font-mono text-[10px] text-amber-300"
                            : "border-secondary/45 bg-secondary/10 font-mono text-[10px] text-secondary"
                        }
                      >
                        {age} anos {isMinor ? "// menor" : ""}
                      </Badge>
                    )}
                  </div>
                  <Input
                    id="onb-birth"
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>
              </div>

              <label
                htmlFor="onb-has-whatsapp"
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-secondary/25 bg-black/25 px-3.5 py-2.5 text-sm text-foreground"
              >
                <input
                  id="onb-has-whatsapp"
                  type="checkbox"
                  checked={hasWhatsapp}
                  onChange={(e) => setHasWhatsapp(e.target.checked)}
                  className="size-4 accent-[#00f5ff]"
                />
                <span>Este número de celular possui WhatsApp ativo</span>
              </label>
            </div>

            {/* Seção 2: Endereço Completo com Busca por CEP */}
            <div className="space-y-4 border-t border-secondary/20 pt-5">
              <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-secondary">
                02 // ENDEREÇO_COMPLETO
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-6">
                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-cep"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    cep *
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="onb-cep"
                      required
                      maxLength={9}
                      inputMode="numeric"
                      placeholder="00000-000"
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      className="ova-input-hud h-11"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={searchingCep}
                      onClick={() => handleCepLookup(cep)}
                      aria-label="Buscar endereço pelo CEP"
                      className="h-11 w-11 shrink-0 border-secondary/40 bg-secondary/10 text-secondary hover:bg-secondary/20"
                    >
                      <Search className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-2 sm:col-span-4">
                  <Label
                    htmlFor="onb-street"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    logradouro *
                  </Label>
                  <Input
                    id="onb-street"
                    required
                    maxLength={140}
                    placeholder="Rua, Avenida, Travessa..."
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-number"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    número *
                  </Label>
                  <Input
                    id="onb-number"
                    required
                    maxLength={20}
                    placeholder="Ex.: 123 ou S/N"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-complement"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    complemento
                  </Label>
                  <Input
                    id="onb-complement"
                    maxLength={80}
                    placeholder="Apto, Bloco..."
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-neighborhood"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    bairro *
                  </Label>
                  <Input
                    id="onb-neighborhood"
                    required
                    maxLength={80}
                    placeholder="Bairro"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-4">
                  <Label
                    htmlFor="onb-city"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    cidade *
                  </Label>
                  <Input
                    id="onb-city"
                    required
                    maxLength={80}
                    placeholder="Cidade"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <Label
                    htmlFor="onb-state"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    uf *
                  </Label>
                  <Input
                    id="onb-state"
                    required
                    maxLength={2}
                    placeholder="PE"
                    value={stateUf}
                    onChange={(e) =>
                      setStateUf(e.target.value.toUpperCase().slice(0, 2))
                    }
                    className="ova-input-hud h-11 uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Seção 3: Indicação (BR-022) */}
            <div className="space-y-3 border-t border-secondary/20 pt-5">
              <label
                htmlFor="onb-referred"
                className="flex cursor-pointer items-center gap-3 text-sm text-foreground"
              >
                <input
                  id="onb-referred"
                  type="checkbox"
                  checked={wasReferred}
                  onChange={(e) => setWasReferred(e.target.checked)}
                  className="size-4 accent-[#00f5ff]"
                />
                <span>Fui indicado(a) por outro estudante do Bootcamp</span>
              </label>

              {wasReferred && (
                <div className="grid gap-2">
                  <Label
                    htmlFor="onb-referrer-name"
                    className="font-mono text-xs uppercase tracking-[0.18em] text-secondary"
                  >
                    nome_de_quem_indicou
                  </Label>
                  <Input
                    id="onb-referrer-name"
                    maxLength={120}
                    placeholder="Nome completo do estudante que indicou você"
                    value={referredByName}
                    onChange={(e) => setReferredByName(e.target.value)}
                    className="ova-input-hud h-11"
                  />
                </div>
              )}
            </div>

            {/* Seção 4 Condicional: Legalização de Menor de Idade (< 18 anos — BR-020) */}
            {isMinor && (
              <div className="space-y-4 rounded-xl border border-amber-400/50 bg-amber-500/8 p-5">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="mt-0.5 size-5 shrink-0 text-amber-300" />
                  <div className="space-y-1">
                    <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-amber-300">
                      03 // AUTORIZAÇÃO_DE_RESPONSÁVEL_LEGAL (MENOR DE 18 ANOS)
                    </h2>
                    <p className="text-xs leading-relaxed text-amber-100/90">
                      Para conformidade jurídica e LGPD (Art. 14), a matrícula
                      de estudantes menores de 18 anos requer identificação e
                      ciência do responsável legal. A coordenação poderá
                      confirmar esta autorização via WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="grid gap-2 sm:col-span-2">
                    <Label
                      htmlFor="onb-guardian-name"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-amber-200"
                    >
                      nome_do_responsável_legal *
                    </Label>
                    <Input
                      id="onb-guardian-name"
                      required={isMinor}
                      maxLength={120}
                      placeholder="Nome completo do pai, mãe ou tutor legal"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      className="ova-input-hud h-11"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="onb-guardian-cpf"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-amber-200"
                    >
                      cpf_do_responsável *
                    </Label>
                    <Input
                      id="onb-guardian-cpf"
                      required={isMinor}
                      inputMode="numeric"
                      maxLength={14}
                      placeholder="000.000.000-00"
                      value={guardianCpf}
                      onChange={(e) =>
                        setGuardianCpf(formatCpf(e.target.value))
                      }
                      className="ova-input-hud h-11"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="onb-guardian-rel"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-amber-200"
                    >
                      parentesco *
                    </Label>
                    <select
                      id="onb-guardian-rel"
                      required={isMinor}
                      value={relationship}
                      onChange={(e) => setRelationship(e.target.value)}
                      className="ova-input-hud h-11 rounded-lg px-3 text-base text-foreground"
                    >
                      <option value="Mãe">Mãe</option>
                      <option value="Pai">Pai</option>
                      <option value="Tutor legal">Tutor legal</option>
                      <option value="Outro responsável">
                        Outro responsável
                      </option>
                    </select>
                  </div>

                  <div className="grid gap-2 sm:col-span-2">
                    <Label
                      htmlFor="onb-guardian-wa"
                      className="font-mono text-xs uppercase tracking-[0.18em] text-amber-200"
                    >
                      whatsapp_do_responsável *
                    </Label>
                    <Input
                      id="onb-guardian-wa"
                      type="tel"
                      inputMode="tel"
                      required={isMinor}
                      maxLength={15}
                      placeholder="(81) 99999-9999"
                      value={guardianWhatsapp}
                      onChange={(e) =>
                        setGuardianWhatsapp(formatPhoneBr(e.target.value))
                      }
                      className="ova-input-hud h-11"
                    />
                  </div>
                </div>

                <label
                  htmlFor="onb-guardian-consent"
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-amber-400/35 bg-black/35 p-3 text-xs leading-relaxed text-amber-100"
                >
                  <input
                    id="onb-guardian-consent"
                    type="checkbox"
                    required={isMinor}
                    checked={guardianConsentAccepted}
                    onChange={(e) =>
                      setGuardianConsentAccepted(e.target.checked)
                    }
                    className="mt-0.5 size-4 shrink-0 accent-[#ff9e00]"
                  />
                  <span>
                    Declaro, na qualidade de responsável legal pelo estudante
                    menor de 18 anos acima identificado, ciência e autorização
                    expressa para sua contratação, participação no Bootcamp Full
                    Stack (Trilha Neon) e tratamento dos dados pessoais
                    estritamente necessários à execução educacional (LGPD Art.
                    14).
                  </span>
                </label>
              </div>
            )}
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 border-t border-secondary/20 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-xs text-muted-foreground">
            * Campos obrigatórios (BR-019 / BR-020)
          </span>

          <Button
            form="onboarding-form"
            type="submit"
            disabled={saving}
            className="ova-btn-cyber h-11 w-full px-6 font-mono text-sm font-bold uppercase tracking-[0.2em] sm:w-auto"
          >
            {saving ? "SALVANDO_PERFIL..." : "CONFIRMAR_E_ACESSAR_TRILHA"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
