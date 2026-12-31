export const COURSE_META = {
  schoolName: "Code Wave",
  flagshipJourney: "Trilha Neon",
  title: "Trilha Neon — Bootcamp Full Stack: do terminal ao deploy",
  sourceUrl: "https://bootcampjs.netlify.app/",
  whatsappNumber: "5581998909050",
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
