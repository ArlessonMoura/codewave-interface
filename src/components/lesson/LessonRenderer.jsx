import { useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { InteractiveFormBlock } from "@/components/lesson/InteractiveFormBlock";
import { extractLessonOutline } from "@/lib/lessonOutline";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";

function splitHtmlAndFormBlocks(safeHtml) {
  if (!safeHtml || typeof window === "undefined") {
    return [{ type: "html", content: safeHtml }];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(safeHtml, "text/html");
  const segments = [];
  let htmlBuffer = "";

  Array.from(doc.body.childNodes).forEach((node, idx) => {
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      node.getAttribute("data-cw-block") === "form"
    ) {
      if (htmlBuffer.trim()) {
        segments.push({ type: "html", content: htmlBuffer, key: `h-${idx}` });
        htmlBuffer = "";
      }

      const formType = node.getAttribute("data-cw-form-type") || "quiz";
      const formId = node.getAttribute("data-cw-form-id") || `form-${idx}`;
      const rawPayload = node.getAttribute("data-cw-form-payload") || "{}";
      let payload;
      try {
        payload = JSON.parse(decodeURIComponent(rawPayload));
      } catch {
        payload = {};
      }
      segments.push({
        type: "form",
        key: `f-${formId}-${idx}`,
        formId,
        formType,
        payload,
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      htmlBuffer += node.outerHTML;
    } else if (node.textContent?.trim()) {
      htmlBuffer += node.textContent;
    }
  });

  if (htmlBuffer.trim()) {
    segments.push({ type: "html", content: htmlBuffer, key: "h-end" });
  }

  return segments;
}

/**
 * Renderizador canônico de aulas padronizadas (.cw-lesson-prose).
 * Passa obrigatoriamente por DOMPurify + whitelist de iframes (RNF-013),
 * adiciona âncoras em H2/H3 para o Índice da Aula, injeta botões de cópia rápida
 * em blocos <pre> e monta blocos interativos de formulário.
 */
export function LessonRenderer({
  html,
  className = "",
  trackSlug,
  moduleId,
  lessonId,
  previewOnly = false,
}) {
  const containerRef = useRef(null);
  const safeHtml = useMemo(() => sanitizeLessonHtml(html), [html]);
  const { htmlWithAnchors } = useMemo(
    () => extractLessonOutline(safeHtml),
    [safeHtml]
  );
  const segments = useMemo(
    () => splitHtmlAndFormBlocks(htmlWithAnchors),
    [htmlWithAnchors]
  );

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

      let resetTimer = null;

      const handleClick = async () => {
        const codeText =
          pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(codeText.trim());
          btn.dataset.copied = "true";
          btn.textContent = "COPIADO ✓";
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => {
            delete btn.dataset.copied;
            btn.textContent = "COPIAR";
          }, 1800);
        } catch {
          btn.textContent = "ERRO";
        }
      };

      btn.addEventListener("click", handleClick);
      pre.appendChild(btn);
      cleanups.push(() => {
        if (resetTimer) window.clearTimeout(resetTimer);
        btn.removeEventListener("click", handleClick);
        btn.remove();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [htmlWithAnchors]);

  return (
    <div ref={containerRef} className={`cw-lesson-prose ${className}`.trim()}>
      {segments.map((seg) =>
        seg.type === "form" ? (
          <InteractiveFormBlock
            key={seg.key}
            formId={seg.formId}
            formType={seg.formType}
            payload={seg.payload}
            trackSlug={trackSlug}
            moduleId={moduleId}
            lessonId={lessonId}
            previewOnly={previewOnly}
          />
        ) : (
          <div
            key={seg.key}
            // HTML sanitizado estritamente por DOMPurify + whitelist de iframes (RNF-013)
            dangerouslySetInnerHTML={{ __html: seg.content }}
          />
        )
      )}
    </div>
  );
}

LessonRenderer.propTypes = {
  html: PropTypes.string.isRequired,
  className: PropTypes.string,
  trackSlug: PropTypes.string,
  moduleId: PropTypes.string,
  lessonId: PropTypes.string,
  previewOnly: PropTypes.bool,
};
