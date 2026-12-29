import {
  getTechnologyBySlug,
  TECHNOLOGIES,
} from "@/data/technologies";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { readLocalStudioTree } from "@/services/studioService";

function normalizeStudioLocalTrack(trk, includeDrafts) {
  return {
    dbId: trk.id,
    slug: trk.slug,
    name: trk.name,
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
        .filter((mod) => !mod.deleted_at && (includeDrafts || mod.status === "published"))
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
    block: row.block,
    extra: Boolean(row.is_extra),
    category: row.category,
    categoryLabel: row.category_label,
    img: row.icon_url,
    status: row.status,
    modules,
  };
}

function getLocalFallbackTracks(includeDrafts) {
  const studioTree = readLocalStudioTree();
  if (studioTree) {
    return studioTree
      .filter((t) => includeDrafts || t.status !== "draft")
      .map((t) => normalizeStudioLocalTrack(t, includeDrafts));
  }
  return TECHNOLOGIES;
}

/**
 * Serviço de catálogo e conteúdo (BR-024):
 * - Consulta `tracks`, `modules` e `lessons` no Supabase quando configurado e populado.
 * - Em modo local / PREVIEW_DEV, sincroniza instantaneamente com edições feitas no Studio VS Code!
 */
export const contentService = {
  async fetchTracks({ includeDrafts = false } = {}) {
    if (!isSupabaseConfigured || !supabase) {
      return { tracks: getLocalFallbackTracks(includeDrafts), source: "local" };
    }

    try {
      let query = supabase
        .from("tracks")
        .select(
          "id, slug, name, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, content_html, order_index, status, deleted_at))"
        )
        .is("deleted_at", null)
        .order("order_index", { ascending: true });

      if (!includeDrafts) {
        query = query.eq("status", "published");
      }

      const { data, error } = await query;
      if (error || !Array.isArray(data) || data.length === 0) {
        return {
          tracks: getLocalFallbackTracks(includeDrafts),
          source: "local",
        };
      }

      const normalized = data.map((row) =>
        normalizeRemoteTrack(row, includeDrafts)
      );
      const enriched = normalized.map((track) => {
        if (track.modules.length > 0) return track;
        const localSeed = getTechnologyBySlug(track.slug);
        return localSeed ? { ...track, modules: localSeed.modules } : track;
      });

      return { tracks: enriched, source: "supabase" };
    } catch {
      return { tracks: getLocalFallbackTracks(includeDrafts), source: "local" };
    }
  },

  async fetchTrackBySlug(slug, { includeDrafts = false } = {}) {
    const localTracks = getLocalFallbackTracks(includeDrafts);
    const localFallback =
      localTracks.find((t) => t.slug === slug) ?? getTechnologyBySlug(slug);

    if (!isSupabaseConfigured || !supabase) {
      return { track: localFallback, source: "local" };
    }

    try {
      let query = supabase
        .from("tracks")
        .select(
          "id, slug, name, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, content_html, order_index, status, deleted_at))"
        )
        .eq("slug", slug)
        .is("deleted_at", null);

      if (!includeDrafts) {
        query = query.eq("status", "published");
      }

      const { data, error } = await query.maybeSingle();
      if (error || !data) {
        return { track: localFallback, source: "local" };
      }

      const normalized = normalizeRemoteTrack(data, includeDrafts);
      if (normalized.modules.length === 0 && localFallback) {
        return {
          track: { ...normalized, modules: localFallback.modules },
          source: "supabase",
        };
      }
      return { track: normalized, source: "supabase" };
    } catch {
      return { track: localFallback, source: "local" };
    }
  },
};
