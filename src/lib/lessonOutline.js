function slugifyHeading(text = "") {
  return (
    String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "secao"
  );
}

/**
 * Extrai títulos H2/H3 de um HTML já sanitizado por DOMPurify e injeta âncoras
 * determinísticas (`id="sec-..."`) para navegação rápida pelo Índice da Aula.
 */
export function extractLessonOutline(safeHtml = "") {
  if (!safeHtml || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return { htmlWithAnchors: safeHtml || "", headings: [] };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(safeHtml, "text/html");
  const headings = [];

  doc.body.querySelectorAll("h2, h3").forEach((el, idx) => {
    const text = (el.textContent || "").trim();
    if (!text) return;
    const id = `sec-${idx + 1}-${slugifyHeading(text)}`;
    el.setAttribute("id", id);
    headings.push({
      id,
      level: el.tagName.toLowerCase() === "h3" ? 3 : 2,
      text,
    });
  });

  return {
    htmlWithAnchors: doc.body.innerHTML,
    headings,
  };
}
