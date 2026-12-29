/**
 * Gera um prompt de alta precisão para colar em qualquer IA (Gemini, Claude, ChatGPT etc.)
 * e obter na 1ª tentativa um ícone SVG 100% fiel ao padrão Vaporwave/OVA da Trilha Neon.
 *
 * Por que o bloco (Fundamentos / Front-end / Back-end / Especial) NÃO entra como regra de cor?
 * Porque forçar cor por bloco conflita com a cor icônica real da tecnologia (ex.: PostgreSQL
 * e Sequelize são Back-end, mas sua identidade é azul/ciano/violeta — não verde-lima).
 */
export function buildTrackSvgPrompt({ name = "" } = {}) {
  const techName = name.trim() || "[NOME_DA_TECNOLOGIA]";
  const slug =
    techName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "tecnologia";
  const searchQuery = encodeURIComponent(techName);

  return `Você é um designer especialista em SVG técnico e identidade Cyberpunk / Vaporwave / Anime OVA (anos 80-90) da plataforma CodeWave — Trilha Neon.

TAREFA:
Gerar o ícone SVG definitivo da tecnologia "${techName}" pronto para uso em card escuro de vidro (glassmorphism).

REGRA DE OURO ANTI-DISTORÇÃO (LEIA ANTES DE ESCREVER QUALQUER <path>):
- NUNCA tente desenhar de memória/olhômetro logos ou mascotes oficiais complexos inventando curvas Bézier (ex.: baleia do Docker, elefante do PostgreSQL, cobras do Python, cubos isométricos, mascotes etc.). Isso sempre gera aberrações geométricas.
- MODO 1 (OBRIGATÓRIO para tecnologias com logo oficial):
  1. Se houver um código colado na seção "SVG OFICIAL BASE" no final deste prompt, PRESERVE 100% dos <path> oficiais intactos — apenas reposicione e escale com <g transform="translate(X Y) scale(S)"> para ocupar 96px a 108px centralizados dentro de viewBox="0 0 128 128" (margem de 10px a 16px em todos os lados) e reestilize com nossos <linearGradient> neon.
  2. Se "SVG OFICIAL BASE" estiver vazio e você tiver acesso à web, busque o SVG oficial exato em Devicon (devicon.dev) ou Simple Icons (simpleicons.org) e reestilize os <path> originais sem alterá-los.
  3. Se "SVG OFICIAL BASE" estiver vazio, você NÃO tiver acesso à web e "${techName}" possuir um logo/mascote complexo que não seja geometria trivial, NÃO improvise um desenho deformado: responda em 2 linhas pedindo para o usuário copiar o SVG bruto em https://simpleicons.org/?q=${searchQuery} ou https://devicon.dev/ e colar aqui.
- MODO 2 (somente para cards conceituais sem marca oficial, ex.: "Fundamentos", "Algoritmos", ou logos puramente geométricos simples):
  Use apenas formas limpas e simétricas (<rect>, <circle>, <ellipse>, <polygon> ou <path> com poucos vértices exatos).

PALETA E ADAPTAÇÃO CROMÁTICA (SEMPRE RESPEITE A COR REAL DA MARCA):
Converta a cor original da marca "${techName}" para o equivalente neon Trilha Neon usando <linearGradient> em <defs> com gradientUnits="objectBoundingBox" (x1="0%" y1="0%" x2="100%" y2="100%") — assim o gradiente se ajusta automaticamente a qualquer viewBox original:
- Marca Azul / Ciano (ex.: Docker, TypeScript, Go, Postgres, Kubernetes, React): #00f5ff -> #38bdf8 -> #818cf8 (ou #a855f7)
- Marca Verde (ex.: Node.js, MongoDB, Vue, Spring, Supabase): #c4ff00 -> #22c55e -> #00f5ff
- Marca Laranja / Vermelho (ex.: HTML5, Git, Rust, Redis, Java, Angular, NestJS): #ff9e00 -> #ff6b2b -> #ff1493
- Marca Amarelo / Dourado (ex.: JavaScript, Vite, AWS seta, Python acento): #fde047 -> #f59e0b -> #ff6b2b
- Marca Roxo / Violeta / Rosa (ex.: Bootstrap, PHP, GraphQL, Sass, C#): #c084fc -> #8b5cf6 -> #ff14c8
- Marca Preta / Branca / Monocromática (ex.: Express, Next.js, GitHub, Vercel, Prisma, Bash): #f4feff -> #00f5ff -> #ff14c8
- Logos 3D ou multicamadas (ex.: Sequelize, Python, Figma): crie 2 ou 3 gradientes separando face iluminada (topo), face média (esquerda) e face profunda (direita), podendo usar stroke="#00f5ff" stroke-opacity="0.24" stroke-width="0.7" para nitidez das arestas.

ESPECIFICAÇÕES TÉCNICAS E ACABAMENTO OVA/GLASSMORPHISM:
1. Tag raiz obrigatória: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
2. Fundo 100% TRANSPARENTE (nunca coloque quadrado ou fundo opaco — o card já tem vidro escuro).
3. Placa de vidro opcional:
   - Se o logo for monocromático, fino ou tipográfico (ex.: Express, Next.js, Vercel, GitHub), adicione atrás um círculo ou silhueta translúcida sutil (fill-opacity entre 0.08 e 0.22 + stroke neon stroke-opacity="0.65" stroke-width="2.6").
   - Se o logo já tiver volume/corpo fechado (ex.: PostgreSQL, Sequelize, Docker, Python), aplique os gradientes neon diretamente nos <path> sem adicionar molduras extras.
4. Proibido: <image>, <filter> pesado, fontes externas, CSS externo ou animações. Mantenha limpo e leve.

EXEMPLO REAL APROVADO DO PROJETO (SIGA EXATAMENTE ESTE NÍVEL E ESTRUTURA):
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
  <defs>
    <linearGradient id="brandNeon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c4ff00"/>
      <stop offset="52%" stop-color="#22c55e"/>
      <stop offset="100%" stop-color="#00f5ff"/>
    </linearGradient>
    <linearGradient id="glassPlate" x1="64" y1="12" x2="64" y2="116" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#22c55e" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#00f5ff" stop-opacity="0.07"/>
    </linearGradient>
  </defs>
  <!-- Silhueta de vidro opcional atrás do vetor oficial -->
  <path d="M64 12L108 37.5V88.5L64 114L20 88.5V37.5L64 12Z" fill="url(#glassPlate)"/>
  <!-- Vetor oficial 24x24 (Simple Icons) centralizado em 128x128: translate(10 10) scale(4.5) -->
  <g transform="translate(10 10) scale(4.5)">
    <path d="...PATH_OFICIAL_INTACTO..." fill="url(#brandNeon)"/>
  </g>
</svg>

SAÍDA ESPERADA:
Se puder gerar com 100% de fidelidade geométrica, responda APENAS com o código completo do arquivo SVG (começando em <svg e terminando em </svg>), pronto para salvar como "${slug}.svg" e subir no Studio.

=== SVG OFICIAL BASE (OPCIONAL — MAS GARANTE 100% DE ACERTO NA 1ª TENTATIVA) ===
Copie o SVG oficial em https://simpleicons.org/?q=${searchQuery} ou https://devicon.dev/ e cole abaixo antes de enviar:
[COLE_AQUI_O_SVG_OFICIAL_OU_DEIXE_VAZIO]`;
}
