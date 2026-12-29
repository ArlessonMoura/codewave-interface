/**
 * Utilitário de grade semanal flexível de turmas + integração Google Calendar / iCalendar (.ics).
 * Suporta múltiplos dias da semana com horários de início e fim independentes por dia
 * e calcula automaticamente a carga horária semanal (`weekly_hours`).
 */

export const WEEKDAYS = [
  { code: "MON", rrule: "MO", short: "Seg", label: "Segunda-feira", jsDay: 1 },
  { code: "TUE", rrule: "TU", short: "Ter", label: "Terça-feira", jsDay: 2 },
  { code: "WED", rrule: "WE", short: "Qua", label: "Quarta-feira", jsDay: 3 },
  { code: "THU", rrule: "TH", short: "Qui", label: "Quinta-feira", jsDay: 4 },
  { code: "FRI", rrule: "FR", short: "Sex", label: "Sexta-feira", jsDay: 5 },
  { code: "SAT", rrule: "SA", short: "Sáb", label: "Sábado", jsDay: 6 },
  { code: "SUN", rrule: "SU", short: "Dom", label: "Domingo", jsDay: 0 },
];

const WEEKDAY_BY_CODE = new Map(WEEKDAYS.map((d) => [d.code, d]));
const WEEKDAY_ORDER = new Map(WEEKDAYS.map((d, idx) => [d.code, idx]));

export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function calculateSlotDurationHours(start, end) {
  const startMin = parseTimeToMinutes(start);
  const endMin = parseTimeToMinutes(end);
  if (startMin === null || endMin === null || endMin <= startMin) return 0;
  return Number(((endMin - startMin) / 60).toFixed(2));
}

export function normalizeSchedule(schedule = []) {
  if (!Array.isArray(schedule)) return [];
  const seen = new Set();
  return schedule
    .filter((slot) => slot && WEEKDAY_BY_CODE.has(slot.day) && !seen.has(slot.day))
    .map((slot) => {
      seen.add(slot.day);
      return {
        day: slot.day,
        start: String(slot.start || "19:00").slice(0, 5),
        end: String(slot.end || "21:00").slice(0, 5),
      };
    })
    .sort(
      (a, b) => (WEEKDAY_ORDER.get(a.day) ?? 9) - (WEEKDAY_ORDER.get(b.day) ?? 9)
    );
}

export function calculateWeeklyHours(schedule = []) {
  const total = normalizeSchedule(schedule).reduce(
    (acc, slot) => acc + calculateSlotDurationHours(slot.start, slot.end),
    0
  );
  return Number(total.toFixed(1));
}

export function formatDurationLabel(hours) {
  const num = Number(hours) || 0;
  if (num <= 0) return "0h";
  const whole = Math.floor(num);
  const mins = Math.round((num - whole) * 60);
  if (mins === 0) return `${whole}h`;
  return `${whole}h${String(mins).padStart(2, "0")}`;
}

/**
 * Agrupa dias que possuem o mesmo horário de início e fim.
 * Ex.: Ter 19:00–21:00 e Qui 19:00–21:00 -> 1 grupo (RRULE único no Google Calendar).
 * Ex.: Ter 19:00–21:00 e Sáb 09:00–12:00 -> 2 grupos independentes.
 */
export function groupScheduleByTime(schedule = []) {
  const normalized = normalizeSchedule(schedule);
  const groups = new Map();

  normalized.forEach((slot) => {
    const key = `${slot.start}-${slot.end}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        start: slot.start,
        end: slot.end,
        days: [],
      });
    }
    groups.get(key).days.push(slot.day);
  });

  return Array.from(groups.values());
}

export function formatScheduleSummary(schedule = []) {
  const groups = groupScheduleByTime(schedule);
  if (groups.length === 0) return "Horário não definido";

  return groups
    .map((g) => {
      const dayLabels = g.days.map(
        (code) => WEEKDAY_BY_CODE.get(code)?.short ?? code
      );
      const joinedDays =
        dayLabels.length > 1
          ? `${dayLabels.slice(0, -1).join(", ")} e ${dayLabels[dayLabels.length - 1]}`
          : dayLabels[0];
      return `${joinedDays} (${g.start}–${g.end})`;
    })
    .join(" • ");
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatLocalDateTimeStamp(dateObj, timeStr) {
  const [hh = "19", mm = "00"] = String(timeStr || "19:00").split(":");
  return `${dateObj.getFullYear()}${pad2(dateObj.getMonth() + 1)}${pad2(
    dateObj.getDate()
  )}T${pad2(Number(hh))}${pad2(Number(mm))}00`;
}

function findFirstOccurrenceDate(baseDateStr, dayCodes = []) {
  const base = baseDateStr
    ? new Date(`${baseDateStr}T12:00:00`)
    : new Date();
  const safeBase = Number.isNaN(base.getTime()) ? new Date() : base;
  const targetJsDays = new Set(
    dayCodes.map((c) => WEEKDAY_BY_CODE.get(c)?.jsDay).filter((v) => v !== undefined)
  );
  if (targetJsDays.size === 0) return safeBase;

  const probe = new Date(
    safeBase.getFullYear(),
    safeBase.getMonth(),
    safeBase.getDate(),
    12,
    0,
    0
  );
  for (let offset = 0; offset < 7; offset += 1) {
    if (targetJsDays.has(probe.getDay())) return probe;
    probe.setDate(probe.getDate() + 1);
  }
  return safeBase;
}

function computeUntilStamp(cohort, firstOccurrence) {
  let endDate = null;
  if (cohort.ends_at) {
    const parsed = new Date(`${cohort.ends_at}T23:59:59`);
    if (!Number.isNaN(parsed.getTime())) endDate = parsed;
  } else {
    const months = Math.max(1, Number(cohort.min_duration_months || 10));
    endDate = new Date(
      firstOccurrence.getFullYear(),
      firstOccurrence.getMonth() + months,
      firstOccurrence.getDate(),
      23,
      59,
      59
    );
  }
  if (!endDate) return "";
  return `${endDate.getFullYear()}${pad2(endDate.getMonth() + 1)}${pad2(
    endDate.getDate()
  )}T235959Z`;
}

/**
 * Gera URLs diretas do Google Calendar (1 por grupo de horário distinto)
 * já com recorrência semanal (`RRULE:FREQ=WEEKLY;BYDAY=...`), fuso e link do Meet.
 */
export function buildGoogleCalendarLinks(cohort) {
  const groups = groupScheduleByTime(cohort?.class_schedule ?? []);
  const timezone = cohort?.timezone || "America/Sao_Paulo";

  return groups.map((group) => {
    const firstDate = findFirstOccurrenceDate(cohort?.starts_at, group.days);
    const startStamp = formatLocalDateTimeStamp(firstDate, group.start);
    const endStamp = formatLocalDateTimeStamp(firstDate, group.end);
    const byDay = group.days
      .map((code) => WEEKDAY_BY_CODE.get(code)?.rrule)
      .filter(Boolean)
      .join(",");
    const until = computeUntilStamp(cohort, firstDate);
    const rrule = `RRULE:FREQ=WEEKLY;BYDAY=${byDay}${until ? `;UNTIL=${until}` : ""}`;

    const dayShorts = group.days
      .map((c) => WEEKDAY_BY_CODE.get(c)?.short ?? c)
      .join("/");

    const detailsLines = [
      `Aula ao vivo — ${cohort?.name || cohort?.code || "Turma Trilha Neon"}`,
      `Código da turma: ${cohort?.code || "—"}`,
      `Grade semanal: ${formatScheduleSummary(cohort?.class_schedule)}`,
      `Carga semanal: ${cohort?.weekly_hours ?? calculateWeeklyHours(cohort?.class_schedule)}h/semana`,
    ];
    if (cohort?.meeting_url) {
      detailsLines.push(`Sala Google Meet: ${cohort.meeting_url}`);
    }

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `[Trilha Neon] ${cohort?.code || "Turma"} — ${cohort?.name || "Aula ao Vivo"}`,
      dates: `${startStamp}/${endStamp}`,
      ctz: timezone,
      recur: rrule,
      location: cohort?.meeting_url || "Google Meet — Trilha Neon",
      details: detailsLines.join("\n"),
    });

    return {
      key: group.key,
      label: `${dayShorts} (${group.start}–${group.end})`,
      url: `https://calendar.google.com/calendar/render?${params.toString()}`,
    };
  });
}

function escapeIcsText(text = "") {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Gera um único arquivo iCalendar (.ics RFC 5545) contendo TODOS os dias e horários
 * da turma (inclusive quando cada dia tem horário diferente), pronto para importar em
 * 1 clique no Google Calendar, Apple Calendar ou Outlook.
 */
export function buildCohortIcs(cohort) {
  const groups = groupScheduleByTime(cohort?.class_schedule ?? []);
  const timezone = cohort?.timezone || "America/Sao_Paulo";
  const nowStamp = `${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CodeWave Interface//Trilha Neon v2.0//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`Trilha Neon — ${cohort?.code || "Turma"}`)}`,
    `X-WR-TIMEZONE:${timezone}`,
  ];

  groups.forEach((group, idx) => {
    const firstDate = findFirstOccurrenceDate(cohort?.starts_at, group.days);
    const dtStart = formatLocalDateTimeStamp(firstDate, group.start);
    const dtEnd = formatLocalDateTimeStamp(firstDate, group.end);
    const byDay = group.days
      .map((code) => WEEKDAY_BY_CODE.get(code)?.rrule)
      .filter(Boolean)
      .join(",");
    const until = computeUntilStamp(cohort, firstDate);
    const rrule = `FREQ=WEEKLY;BYDAY=${byDay}${until ? `;UNTIL=${until}` : ""}`;

    const summary = `[Trilha Neon] ${cohort?.code || "Turma"} — ${cohort?.name || "Aula ao Vivo"}`;
    const description = [
      `Turma: ${cohort?.name || cohort?.code || "Trilha Neon"}`,
      `Grade: ${formatScheduleSummary(cohort?.class_schedule)}`,
      cohort?.meeting_url ? `Google Meet: ${cohort.meeting_url}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    lines.push("BEGIN:VEVENT");
    lines.push(
      `UID:${(cohort?.id || cohort?.code || "cohort").replace(/[^a-zA-Z0-9-]/g, "")}-${idx}@trilhaneon.codewave`
    );
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART;TZID=${timezone}:${dtStart}`);
    lines.push(`DTEND;TZID=${timezone}:${dtEnd}`);
    lines.push(`RRULE:${rrule}`);
    lines.push(`SUMMARY:${escapeIcsText(summary)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
    lines.push(
      `LOCATION:${escapeIcsText(cohort?.meeting_url || "Google Meet — Trilha Neon")}`
    );
    lines.push("END:VEVENT");
  });

  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

/**
 * Calcula a próxima ocorrência da aula ao vivo a partir da grade semanal da turma.
 * Detecta também se a aula está acontecendo AGORA (ou começa em até 15 minutos).
 */
export function getNextClassOccurrence(schedule = [], now = new Date()) {
  const normalized = normalizeSchedule(schedule);
  if (normalized.length === 0) return null;

  const refNow = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const nowMinutes = refNow.getHours() * 60 + refNow.getMinutes();

  const slotsByJsDay = new Map();
  normalized.forEach((slot) => {
    const info = WEEKDAY_BY_CODE.get(slot.day);
    if (info) {
      slotsByJsDay.set(info.jsDay, { ...slot, info });
    }
  });

  for (let offset = 0; offset <= 7; offset += 1) {
    const probe = new Date(
      refNow.getFullYear(),
      refNow.getMonth(),
      refNow.getDate() + offset,
      12,
      0,
      0
    );
    const match = slotsByJsDay.get(probe.getDay());
    if (!match) continue;

    const startMin = parseTimeToMinutes(match.start);
    const endMin = parseTimeToMinutes(match.end);
    if (startMin === null || endMin === null) continue;

    // Se for hoje e a aula já terminou, pula para a próxima ocorrência
    if (offset === 0 && nowMinutes > endMin) continue;

    const isToday = offset === 0;
    const isTomorrow = offset === 1;
    const isLiveNow = isToday && nowMinutes >= startMin - 15 && nowMinutes <= endMin;
    const isStartingSoon = isToday && nowMinutes >= startMin - 15 && nowMinutes < startMin;

    const dd = pad2(probe.getDate());
    const mm = pad2(probe.getMonth() + 1);
    const dateLabel = isToday
      ? "Hoje"
      : isTomorrow
        ? "Amanhã"
        : `${match.info.short}, ${dd}/${mm}`;

    return {
      day: match.day,
      dayShort: match.info.short,
      dayLabel: match.info.label,
      start: match.start,
      end: match.end,
      date: probe,
      dateLabel,
      isToday,
      isTomorrow,
      isLiveNow,
      isStartingSoon,
    };
  }

  return null;
}

export function downloadCohortIcs(cohort) {
  const icsContent = buildCohortIcs(cohort);
  const blob = new Blob([icsContent], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = String(cohort?.code || "turma")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  link.href = url;
  link.download = `${slug}-google-calendar.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
