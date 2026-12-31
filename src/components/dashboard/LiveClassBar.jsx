import { useMemo } from "react";
import { CalendarDays, Download, Radio, Video } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  buildGoogleCalendarLinks,
  downloadCohortIcs,
  formatScheduleSummary,
  getNextClassOccurrence,
} from "@/lib/cohortSchedule";

/**
 * Faixa compacta HUD no topo do dashboard do estudante com:
 * - Próxima aula ao vivo calculada automaticamente da grade da turma
 * - Botão direto para a sala do Google Meet
 * - Exportação universal .ics (Apple Calendar, Outlook, Samsung, Google) + atalho Google opcional
 * Não exige conta Gmail do estudante.
 */
export function LiveClassBar() {
  const { cohort } = useAuth();

  const hasSchedule =
    Array.isArray(cohort?.class_schedule) && cohort.class_schedule.length > 0;
  const hasMeet = Boolean(cohort?.meeting_url?.trim());

  const nextClass = useMemo(
    () => (hasSchedule ? getNextClassOccurrence(cohort.class_schedule) : null),
    [cohort, hasSchedule]
  );

  const scheduleSummary = useMemo(
    () => (hasSchedule ? formatScheduleSummary(cohort.class_schedule) : ""),
    [cohort, hasSchedule]
  );

  const googleLinks = useMemo(
    () => (hasSchedule ? buildGoogleCalendarLinks(cohort) : []),
    [cohort, hasSchedule]
  );

  if (!cohort || (!hasSchedule && !hasMeet)) {
    return null;
  }

  function handleDownloadIcs() {
    downloadCohortIcs(cohort);
    toast.success("AGENDA_ICS_BAIXADA — ABRA_NO_SEU_CALENDÁRIO");
  }

  const isLive = Boolean(nextClass?.isLiveNow);

  return (
    <div
      role="region"
      aria-label="Próxima aula ao vivo da turma"
      className={`flex flex-wrap items-center justify-between gap-2.5 border-b px-4 py-2 text-xs backdrop-blur-md lg:px-6 ${
        isLive
          ? "border-[#c4ff00]/45 bg-[#c4ff00]/10 text-foreground"
          : "border-secondary/20 bg-black/35 text-foreground/90"
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] ${
            isLive ? "text-[#c4ff00]" : "text-secondary"
          }`}
        >
          <Radio className={`size-3.5 ${isLive ? "animate-pulse" : ""}`} />
          <span>
            {isLive
              ? nextClass?.isStartingSoon
                ? "COMEÇA_EM_BREVE"
                : "AULA_AO_VIVO"
              : "PRÓXIMA_AULA"}
          </span>
          <span className="hidden opacity-75 sm:inline">// ライブ</span>
        </span>

        {nextClass ? (
          <span className="font-mono text-xs text-foreground">
            <strong>
              {nextClass.dateLabel} • {nextClass.start}–{nextClass.end}
            </strong>
          </span>
        ) : (
          <span className="font-mono text-xs text-foreground">
            {cohort.name || cohort.code}
          </span>
        )}

        {cohort.code && (
          <span className="hidden rounded border border-secondary/30 bg-secondary/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary sm:inline-block">
            {cohort.code}
          </span>
        )}

        {scheduleSummary && (
          <span
            title={`Grade semanal: ${scheduleSummary}`}
            className="hidden text-xs text-muted-foreground xl:inline"
          >
            ({scheduleSummary})
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {hasMeet && (
          <a
            href={cohort.meeting_url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] transition-colors ${
              isLive
                ? "border-[#c4ff00]/75 bg-[#c4ff00]/20 text-[#c4ff00] shadow-[0_0_14px_rgba(196,255,0,0.28)] hover:bg-[#c4ff00]/30"
                : "border-secondary/50 bg-secondary/12 text-secondary hover:bg-secondary/22"
            }`}
          >
            <Video className="size-3.5" />
            ENTRAR_NO_MEET
          </a>
        )}

        {hasSchedule && (
          <button
            type="button"
            onClick={handleDownloadIcs}
            title="Arquivo universal .ics (Apple Calendar, Outlook, Samsung, Google)"
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-secondary/35 bg-black/45 px-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-foreground/90 transition-colors hover:border-secondary hover:text-secondary"
          >
            <Download className="size-3" />
            AGENDA (.ICS)
          </button>
        )}

        {googleLinks.length === 1 ? (
          <a
            href={googleLinks[0].url}
            target="_blank"
            rel="noopener noreferrer"
            title="Opcional: abrir direto no Google Agenda"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20"
          >
            <CalendarDays className="size-3" />
            GOOGLE
          </a>
        ) : (
          googleLinks.map((link) => (
            <a
              key={link.key}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`Adicionar ${link.label} no Google Agenda`}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20"
            >
              <CalendarDays className="size-3" />
              GOOGLE {link.label}
            </a>
          ))
        )}
      </div>
    </div>
  );
}
