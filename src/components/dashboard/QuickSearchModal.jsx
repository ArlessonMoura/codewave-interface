import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useNavigate } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  History,
  Layers,
  Lock,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { buildTopicLessonSlug } from "@/lib/catalogConstants";
import { contentService } from "@/services/contentService";
import {
  getBookmarkedLessons,
  getLastVisitedLesson,
  STUDY_STATE_UPDATED_EVENT,
  toggleBookmarkedLesson,
} from "@/services/studyStateService";

function normalizeText(str = "") {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function buildSearchIndex(tracks, canAccessExtra) {
  const entries = [];

  tracks.forEach((track) => {
    const isLocked = Boolean(track.extra && !canAccessExtra);

    entries.push({
      id: `track::${track.slug}`,
      kind: "track",
      title: track.name,
      subtitle: `${track.block}${track.extra ? " • Módulo Extra" : ""}`,
      searchText: normalizeText(
        `${track.name} ${track.block} ${track.categoryLabel || ""}`
      ),
      to: `/trilha/${track.slug}`,
      locked: isLocked,
    });

    (track.modules ?? []).forEach((mod) => {
      if (!mod.topics || mod.topics.length === 0) {
        entries.push({
          id: `lesson::${track.slug}::${mod.id}-projeto`,
          kind: "lesson",
          title: mod.title,
          subtitle: `${track.name} // Projeto`,
          searchText: normalizeText(`${mod.title} ${track.name} projeto`),
          to: isLocked
            ? `/trilha/${track.slug}`
            : `/trilha/${track.slug}/aula/${mod.id}-projeto`,
          locked: isLocked,
        });
        return;
      }

      mod.topics.forEach((topicTitle, tIdx) => {
        const remoteLesson = mod.lessons?.[tIdx];
        const lessonSlug =
          remoteLesson?.slug || buildTopicLessonSlug(mod.id, tIdx);
        entries.push({
          id: `lesson::${track.slug}::${lessonSlug}`,
          kind: "lesson",
          title: topicTitle,
          subtitle: `${track.name} // ${mod.title}`,
          searchText: normalizeText(`${topicTitle} ${mod.title} ${track.name}`),
          to: isLocked
            ? `/trilha/${track.slug}`
            : `/trilha/${track.slug}/aula/${lessonSlug}`,
          locked: isLocked,
        });
      });
    });
  });

  return entries;
}

export function QuickSearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const { user, isAdminMaster, isDevPreview, accessState } = useAuth();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lastLesson, setLastLesson] = useState(() =>
    getLastVisitedLesson(user?.id)
  );
  const [bookmarks, setBookmarks] = useState(() =>
    getBookmarkedLessons(user?.id)
  );

  // Recarrega histórico e favoritos quando abre ou quando há atualização
  useEffect(() => {
    function syncStudyState() {
      setLastLesson(getLastVisitedLesson(user?.id));
      setBookmarks(getBookmarkedLessons(user?.id));
    }
    syncStudyState();
    window.addEventListener(STUDY_STATE_UPDATED_EVENT, syncStudyState);
    return () =>
      window.removeEventListener(STUDY_STATE_UPDATED_EVENT, syncStudyState);
  }, [user?.id, open]);

  // Carrega trilhas do cache SWR (0 queries extras no Supabase quando já carregado)
  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setQuery("");
        setSelectedIndex(0);
        setLoading(true);
      }
    });

    contentService
      .fetchTracks({ includeDrafts: isAdminMaster, isDevPreview })
      .then(({ tracks: loaded }) => {
        if (active) {
          setTracks(Array.isArray(loaded) ? loaded : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, isAdminMaster, isDevPreview]);

  const indexEntries = useMemo(
    () => buildSearchIndex(tracks, Boolean(accessState?.canAccessExtra)),
    [tracks, accessState?.canAccessExtra]
  );

  const normalizedQuery = normalizeText(query);

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    return indexEntries
      .filter((entry) => tokens.every((tok) => entry.searchText.includes(tok)))
      .slice(0, 24);
  }, [indexEntries, normalizedQuery]);

  const activeItems = useMemo(() => {
    if (normalizedQuery) return results;
    const quick = [];
    if (lastLesson) {
      quick.push({
        id: `resume::${lastLesson.trackSlug}::${lastLesson.lessonSlug}`,
        to: `/trilha/${lastLesson.trackSlug}/aula/${lastLesson.lessonSlug}`,
      });
    }
    bookmarks.forEach((bm) => {
      quick.push({
        id: `bm::${bm.key}`,
        to: `/trilha/${bm.trackSlug}/aula/${bm.lessonSlug}`,
      });
    });
    return quick;
  }, [normalizedQuery, results, lastLesson, bookmarks]);

  function handleSelectRoute(to) {
    onClose();
    navigate(to);
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (activeItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % activeItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (prev) => (prev - 1 + activeItems.length) % activeItems.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = activeItems[selectedIndex] ?? activeItems[0];
      if (target?.to) handleSelectRoute(target.to);
    }
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida de trilhas e aulas"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="ova-glass-panel ova-hud-frame flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-secondary/45 bg-[#090318]/96 shadow-[0_0_40px_rgba(0,245,255,0.22)]">
        <div className="ova-hazard-strip" aria-hidden="true" />

        {/* Campo de busca */}
        <div className="flex items-center gap-3 border-b border-secondary/25 px-4 py-3.5">
          <Search className="size-5 shrink-0 text-secondary" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Buscar aula, assunto ou disciplina (ex.: JWT, Flexbox, Sequelize)..."
            aria-label="Buscar aula, assunto ou disciplina"
            className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar busca rápida"
            className="rounded-md border border-secondary/30 p-1.5 text-muted-foreground hover:border-secondary hover:text-secondary"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Corpo de resultados */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {!normalizedQuery ? (
            <>
              {lastLesson && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 font-mono text-xs uppercase tracking-[0.18em] text-[#c4ff00]">
                    <History className="size-3.5" />
                    CONTINUAR_DE_ONDE_PAREI
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectRoute(
                        `/trilha/${lastLesson.trackSlug}/aula/${lastLesson.lessonSlug}`
                      )
                    }
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                      selectedIndex === 0
                        ? "border-[#c4ff00]/65 bg-[#c4ff00]/14"
                        : "border-secondary/25 bg-black/40 hover:border-[#c4ff00]/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm font-bold text-foreground">
                        {lastLesson.lessonTitle}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {lastLesson.trackName}
                        {lastLesson.moduleTitle
                          ? ` // ${lastLesson.moduleTitle}`
                          : ""}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-[#c4ff00]" />
                  </button>
                </div>
              )}

              {bookmarks.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-1 font-mono text-xs uppercase tracking-[0.18em] text-amber-300">
                    <Bookmark className="size-3.5" />
                    MARCADAS_PARA_REVISAR ({bookmarks.length})
                  </div>
                  <div className="space-y-1.5">
                    {bookmarks.map((bm, bmIdx) => {
                      const flatIdx = (lastLesson ? 1 : 0) + bmIdx;
                      return (
                        <div
                          key={bm.key}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
                            selectedIndex === flatIdx
                              ? "border-amber-400/65 bg-amber-500/15"
                              : "border-secondary/20 bg-black/35 hover:border-amber-400/45"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectRoute(
                                `/trilha/${bm.trackSlug}/aula/${bm.lessonSlug}`
                              )
                            }
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-sm font-medium text-foreground">
                              {bm.lessonTitle}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {bm.trackName}
                              {bm.moduleTitle ? ` // ${bm.moduleTitle}` : ""}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label={`Remover ${bm.lessonTitle} dos favoritos`}
                            onClick={() => toggleBookmarkedLesson(user?.id, bm)}
                            className="rounded p-1 text-muted-foreground hover:text-destructive"
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {!lastLesson && bookmarks.length === 0 && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Digite qualquer assunto (ex.:{" "}
                  <strong className="text-secondary">Flexbox</strong>,{" "}
                  <strong className="text-secondary">JWT</strong>,{" "}
                  <strong className="text-secondary">Sequelize</strong>) para
                  saltar direto para o resumo.
                </div>
              )}
            </>
          ) : loading && results.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs uppercase tracking-[0.18em] text-secondary">
              CARREGANDO_CATÁLOGO...
            </p>
          ) : results.length === 0 ? (
            <div className="py-8 text-center font-mono text-sm text-muted-foreground">
              NENHUM_ASSUNTO_ENCONTRADO_PARA &quot;{query}&quot;
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="px-1 font-mono text-xs uppercase tracking-[0.18em] text-secondary/85">
                RESULTADOS ({results.length})
              </div>
              {results.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectRoute(item.to)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    selectedIndex === idx
                      ? "border-secondary/65 bg-secondary/18"
                      : "border-secondary/20 bg-black/35 hover:border-secondary/45"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.kind === "track" ? (
                      <Layers className="size-4 shrink-0 text-primary" />
                    ) : (
                      <BookOpen className="size-4 shrink-0 text-secondary" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  {item.locked ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded border border-amber-400/45 bg-amber-500/12 px-2 py-0.5 font-mono text-[10px] uppercase text-amber-300">
                      <Lock className="size-3" />
                      EXTRA
                    </span>
                  ) : (
                    <ArrowRight className="size-4 shrink-0 text-secondary/80" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Rodapé de atalhos */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-secondary/20 bg-black/50 px-4 py-2 font-mono text-[11px] text-muted-foreground">
          <span>↑↓ navegar • Enter abrir • Esc fechar</span>
          <span>コマンド・サーチ // Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}

QuickSearchModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
