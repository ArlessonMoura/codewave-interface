import { Outlet } from "react-router";
import { AlertTriangle, MessageCircle } from "lucide-react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { CohortMissionsBanner } from "@/components/dashboard/CohortMissionsBanner";
import { LiveClassBar } from "@/components/dashboard/LiveClassBar";
import { SiteHeader } from "@/components/dashboard/SiteHeader";
import { useAuth } from "@/context/AuthContext";

const WHATSAPP_BILLING_URL =
  "https://wa.me/5581998909050?text=" +
  encodeURIComponent(
    "Olá! Vi o aviso de mensalidade pendente na Trilha Neon e gostaria de regularizar."
  );

export default function DashboardLayout() {
  const { isAdminMaster, accessState } = useAuth();
  const showSoftLock =
    !isAdminMaster &&
    (accessState?.softLockLevel === "notice" ||
      accessState?.softLockLevel === "warning");
  const isWarning = accessState?.softLockLevel === "warning";

  return (
    <SidebarProvider
      className="ova-stage has-data-[variant=inset]:bg-transparent"
      style={{
        "--sidebar-width": "16.5rem",
        "--header-height": "3.75rem",
      }}
    >
      {/* Camadas atmosféricas animadas (Synthwave 3D Grid + Orbs + CRT Scanlines) */}
      <div aria-hidden="true" className="ova-horizon-grid" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-orb ova-orb-amber" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      <AppSidebar variant="inset" className="z-20" />

      <SidebarInset className="ova-glass-inset z-10 overflow-hidden">
        <SiteHeader />
        <div className="ova-laser-line shrink-0" aria-hidden="true" />
        <LiveClassBar />
        <CohortMissionsBanner />

        {/* Régua Soft Lock de inadimplência (dias 1..7 aviso discreto; dias 8..10 alerta regressivo) */}
        {showSoftLock && (
          <div
            role="status"
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs lg:px-6 ${
              isWarning
                ? "border-destructive/55 bg-destructive/15 text-red-100"
                : "border-amber-400/40 bg-amber-500/10 text-amber-100"
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle
                className={`size-4 shrink-0 ${
                  isWarning ? "text-destructive" : "text-amber-300"
                }`}
              />
              <span>
                {isWarning ? (
                  <>
                    <strong>Atenção:</strong> mensalidade em atraso há{" "}
                    <strong>{accessState.daysOverdue} dias</strong>. Seu acesso
                    será suspenso em{" "}
                    <strong>
                      {accessState.daysRemainingBeforeBlock}{" "}
                      {accessState.daysRemainingBeforeBlock === 1
                        ? "dia"
                        : "dias"}
                    </strong>
                    .
                  </>
                ) : (
                  <>
                    Mensalidade pendente há{" "}
                    <strong>
                      {accessState.daysOverdue}{" "}
                      {accessState.daysOverdue === 1 ? "dia" : "dias"}
                    </strong>{" "}
                    (tolerância máxima de 10 dias).
                  </>
                )}
              </span>
            </div>

            <a
              href={WHATSAPP_BILLING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-current/35 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] hover:bg-white/10"
            >
              <MessageCircle className="size-3.5" />
              REGULARIZAR
            </a>
          </div>
        )}

        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
