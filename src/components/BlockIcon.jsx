import PropTypes from "prop-types";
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

/**
 * Renderiza o ícone de um bloco de trilhas:
 * - Se houver `iconUrl` customizado (SVG/WebP/PNG), exibe a imagem;
 * - Caso contrário, renderiza o ícone vetorial Lucide escolhido (`iconName`).
 */
export function BlockIcon({ iconName, iconUrl, className = "size-4" }) {
  if (iconUrl) {
    return (
      <img
        src={iconUrl}
        alt=""
        aria-hidden="true"
        className={`${className} shrink-0 object-contain`}
      />
    );
  }

  switch (iconName) {
    case "book-open":
      return <BookOpen className={className} aria-hidden="true" />;
    case "code-2":
      return <Code2 className={className} aria-hidden="true" />;
    case "server":
      return <Server className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "terminal":
      return <Terminal className={className} aria-hidden="true" />;
    case "database":
      return <Database className={className} aria-hidden="true" />;
    case "cloud":
      return <Cloud className={className} aria-hidden="true" />;
    case "cpu":
      return <Cpu className={className} aria-hidden="true" />;
    case "globe":
      return <Globe className={className} aria-hidden="true" />;
    case "rocket":
      return <Rocket className={className} aria-hidden="true" />;
    case "shield":
      return <Shield className={className} aria-hidden="true" />;
    case "smartphone":
      return <Smartphone className={className} aria-hidden="true" />;
    case "wrench":
      return <Wrench className={className} aria-hidden="true" />;
    case "git-branch":
      return <GitBranch className={className} aria-hidden="true" />;
    case "blocks":
      return <Blocks className={className} aria-hidden="true" />;
    case "bot":
      return <Bot className={className} aria-hidden="true" />;
    case "palette":
      return <Palette className={className} aria-hidden="true" />;
    case "braces":
      return <Braces className={className} aria-hidden="true" />;
    case "flask-conical":
      return <FlaskConical className={className} aria-hidden="true" />;
    case "layers":
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}

BlockIcon.propTypes = {
  iconName: PropTypes.string,
  iconUrl: PropTypes.string,
  className: PropTypes.string,
};
