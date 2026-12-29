export const COURSE_META = {
  title: "Bootcamp Full Stack: do terminal ao deploy",
  sourceUrl: "https://bootcampjs.netlify.app/",
  minDurationMonths: 10,
  weeklyHoursMin: 4,
  baseMonthlyFeeBrl: 170,
  referralBatchSize: 2,
  referralDiscountBrl: 20,
  cohortIdealSize: 20,
  cohortMaxSize: 30,
  extraModuleNote:
    "Módulo extra: pode ser adquirido separadamente por alunos que concluíram o bootcamp principal. Não faz parte do bootcamp principal nem da duração mínima de 10 meses.",
};

export const TECH_CATEGORIES = [
  { id: "all", label: "Visão Geral" },
  { id: "fundamentos", label: "Fundamentos" },
  { id: "frontend", label: "Front-end" },
  { id: "backend", label: "Back-end" },
  { id: "especial", label: "Especial (Extra)" },
];

export function getTechnologyChecklistIds(tech) {
  if (!tech?.modules) return [];
  return tech.modules.flatMap((mod) =>
    mod.topics.length > 0
      ? mod.topics.map((_, idx) => `${mod.id}::topic-${idx}`)
      : [`${mod.id}::project`]
  );
}

export function countTechnologyTopics(tech) {
  return getTechnologyChecklistIds(tech).length;
}

export function buildTopicLessonSlug(modId, topicIdx) {
  return `${modId}-topico-${topicIdx + 1}`;
}
