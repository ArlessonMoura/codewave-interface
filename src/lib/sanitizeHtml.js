import DOMPurify from "dompurify";

/**
 * Whitelist oficial de domínios confiáveis para incorporação de vídeos/sandboxes via <iframe>
 * (BR-025 / RNF-013 / ADR-010). Reutilizada tanto na leitura de aulas quanto no Studio Code Wave.
 */
export const ALLOWED_IFRAME_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "vimeo.com",
  "www.loom.com",
  "loom.com",
  "codepen.io",
  "codesandbox.io",
  "stackblitz.com",
  "www.figma.com",
  "figma.com",
  "docs.google.com",
  "drive.google.com",
];

export function isAllowedIframeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_IFRAME_HOSTS.includes(host);
  } catch {
    return false;
  }
}

/**
 * Converte links comuns de vídeo (YouTube, youtu.be, Vimeo, Loom) em URLs seguras de embed
 * e valida o resultado contra a whitelist oficial. Retorna null se não for confiável.
 */
export function normalizeEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "").trim();
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }

    if (
      (host === "youtube.com" || host === "www.youtube.com") &&
      parsed.pathname === "/watch"
    ) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }

    if (host === "vimeo.com" || host === "www.vimeo.com") {
      const id = parsed.pathname.replace("/", "").trim();
      return /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null;
    }

    if (
      (host === "loom.com" || host === "www.loom.com") &&
      parsed.pathname.startsWith("/share/")
    ) {
      const id = parsed.pathname.replace("/share/", "").split("/")[0];
      return id ? `https://www.loom.com/embed/${id}` : null;
    }

    return isAllowedIframeUrl(trimmed) ? trimmed : null;
  } catch {
    return null;
  }
}

let hooksRegistered = false;

function ensureHooksRegistered() {
  if (hooksRegistered || typeof window === "undefined") return;
  hooksRegistered = true;

  // Bloqueia qualquer <iframe> cujo src não pertença à whitelist HTTPS confiável
  DOMPurify.addHook("uponSanitizeElement", (node, data) => {
    if (data.tagName === "iframe") {
      const src = node.getAttribute?.("src") ?? "";
      if (!isAllowedIframeUrl(src)) {
        node.parentNode?.removeChild(node);
        return;
      }
      node.setAttribute("loading", "lazy");
      node.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      node.setAttribute(
        "sandbox",
        "allow-scripts allow-same-origin allow-presentation allow-popups"
      );
    }
  });

  // Garante rel="noopener noreferrer" em links externos
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") ?? "";
      if (/^https?:\/\//i.test(href)) {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer");
      }
    }
    if (node.tagName === "IMG") {
      node.setAttribute("loading", "lazy");
    }
  });
}

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "mark",
  "ul",
  "ol",
  "li",
  "a",
  "button",
  "img",
  "figure",
  "figcaption",
  "blockquote",
  "pre",
  "code",
  "span",
  "div",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "iframe",
];

const ALLOWED_ATTR = [
  "href",
  "target",
  "rel",
  "src",
  "alt",
  "title",
  "width",
  "height",
  "class",
  "loading",
  "allow",
  "allowfullscreen",
  "frameborder",
  "referrerpolicy",
  "sandbox",
  "type",
  "data-cw-block",
  "data-cw-form-id",
  "data-cw-form-type",
  "data-cw-form-payload",
  "data-cw-callout",
  "data-language",
];

/**
 * Sanitiza HTML de aulas contra XSS e iframes não confiáveis (RNF-013).
 * Jamais renderize HTML via dangerouslySetInnerHTML sem passar por esta função.
 */
export function sanitizeLessonHtml(dirtyHtml = "") {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";
  ensureHooksRegistered();

  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: ["script", "style", "object", "embed", "form", "input"],
    FORBID_ATTR: ["style", "onerror", "onload", "onclick", "onmouseover"],
  });
}
