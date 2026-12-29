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
 * - Quando o Supabase está configurado (fora do PREVIEW_DEV), lê 100% de
 *   `tracks`, `modules` e `lessons` no banco de dados (zero mock/hardcode).
 * - Em modo offline / PREVIEW_DEV, sincroniza localmente com o Studio VS Code.
 */
export const contentService = {
  async fetchTracks({ includeDrafts = false, isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      return { tracks: getLocalFallbackTracks(includeDrafts), source: "local" };
    }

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
    if (error) {
      throw error;
    }

    const normalized = (data ?? []).map((row) =>
      normalizeRemoteTrack(row, includeDrafts)
    );

    return { tracks: normalized, source: "supabase" };
  },

  async fetchTrackBySlug(slug, { includeDrafts = false, isDevPreview = false } = {}) {
    if (isDevPreview || !isSupabaseConfigured || !supabase) {
      const localTracks = getLocalFallbackTracks(includeDrafts);
      const localFallback =
        localTracks.find((t) => t.slug === slug) ?? getTechnologyBySlug(slug);
      return { track: localFallback, source: "local" };
    }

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
    if (error) {
      throw error;
    }

    return {
      track: data ? normalizeRemoteTrack(data, includeDrafts) : null,
      source: "supabase",
    };
  },
};
