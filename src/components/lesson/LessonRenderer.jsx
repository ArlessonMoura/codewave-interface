import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";

/**
 * Renderizador canônico de aulas padronizadas (.cw-lesson-prose).
 * Passa obrigatoriamente por DOMPurify + whitelist de iframes (RNF-013)
 * e injeta botões de cópia rápida nos blocos de código (<pre>).
 */
export function LessonRenderer({ html, className = "" }) {
  const containerRef = useRef(null);
  const safeHtml = useMemo(() => sanitizeLessonHtml(html), [html]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const cleanups = [];
    const preBlocks = root.querySelectorAll("pre");

    preBlocks.forEach((pre) => {
      if (pre.querySelector(".cw-copy-code-btn")) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cw-copy-code-btn";
      btn.textContent = "COPIAR";
      btn.setAttribute("aria-label", "Copiar bloco de código");

      const handleClick = async () => {
        const codeText = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(codeText.trim());
          btn.textContent = "COPIADO!";
          window.setTimeout(() => {
            btn.textContent = "COPIAR";
          }, 1600);
        } catch {
          btn.textContent = "ERRO";
        }
      };

      btn.addEventListener("click", handleClick);
      pre.appendChild(btn);
      cleanups.push(() => {
        btn.removeEventListener("click", handleClick);
        btn.remove();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [safeHtml]);

  return (
    <div
      ref={containerRef}
      className={`cw-lesson-prose ${className}`.trim()}
      // HTML sanitizado estritamente por DOMPurify + whitelist de iframes (RNF-013)
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}

LessonRenderer.propTypes = {
  html: PropTypes.string.isRequired,
  className: PropTypes.string,
};
