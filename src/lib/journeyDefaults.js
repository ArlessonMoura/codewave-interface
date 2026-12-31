export const DEFAULT_JOURNEY_RANKS = [
  {
    minPct: 0,
    code: "LVL.01",
    title: "CADETE_TERMINAL",
    hint: "Conexão neural iniciada. Conclua as primeiras disciplinas para acender o circuito.",
  },
  {
    minPct: 15,
    code: "LVL.02",
    title: "OPERADOR_DE_BASE",
    hint: "Base sólida em construção. Consistência no código destrava a próxima fase.",
  },
  {
    minPct: 40,
    code: "LVL.03",
    title: "PILOTO_DE_INTERFACE",
    hint: "Sistemas front-end ativos — hora de conectar estado, APIs e back-end.",
  },
  {
    minPct: 70,
    code: "LVL.04",
    title: "ENGENHEIRO_FULLSTACK",
    hint: "Reta final: consolidando back-end, banco de dados e projetos integrados.",
  },
  {
    minPct: 100,
    code: "LVL.05",
    title: "PILOTO_NEON_MASTER",
    hint: "Trilha 100% sincronizada. Excelência consolidada e pronto para o próximo desafio.",
  },
];

export const DEFAULT_JOURNEY = {
  id: "jrn-bootcamp-full-stack",
  slug: "bootcamp-full-stack",
  name: "Trilha Neon",
  subtitle: "Bootcamp Full Stack: do terminal ao deploy",
  description:
    "Trilha carro-chefe da Escola Code Wave: Fundamentos, Front-end, Back-end e Módulo Especial com aulas ao vivo no Google Meet e projetos práticos no GitHub.",
  badge_label: "CARRO-CHEFE",
  icon_name: "rocket",
  level_label: "Do zero ao Full Stack",
  monthly_price_cents: 17000,
  prerequisites: "Sem pré-requisitos — comece do terminal ao deploy.",
  ranks: DEFAULT_JOURNEY_RANKS,
  is_default: true,
  status: "published",
  order_index: 1,
};

const RANK_ACCENTS = [
  "text-amber-300 border-amber-400/55 bg-amber-500/12",
  "text-cyan-200 border-cyan-400/55 bg-cyan-500/12",
  "text-primary border-primary/65 bg-primary/14",
  "text-secondary border-secondary/65 bg-secondary/14",
  "text-[#c4ff00] border-[#c4ff00]/65 bg-[#c4ff00]/14",
];

export function normalizeJourneyRanks(ranks) {
  if (!Array.isArray(ranks) || ranks.length === 0) {
    return DEFAULT_JOURNEY_RANKS.map((r) => ({ ...r }));
  }
  const cleaned = ranks
    .filter((r) => r && String(r.title || "").trim())
    .map((r, idx) => ({
      minPct: Math.max(0, Math.min(100, Number(r.minPct ?? 0) || 0)),
      code:
        String(r.code || "").trim() ||
        `LVL.${String(idx + 1).padStart(2, "0")}`,
      title: String(r.title || "").trim(),
      hint: String(r.hint || "").trim(),
    }))
    .sort((a, b) => a.minPct - b.minPct);

  return cleaned.length > 0 ? cleaned : DEFAULT_JOURNEY_RANKS.map((r) => ({ ...r }));
}

export function resolveJourneyRank(ranks, pct = 0) {
  const list = normalizeJourneyRanks(ranks);
  let matchedIdx = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (pct >= list[i].minPct) {
      matchedIdx = i;
    }
  }
  const chosen = list[matchedIdx] ?? list[0];
  const accentIdx =
    list.length <= 1
      ? RANK_ACCENTS.length - 1
      : Math.round((matchedIdx / (list.length - 1)) * (RANK_ACCENTS.length - 1));

  return {
    ...chosen,
    accent: RANK_ACCENTS[accentIdx] ?? RANK_ACCENTS[0],
  };
}
