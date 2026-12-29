import {
  Blocks,
  BookOpen,
  Bot,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  FlaskConical,
  GitBranch,
  Globe,
  Layers,
  Palette,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";

export const BLOCK_ICON_OPTIONS = [
  { key: "book-open", label: "Livro", icon: BookOpen },
  { key: "code-2", label: "Código", icon: Code2 },
  { key: "server", label: "Servidor", icon: Server },
  { key: "sparkles", label: "Especial", icon: Sparkles },
  { key: "terminal", label: "Terminal", icon: Terminal },
  { key: "database", label: "Banco de Dados", icon: Database },
  { key: "cloud", label: "Nuvem / Cloud", icon: Cloud },
  { key: "cpu", label: "Arquitetura / CPU", icon: Cpu },
  { key: "globe", label: "Web / Redes", icon: Globe },
  { key: "layers", label: "Camadas", icon: Layers },
  { key: "rocket", label: "Deploy / Projeto", icon: Rocket },
  { key: "shield", label: "Segurança", icon: Shield },
  { key: "smartphone", label: "Mobile", icon: Smartphone },
  { key: "wrench", label: "Ferramentas", icon: Wrench },
  { key: "git-branch", label: "Git / Versionamento", icon: GitBranch },
  { key: "blocks", label: "Blocos / Módulos", icon: Blocks },
  { key: "bot", label: "IA / Automação", icon: Bot },
  { key: "palette", label: "Design / UI", icon: Palette },
  { key: "braces", label: "Lógica / API", icon: Braces },
  { key: "flask-conical", label: "Testes / Lab", icon: FlaskConical },
];

const ICON_MAP = Object.fromEntries(
  BLOCK_ICON_OPTIONS.map((item) => [item.key, item.icon])
);

export function getBlockIconComponent(iconName) {
  return ICON_MAP[iconName] ?? Layers;
}

export const DEFAULT_TRACK_BLOCKS = [
  {
    id: "blk-fundamentos",
    slug: "fundamentos",
    name: "Fundamentos",
    label: "Fundamentos",
    icon_name: "book-open",
    icon_url: "",
    is_extra: false,
    order_index: 1,
  },
  {
    id: "blk-frontend",
    slug: "frontend",
    name: "Front-end",
    label: "Front-end",
    icon_name: "code-2",
    icon_url: "",
    is_extra: false,
    order_index: 2,
  },
  {
    id: "blk-backend",
    slug: "backend",
    name: "Back-end",
    label: "Back-end",
    icon_name: "server",
    icon_url: "",
    is_extra: false,
    order_index: 3,
  },
  {
    id: "blk-especial",
    slug: "especial",
    name: "Especial",
    label: "Especial (Extra)",
    icon_name: "sparkles",
    icon_url: "",
    is_extra: true,
    order_index: 4,
  },
];
