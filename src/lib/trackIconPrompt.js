const BLOCK_PALETTE_HINTS = {
  Fundamentos:
    "ciano neon (#00f5ff), violeta (#a855f7) e acentos em âmbar (#ff9e00) ou branco gelo (#f4feff)",
  "Front-end":
    "ciano neon (#00f5ff), azul elétrico (#38bdf8) e rosa vaporwave (#ff14c8)",
  "Back-end":
    "verde-lima neon (#c4ff00), ciano neon (#00f5ff) e violeta (#a855f7)",
  Especial:
    "ciano neon (#00f5ff), rosa vaporwave (#ff14c8), violeta (#a855f7) e detalhe dourado/âmbar (#ff9e00)",
};

/**
 * Gera um prompt completo e pronto para colar em qualquer IA (Gemini, Claude, ChatGPT etc.)
 * para criar um ícone SVG 100% coerente com o Design System Vaporwave/OVA da Trilha Neon.
 */
export function buildTrackSvgPrompt({ name = "", block = "Fundamentos" } = {}) {
  const techName = name.trim() || "[NOME_DA_TECNOLOGIA]";
  const paletteHint =
    BLOCK_PALETTE_HINTS[block] ?? BLOCK_PALETTE_HINTS.Fundamentos;

  return `Crie um ícone vetorial SVG de altíssima qualidade representando a tecnologia "${techName}" (bloco "${block}") para um card da plataforma educacional CodeWave — Trilha Neon, com estética Cyberpunk / Vaporwave / Anime OVA anos 80-90.

REQUISITOS TÉCNICOS OBRIGATÓRIOS:
1. Formato: SVG puro e autocontido, usando obrigatoriamente viewBox="0 0 128 128" e fill="none" na tag <svg>.
2. Fundo 100% TRANSPARENTE: NÃO crie retângulo ou círculo sólido de fundo (o card da plataforma já possui vidro escuro e halo radial).
3. Enquadramento: ícone centralizado ocupando cerca de 72% a 80% da área (margem segura de ~14px em todos os lados), legível tanto em 96x96px (card) quanto em 16x16px (explorador).
4. Paleta oficial Trilha Neon (use linearGradient em <defs>):
   - Cores prioritárias para o bloco "${block}": ${paletteHint}.
   - Cores complementares da marca: #00f5ff (ciano), #ff14c8 (rosa neon), #a855f7 (violeta), #c4ff00 (lima), #ff9e00 (âmbar), #f4feff (branco gelo).
5. Estilo visual dos traços e preenchimentos:
   - Silhueta fiel e imediatamente reconhecível do símbolo/mascote oficial de "${techName}" (geometria limpa, sem poluição visual).
   - Contornos nítidos com stroke-width entre 3 e 4, stroke-linecap="round" e stroke-linejoin="round", usando gradientes neon.
   - Preenchimentos internos sutis estilo glassmorphism/holograma (fill-opacity entre 0.10 e 0.30) para profundidade sem pesar.
6. Restrições de limpeza e performance:
   - NÃO use imagens raster (<image>), fontes externas, CSS externo, animações pesadas ou filtros <filter> complexos.
   - Evite texto, exceto se letras fizerem parte icônica do logotipo oficial (como JS, TS, SQL, AWS).
   - Mantenha o arquivo leve (idealmente abaixo de 5 KB).

SAÍDA ESPERADA:
Responda APENAS com o código completo do arquivo SVG (começando em <svg e terminando em </svg>), pronto para salvar como "${techName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "tecnologia"}.svg" e fazer upload no Studio.`;
}
