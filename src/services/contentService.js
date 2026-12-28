import {
  getTechnologyBySlug,
  TECHNOLOGIES,
} from "@/data/technologies";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

function normalizeRemoteTrack(row) {
  const modules = Array.isArray(row.modules)
    ? [...row.modules]
        .filter((mod) => !mod.deleted_at)
        .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
        .map((mod) => {
          const lessons = Array.isArray(mod.lessons)
            ? [...mod.lessons]
                .filter((lesson) => !lesson.deleted_at)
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

/**
 * Serviço de catálogo e conteúdo (BR-024):
 * - Consulta `tracks`, `modules` e `lessons` no Supabase quando configurado e populado.
 * - Faz fallback transparente para o seed oficial (`src/data/technologies.js`)
 *   em PREVIEW_DEV ou quando as migrations 003 ainda não tiverem sido aplicadas.
 */
export const contentService = {
  async fetchTracks({ includeDrafts = false } = {}) {
    if (!isSupabaseConfigured || !supabase) {
      return { tracks: TECHNOLOGIES, source: "seed" };
    }

    try {
      let query = supabase
        .from("tracks")
        .select(
          "id, slug, name, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
        )
        .is("deleted_at", null)
        .order("order_index", { ascending: true });

      if (!includeDrafts) {
        query = query.eq("status", "published");
      }

      const { data, error } = await query;
      if (error || !Array.isArray(data) || data.length === 0) {
        return { tracks: TECHNOLOGIES, source: "seed" };
      }

      const normalized = data.map(normalizeRemoteTrack);
      // Caso a tabela tracks já tenha seed sem modules populados ainda, mescla os módulos locais como fallback
      const enriched = normalized.map((track) => {
        if (track.modules.length > 0) return track;
        const localSeed = getTechnologyBySlug(track.slug);
        return localSeed ? { ...track, modules: localSeed.modules } : track;
      });

      return { tracks: enriched, source: "supabase" };
    } catch {
      return { tracks: TECHNOLOGIES, source: "seed" };
    }
  },

  async fetchTrackBySlug(slug, { includeDrafts = false } = {}) {
    const localFallback = getTechnologyBySlug(slug);
    if (!isSupabaseConfigured || !supabase) {
      return { track: localFallback, source: "seed" };
    }

    try {
      let query = supabase
        .from("tracks")
        .select(
          "id, slug, name, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
        )
        .eq("slug", slug)
        .is("deleted_at", null);

      if (!includeDrafts) {
        query = query.eq("status", "published");
      }

      const { data, error } = await query.maybeSingle();
      if (error || !data) {
        return { track: localFallback, source: "seed" };
      }

      const normalized = normalizeRemoteTrack(data);
      if (normalized.modules.length === 0 && localFallback) {
        return {
          track: { ...normalized, modules: localFallback.modules },
          source: "supabase",
        };
      }
      return { track: normalized, source: "supabase" };
    } catch {
      return { track: localFallback, source: "seed" };
    }
  },
};
