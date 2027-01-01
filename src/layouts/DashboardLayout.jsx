import { Outlet } from "react-router";
import { AlertTriangle, MessageCircle } from "lucide-react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { LiveClassBar } from "@/components/dashboard/LiveClassBar";
import { SiteHeader } from "@/components/dashboard/SiteHeader";
import { useAuth } from "@/context/AuthContext";
import { useBootTransition } from "@/lib/bootTransition";
import { COURSE_META } from "@/lib/catalogConstants";

export default function DashboardLayout() {
  const { isAdminMaster, accessState, multiAccess } = useAuth();
  const { phase } = useBootTransition();
  const isRevealing = phase === "revealing";

  // Soft Lock granular: lista cada trilha/pacote em atraso (dias 1..10)
  const softLockAlerts = !isAdminMaster
    ? (multiAccess?.softLockAlerts ?? [])
    : [];

  const fallbackSingleAlert =
    !isAdminMaster &&
    softLockAlerts.length === 0 &&
    (accessState?.softLockLevel === "notice" ||
      accessState?.softLockLevel === "warning")
      ? [
          {
            enrollment: { id: "primary" },
            journeyName: "sua trilha",
            bundleName: null,
            accessState,
          },
        ]
      : [];

  const activeAlerts =
    softLockAlerts.length > 0 ? softLockAlerts : fallbackSingleAlert;

  return (
    <SidebarProvider
      data-boot-reveal={isRevealing ? "true" : undefined}
      className="ova-stage has-data-[variant=inset]:bg-transparent"
      style={{
        "--sidebar-width": "21rem",
        "--header-height": "3.75rem",
      }}
    >
      {/* Camadas atmosféricas animadas (Synthwave 3D Grid + Orbs + CRT Scanlines) */}
      <div aria-hidden="true" className="ova-horizon-grid" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-orb ova-orb-amber" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      <SidebarInset className="ova-glass-inset z-10 overflow-hidden">
        <SiteHeader />
        <div className="ova-laser-line shrink-0" aria-hidden="true" />
        <LiveClassBar />

        {/* Régua Soft Lock granular por Trilha/Pacote (dias 1..7 aviso; dias 8..10 alerta regressivo) */}
        {activeAlerts.map((item) => {
          const isWarning = item.accessState.softLockLevel === "warning";
          const targetLabel = item.bundleName
            ? `${item.journeyName} (${item.bundleName})`
            : item.journeyName;
          const whatsappUrl = `https://wa.me/${COURSE_META.whatsappNumber}?text=${encodeURIComponent(
            `Olá! Vi o aviso de mensalidade pendente em ${targetLabel} na Code Wave e gostaria de regularizar.`
          )}`;

          return (
            <div
              key={item.enrollment.id}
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
                      <strong>Atenção ({targetLabel}):</strong> mensalidade em
                      atraso há{" "}
                      <strong>{item.accessState.daysOverdue} dias</strong>. O
                      acesso a esta trilha será suspenso em{" "}
                      <strong>
                        {item.accessState.daysRemainingBeforeBlock}{" "}
                        {item.accessState.daysRemainingBeforeBlock === 1
                          ? "dia"
                          : "dias"}
                      </strong>
                      .
                    </>
                  ) : (
                    <>
                      <strong>{targetLabel}:</strong> mensalidade pendente há{" "}
                      <strong>
                        {item.accessState.daysOverdue}{" "}
                        {item.accessState.daysOverdue === 1 ? "dia" : "dias"}
                      </strong>{" "}
                      (tolerância máxima de 10 dias).
                    </>
                  )}
                </span>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-current/35 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em] hover:bg-white/10"
              >
                <MessageCircle className="size-3.5" />
                REGULARIZAR
              </a>
            </div>
          );
        })}

        <div className="flex flex-1 flex-col">
          <div className="ova-boot-main @container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
            <Outlet />
          </div>
        </div>
      </SidebarInset>

      <AppSidebar side="right" variant="inset" className="z-20" />
    </SidebarProvider>
  );
}
