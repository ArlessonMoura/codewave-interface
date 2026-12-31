import { DEFAULT_TRACK_BLOCKS } from "@/lib/blockIcons";
import { DEFAULT_JOURNEY, normalizeJourneyRanks } from "@/lib/journeyDefaults";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  readLocalStudioBlocks,
  readLocalStudioJourneys,
  readLocalStudioTree,
} from "@/services/studioService";

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos (SWR leve protegendo Egress Free)

const journeysCache = new Map();
const tracksCache = new Map();
const trackDetailCache = new Map();
const lessonHtmlCache = new Map();
const blocksCache = new Map();

export const CATALOG_UPDATED_EVENT = "codewave:catalog-updated";

export function invalidateContentCache() {
  journeysCache.clear();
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

function normalizeJourney(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle || "",
    description: row.description || "",
    badge_label: row.badge_label || "TRILHA",
    icon_name: row.icon_name || "rocket",
    level_label: row.level_label || "Full Stack",
    monthly_price_cents: Number(row.monthly_price_cents ?? 17000),
    prerequisites: row.prerequisites || "",
    ranks: normalizeJourneyRanks(row.ranks),
    is_default: Boolean(row.is_default),
    status: row.status === "draft" ? "draft" : "published",
    order_index: row.order_index ?? 0,
  };
}

function normalizeBlock(row) {
  return {
    id: row.id,
    journey_id: row.journey_id || DEFAULT_JOURNEY.id,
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
    journeyId: trk.journeyId || DEFAULT_JOURNEY.id,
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
          isGroupProject: Boolean(m.isGroupProject),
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
            isGroupProject: Boolean(mod.is_group_project),
            topics: lessons.map((lesson) => lesson.title),
            lessons,
          };
        })
    : [];

  return {
    dbId: row.id,
    journeyId: row.journey_id || null,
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
  const { TECHNOLOGIES } = await import("@/data/technologies");
  return TECHNOLOGIES.map((t) => ({
    ...t,
    journeyId: DEFAULT_JOURNEY.id,
  }));
}

export const contentService = {
  getCachedJourneys() {
    const remote =
      getFresh(journeysCache, "all") || getFresh(journeysCache, "published");
    if (remote) return remote;
    return (readLocalStudioJourneys() ?? [DEFAULT_JOURNEY]).map(normalizeJourney);
  },

  async fetchJourneys({
    includeDrafts = false,
    isDevPreview = false,
    force = false,
  } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const local = (readLocalStudioJourneys() ?? [DEFAULT_JOURNEY])
        .map(normalizeJourney)
        .filter((j) => includeDrafts || j.status !== "draft")
        .sort((a, b) => a.order_index - b.order_index);
      setFresh(journeysCache, includeDrafts ? "all" : "published", local);
      return { journeys: local, source: "local" };
    }

    const cacheKey = includeDrafts ? "all" : "published";
    if (!force) {
      const cached = getFresh(journeysCache, cacheKey);
      if (cached) return { journeys: cached, source: "supabase" };
    }

    let query = supabase
      .from("journeys")
      .select(
        "id, slug, name, subtitle, description, badge_label, icon_name, level_label, monthly_price_cents, prerequisites, ranks, is_default, status, order_index"
      )
      .is("deleted_at", null)
      .order("order_index", { ascending: true });

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) throw error;

    const normalized = (data ?? []).map(normalizeJourney);
    setFresh(journeysCache, cacheKey, normalized);
    return { journeys: normalized, source: "supabase" };
  },

  getCachedBlocks(journeyId = null) {
    const key = journeyId ? `blocks::${journeyId}` : "blocks";
    const remote = getFresh(blocksCache, key) || getFresh(blocksCache, "blocks");
    if (remote) {
      return journeyId
        ? remote.filter((b) => !b.journey_id || b.journey_id === journeyId)
        : remote;
    }
    const local = (readLocalStudioBlocks() ?? DEFAULT_TRACK_BLOCKS).map(
      normalizeBlock
    );
    return journeyId
      ? local.filter((b) => !b.journey_id || b.journey_id === journeyId)
      : local;
  },

  async fetchBlocks({
    journeyId = null,
    isDevPreview = false,
    force = false,
  } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const allLocal = (readLocalStudioBlocks() ?? DEFAULT_TRACK_BLOCKS)
        .map(normalizeBlock)
        .sort((a, b) => a.order_index - b.order_index);
      const filtered = journeyId
        ? allLocal.filter((b) => !b.journey_id || b.journey_id === journeyId)
        : allLocal;
      setFresh(blocksCache, journeyId ? `blocks::${journeyId}` : "blocks", filtered);
      return { blocks: filtered, source: "local" };
    }

    const cacheKey = journeyId ? `blocks::${journeyId}` : "blocks";
    if (!force) {
      const cached = getFresh(blocksCache, cacheKey);
      if (cached) return { blocks: cached, source: "supabase" };
    }

    let query = supabase
      .from("track_blocks")
      .select(
        "id, journey_id, slug, name, label, icon_name, icon_url, is_extra, order_index"
      )
      .is("deleted_at", null)
      .order("order_index", { ascending: true });

    if (journeyId) {
      query = query.eq("journey_id", journeyId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const normalized = (data ?? []).map(normalizeBlock);
    setFresh(blocksCache, cacheKey, normalized);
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
    journeyId = null,
    journeyIds = null,
    includeDrafts = false,
    isDevPreview = false,
    force = false,
  } = {}) {
    const normalizedIds = Array.isArray(journeyIds)
      ? [...new Set(journeyIds.filter(Boolean))].sort()
      : null;

    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const all = await getLocalFallbackTracks(includeDrafts);
      const filtered = normalizedIds
        ? all.filter(
            (t) => !t.journeyId || normalizedIds.includes(t.journeyId)
          )
        : journeyId
          ? all.filter((t) => !t.journeyId || t.journeyId === journeyId)
          : all;
      return { tracks: filtered, source: "local" };
    }

    const scopeKey = normalizedIds
      ? `ids:${normalizedIds.join(",")}`
      : journeyId || "all";
    const cacheKey = `${includeDrafts ? "all_drafts" : "published"}::${scopeKey}`;
    if (!force) {
      const cached = getFresh(tracksCache, cacheKey);
      if (cached) return { tracks: cached, source: "supabase" };
    }

    let query = supabase
      .from("tracks")
      .select(
        "id, journey_id, slug, name, block_id, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
      )
      .is("deleted_at", null)
      .order("order_index", { ascending: true });

    if (normalizedIds && normalizedIds.length > 0) {
      query = query.in("journey_id", normalizedIds);
    } else if (journeyId) {
      query = query.eq("journey_id", journeyId);
    }
    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query;
    if (error) throw error;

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
        "id, journey_id, slug, name, block_id, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, is_group_project, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
      )
      .eq("slug", slug)
      .is("deleted_at", null);

    if (!includeDrafts) {
      query = query.eq("status", "published");
    }

    const { data, error } = await query.maybeSingle();
    if (error) throw error;

    const normalized = data ? normalizeRemoteTrack(data, includeDrafts) : null;
    if (normalized) {
      setFresh(trackDetailCache, cacheKey, normalized);
    }
    return { track: normalized, source: "supabase" };
  },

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

    if (error) throw error;

    const html = data?.content_html ?? "";
    setFresh(lessonHtmlCache, lessonId, html);
    return html;
  },
};
