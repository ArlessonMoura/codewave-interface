import { DEFAULT_TRACK_BLOCKS } from "@/lib/blockIcons";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  readLocalStudioBlocks,
  readLocalStudioTree,
} from "@/services/studioService";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos (SWR leve protegendo Egress Free)

const tracksCache = new Map();
const trackDetailCache = new Map();
const lessonHtmlCache = new Map();
const blocksCache = new Map();

export const CATALOG_UPDATED_EVENT = "codewave:catalog-updated";

export function invalidateContentCache() {
  tracksCache.clear();
  trackDetailCache.clear();
  lessonHtmlCache.clear();
  blocksCache.clear();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CATALOG_UPDATED_EVENT));
  }
}

function getFresh(cache, key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setFresh(cache, key, value) {
  cache.set(key, { value, ts: Date.now() });
}

function normalizeBlock(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    label: row.label || row.name,
    icon_name: row.icon_name || "layers",
    icon_url: row.icon_url || "",
    is_extra: Boolean(row.is_extra),
    order_index: row.order_index ?? 0,
  };
}

function normalizeStudioLocalTrack(trk, includeDrafts) {
  return {
    dbId: trk.id,
    slug: trk.slug,
    name: trk.name,
    blockId: trk.blockId || null,
    block: trk.block,
    extra: Boolean(trk.extra),
    category: trk.category,
    categoryLabel: trk.categoryLabel,
    img: trk.img,
    status: trk.status,
    modules: (trk.modules ?? [])
      .filter((m) => includeDrafts || m.status !== "draft")
      .map((m) => {
        const lessons = (m.lessons ?? []).filter(
          (l) => includeDrafts || l.status !== "draft"
        );
        return {
          id: m.slug || m.id,
          dbId: m.id,
          title: m.title,
          meta: m.meta || undefined,
          tag: m.tag || undefined,
          desc: m.desc || undefined,
          project: m.project || null,
          topics: lessons.map((l) => l.title),
          lessons,
        };
      }),
  };
}

function normalizeRemoteTrack(row, includeDrafts) {
  const modules = Array.isArray(row.modules)
    ? [...row.modules]
        .filter(
          (mod) =>
            !mod.deleted_at && (includeDrafts || mod.status === "published")
        )
        .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        .map((mod) => {
          const lessons = Array.isArray(mod.lessons)
            ? [...mod.lessons]
                .filter(
                  (lesson) =>
                    !lesson.deleted_at &&
                    (includeDrafts || lesson.status === "published")
                )
                .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
            : [];

          return {
            id: mod.slug || mod.id,
            dbId: mod.id,
            title: mod.title,
            meta: mod.meta ?? undefined,
            tag: mod.tag ?? undefined,
            desc: mod.description ?? undefined,
            project: mod.project_prompt ?? null,
            topics: lessons.map((lesson) => lesson.title),
            lessons,
          };
        })
    : [];

  return {
    dbId: row.id,
    slug: row.slug,
    name: row.name,
    blockId: row.block_id || null,
    block: row.block,
    extra: Boolean(row.is_extra),
    category: row.category,
    categoryLabel: row.category_label,
    img: row.icon_url || "",
    status: row.status,
    modules,
  };
}

async function getLocalFallbackTracks(includeDrafts) {
  const studioTree = readLocalStudioTree();
  if (studioTree) {
    return studioTree
      .filter((t) => includeDrafts || t.status !== "draft")
      .map((t) => normalizeStudioLocalTrack(t, includeDrafts));
  }
  // Carregado dinamicamente só em PREVIEW_DEV/offline (fora do bundle de produção)
  const { TECHNOLOGIES } = await import("@/data/technologies");
  return TECHNOLOGIES;
}

/**
 * Serviço de catálogo e conteúdo (BR-024 / P0 Egress Optimization):
 * - Em produção/Supabase real, lê 100% do banco (blocos + trilhas) sem baixar `content_html` na listagem.
 * - `content_html` é carregado sob demanda apenas na aula aberta (`fetchLessonContent`).
 * - Cache em memória (TTL 5 min) invalidado automaticamente ao salvar no Studio.
 */
export const contentService = {
  getCachedBlocks() {
    const remote = getFresh(blocksCache, "blocks");
    if (remote) return remote;
    return readLocalStudioBlocks() ?? DEFAULT_TRACK_BLOCKS;
  },

  async fetchBlocks({ isDevPreview = false, force = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const localBlocks = (readLocalStudioBlocks() ?? DEFAULT_TRACK_BLOCKS)
        .map(normalizeBlock)
        .sort((a, b) => a.order_index - b.order_index);
      setFresh(blocksCache, "blocks", localBlocks);
      return { blocks: localBlocks, source: "local" };
    }

    if (!force) {
      const cached = getFresh(blocksCache, "blocks");
      if (cached) return { blocks: cached, source: "supabase" };
    }

    const { data, error } = await supabase
      .from("track_blocks")
      .select(
        "id, slug, name, label, icon_name, icon_url, is_extra, order_index"
      )
      .is("deleted_at", null)
      .order("order_index", { ascending: true });

    if (error) {
      throw error;
    }

    const normalized = (data ?? []).map(normalizeBlock);
    setFresh(blocksCache, "blocks", normalized);
    return { blocks: normalized, source: "supabase" };
  },

  getCachedTrackMeta(slug) {
    if (!slug) return null;
    for (const entry of tracksCache.values()) {
      const found = entry.value?.find((t) => t.slug === slug);
      if (found) return found;
    }
    for (const [key, entry] of trackDetailCache.entries()) {
      if (key.startsWith(`${slug}::`) && entry.value) return entry.value;
    }
    return null;
  },

  async fetchTracks({
    includeDrafts = false,
    isDevPreview = false,
    force = false,
  } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return {
        tracks: await getLocalFallbackTracks(includeDrafts),
        source: "local",
      };
    }

    const cacheKey = includeDrafts ? "all_drafts" : "published";
    if (!force) {
      const cached = getFresh(tracksCache, cacheKey);
      if (cached) return { tracks: cached, source: "supabase" };
    }

    let query = supabase
      .from("tracks")
      .select(
        "id, slug, name, block_id, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
      )
      .is("deleted_at", null)
      .order("order_index", { ascending: true });

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) {
      throw error;
    }

    const normalized = (data ?? []).map((row) =>
      normalizeRemoteTrack(row, includeDrafts)
    );

    setFresh(tracksCache, cacheKey, normalized);
    return { tracks: normalized, source: "supabase" };
  },

  async fetchTrackBySlug(
    slug,
    { includeDrafts = false, isDevPreview = false, force = false } = {}
  ) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const localTracks = await getLocalFallbackTracks(includeDrafts);
      const localFallback = localTracks.find((t) => t.slug === slug) ?? null;
      return { track: localFallback, source: "local" };
    }

    const cacheKey = `${slug}::${includeDrafts ? "drafts" : "pub"}`;
    if (!force) {
      const cached = getFresh(trackDetailCache, cacheKey);
      if (cached) return { track: cached, source: "supabase" };
    }

    let query = supabase
      .from("tracks")
      .select(
        "id, slug, name, block_id, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
      )
      .eq("slug", slug)
      .is("deleted_at", null);

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query.maybeSingle();
    if (error) {
      throw error;
    }

    const normalized = data ? normalizeRemoteTrack(data, includeDrafts) : null;
    if (normalized) {
      setFresh(trackDetailCache, cacheKey, normalized);
    }
    return { track: normalized, source: "supabase" };
  },

  /**
   * Carrega sob demanda APENAS o `content_html` de uma única aula (nunca `content_json`),
   * economizando drasticamente o Egress do Supabase Free Tier.
   */
  async fetchLessonContent(lessonId, { isDevPreview = false } = {}) {
    if (!lessonId || isDevPreview || !isSupabaseConfigured || !supabase) {
      return null;
    }

    const cached = getFresh(lessonHtmlCache, lessonId);
    if (cached !== null) return cached;

    const { data, error } = await supabase
      .from("lessons")
      .select("content_html")
      .eq("id", lessonId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    const html = data?.content_html ?? "";
    setFresh(lessonHtmlCache, lessonId, html);
    return html;
  },
};
