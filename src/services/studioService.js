import { buildTopicLessonSlug } from "@/lib/catalogConstants";
import { minifySvgFile, optimizeImageToWebp } from "@/lib/imageOptimizer";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { invalidateContentCache } from "@/services/contentService";

export const STUDIO_LOCAL_STORAGE_KEY = "codewave_studio_cms_v1";

const BLOCK_MAP = {
  Fundamentos: { category: "fundamentos", categoryLabel: "Fundamentos", extra: false },
  "Front-end": { category: "frontend", categoryLabel: "Front-end", extra: false },
  "Back-end": { category: "backend", categoryLabel: "Back-end", extra: false },
  Especial: { category: "especial", categoryLabel: "Especial (Extra)", extra: true },
};

export function slugify(text = "") {
  return (
    String(text)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
  );
}

async function buildInitialTreeFromSeed() {
  const { TECHNOLOGIES } = await import("@/data/technologies");
  return TECHNOLOGIES.map((tech, trackIdx) => ({
    id: `trk-${tech.slug}`,
    slug: tech.slug,
    name: tech.name,
    block: tech.block,
    category: tech.category,
    categoryLabel: tech.categoryLabel,
    extra: Boolean(tech.extra),
    img: tech.img,
    order_index: trackIdx + 1,
    status: "published",
    modules: tech.modules.map((mod, modIdx) => ({
      id: mod.id,
      slug: mod.id,
      title: mod.title,
      meta: mod.meta ?? "",
      tag: mod.tag ?? "",
      desc: mod.desc ?? "",
      project: mod.project ?? "",
      order_index: modIdx + 1,
      status: "published",
      lessons:
        mod.topics.length > 0
          ? mod.topics.map((topicTitle, tIdx) => ({
              id: `${mod.id}::topic-${tIdx}`,
              slug: buildTopicLessonSlug(mod.id, tIdx),
              title: topicTitle,
              content_json: null,
              content_html: `<h1>${topicTitle}</h1><p>Material da aula <strong>${topicTitle}</strong> no módulo <u>${mod.title}</u>.</p>`,
              order_index: tIdx + 1,
              status: "published",
            }))
          : [
              {
                id: `${mod.id}::project`,
                slug: `${mod.id}-projeto`,
                title: mod.title,
                content_json: null,
                content_html: `<h1>${mod.title}</h1><p>${mod.desc || mod.project || ""}</p>`,
                order_index: 1,
                status: "published",
              },
            ],
    })),
  }));
}

export function readLocalStudioTree() {
  try {
    const raw = window.localStorage.getItem(STUDIO_LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalStudioTree(tree) {
  try {
    window.localStorage.setItem(STUDIO_LOCAL_STORAGE_KEY, JSON.stringify(tree));
  } catch {
    // ignora indisponibilidade de localStorage
  }
}

export const studioService = {
  /**
   * Carrega a árvore leve do Explorador (SEM `content_json`/`content_html`).
   * O conteúdo de cada aula é carregado sob demanda em `loadLessonContent()`.
   */
  async loadTree({ isDevPreview = false } = {}) {
    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("tracks")
        .select(
          "id, slug, name, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
        )
        .is("deleted_at", null)
        .order("order_index", { ascending: true });

      if (error) throw error;

      const remoteTree = (data ?? []).map((trk) => ({
        id: trk.id,
        slug: trk.slug,
        name: trk.name,
        block: trk.block,
        category: trk.category,
        categoryLabel: trk.category_label,
        extra: Boolean(trk.is_extra),
        img: trk.icon_url || "",
        order_index: trk.order_index,
        status: trk.status,
        modules: (trk.modules ?? [])
          .filter((m) => !m.deleted_at)
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
          .map((m) => ({
            id: m.id,
            slug: m.slug,
            title: m.title,
            meta: m.meta ?? "",
            tag: m.tag ?? "",
            desc: m.description ?? "",
            project: m.project_prompt ?? "",
            order_index: m.order_index,
            status: m.status,
            lessons: (m.lessons ?? [])
              .filter((l) => !l.deleted_at)
              .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)),
          })),
      }));
      return { tree: remoteTree, source: "supabase" };
    }

    const cached = readLocalStudioTree();
    if (cached) return { tree: cached, source: "local" };

    const initial = await buildInitialTreeFromSeed();
    writeLocalStudioTree(initial);
    return { tree: initial, source: "local" };
  },

  async loadLessonContent(lessonId, { isDevPreview = false } = {}) {
    if (!lessonId || isDevPreview || !isSupabaseConfigured || !supabase) {
      return null;
    }

    const { data, error } = await supabase
      .from("lessons")
      .select("id, content_json, content_html")
      .eq("id", lessonId)
      .maybeSingle();

    if (error) throw error;
    return data ?? { id: lessonId, content_json: null, content_html: "" };
  },

  async uploadTrackIcon(file, { isDevPreview = false } = {}) {
    if (!file) return "";
    const allowed = [
      "image/svg+xml",
      "image/png",
      "image/jpeg",
      "image/webp",
    ];
    if (!allowed.includes(file.type)) {
      throw new Error("FORMATO_IMAGEM_INVÁLIDO");
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error("IMAGEM_MUITO_GRANDE");
    }

    const optimized =
      file.type === "image/svg+xml"
        ? await minifySvgFile(file)
        : await optimizeImageToWebp(file, {
            maxWidth: 256,
            maxHeight: 256,
            quality: 0.85,
          });

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const ext =
        optimized.type === "image/svg+xml"
          ? "svg"
          : optimized.type === "image/webp"
            ? "webp"
            : optimized.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `cards/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from("track-icons")
        .upload(filePath, optimized, {
          upsert: false,
          contentType: optimized.type,
          cacheControl: "31536000",
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("track-icons")
        .getPublicUrl(filePath);

      return data?.publicUrl ?? "";
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("ERRO_LEITURA_IMAGEM"));
      reader.readAsDataURL(optimized);
    });
  },

  async createTrack(tree, { name, block = "Fundamentos", img = "" }, { isDevPreview }) {
    const meta = BLOCK_MAP[block] ?? BLOCK_MAP.Fundamentos;
    const slug = slugify(name);
    const newTrack = {
      id: `trk-${slug}-${Date.now()}`,
      slug,
      name: name.trim(),
      block,
      category: meta.category,
      categoryLabel: meta.categoryLabel,
      extra: meta.extra,
      img: (img || "").trim(),
      order_index: tree.length + 1,
      status: "published",
      modules: [],
    };

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("tracks")
        .insert({
          slug: newTrack.slug,
          name: newTrack.name,
          block: newTrack.block,
          category: newTrack.category,
          category_label: newTrack.categoryLabel,
          is_extra: newTrack.extra,
          icon_url: newTrack.img,
          order_index: newTrack.order_index,
          status: "published",
        })
        .select("id")
        .single();
      if (error) throw error;
      newTrack.id = data.id;
      invalidateContentCache();
    }

    const nextTree = [...tree, newTrack];
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return { tree: nextTree, created: newTrack };
  },

  async updateTrack(tree, trackId, { name, block, img }, { isDevPreview }) {
    const meta = BLOCK_MAP[block] ?? BLOCK_MAP.Fundamentos;
    const trimmedName = name.trim();
    const trimmedImg = (img || "").trim();

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("tracks")
        .update({
          name: trimmedName,
          block,
          category: meta.category,
          category_label: meta.categoryLabel,
          is_extra: meta.extra,
          icon_url: trimmedImg,
          updated_at: new Date().toISOString(),
        })
        .eq("id", trackId);
      if (error) throw error;
      invalidateContentCache();
    }

    const nextTree = tree.map((t) =>
      t.id === trackId
        ? {
            ...t,
            name: trimmedName,
            block,
            category: meta.category,
            categoryLabel: meta.categoryLabel,
            extra: meta.extra,
            img: trimmedImg,
          }
        : t
    );
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return nextTree;
  },

  async createModule(tree, trackId, { title }, { isDevPreview }) {
    const slug = `${slugify(title)}-${String(Date.now()).slice(-4)}`;
    const targetTrack = tree.find((t) => t.id === trackId);
    const orderIndex = (targetTrack?.modules?.length ?? 0) + 1;
    const newModule = {
      id: `mod-${slug}`,
      slug,
      title: title.trim(),
      meta: "",
      tag: "",
      desc: "",
      project: "",
      order_index: orderIndex,
      status: "published",
      lessons: [],
    };

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("modules")
        .insert({
          track_id: trackId,
          slug: newModule.slug,
          title: newModule.title,
          order_index: orderIndex,
          status: "published",
        })
        .select("id")
        .single();
      if (error) throw error;
      newModule.id = data.id;
      invalidateContentCache();
    }

    const nextTree = tree.map((t) =>
      t.id === trackId ? { ...t, modules: [...t.modules, newModule] } : t
    );
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return { tree: nextTree, created: newModule };
  },

  async createLesson(tree, trackId, moduleId, { title }, { isDevPreview }) {
    const targetTrack = tree.find((t) => t.id === trackId);
    const targetMod = targetTrack?.modules?.find((m) => m.id === moduleId);
    const orderIndex = (targetMod?.lessons?.length ?? 0) + 1;
    const slug = `${slugify(title)}-${orderIndex}`;
    const initialHtml = `<h1>${title.trim()}</h1><p>Comece a escrever ou colar o conteúdo padronizado desta aula aqui.</p>`;

    const newLesson = {
      id: `les-${Date.now()}`,
      slug,
      title: title.trim(),
      content_json: null,
      content_html: initialHtml,
      order_index: orderIndex,
      status: "draft",
    };

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("lessons")
        .insert({
          module_id: moduleId,
          slug: newLesson.slug,
          title: newLesson.title,
          content_html: initialHtml,
          order_index: orderIndex,
          status: "draft",
        })
        .select("id")
        .single();
      if (error) throw error;
      newLesson.id = data.id;
      invalidateContentCache();
    }

    const nextTree = tree.map((t) =>
      t.id === trackId
        ? {
            ...t,
            modules: t.modules.map((m) =>
              m.id === moduleId
                ? { ...m, lessons: [...m.lessons, newLesson] }
                : m
            ),
          }
        : t
    );
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return { tree: nextTree, created: newLesson };
  },

  async saveLesson(
    tree,
    { trackId, moduleId, lessonId, title, contentJson, contentHtml, status },
    { isDevPreview }
  ) {
    const cleanHtml = sanitizeLessonHtml(contentHtml);
    const publishedAt = status === "published" ? new Date().toISOString() : null;

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("lessons")
        .update({
          title: title.trim(),
          content_json: contentJson ?? { type: "doc", content: [] },
          content_html: cleanHtml,
          status,
          published_at: publishedAt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", lessonId);
      if (error) throw error;
      invalidateContentCache();
    }

    const nextTree = tree.map((t) =>
      t.id === trackId
        ? {
            ...t,
            modules: t.modules.map((m) =>
              m.id === moduleId
                ? {
                    ...m,
                    lessons: m.lessons.map((l) =>
                      l.id === lessonId
                        ? {
                            ...l,
                            title: title.trim(),
                            content_json: contentJson,
                            content_html: cleanHtml,
                            status,
                            published_at: publishedAt ?? l.published_at,
                          }
                        : l
                    ),
                  }
                : m
            ),
          }
        : t
    );

    if (isDevPreview) writeLocalStudioTree(nextTree);
    return { tree: nextTree, cleanHtml };
  },

  async deleteLesson(tree, trackId, moduleId, lessonId, { isDevPreview }) {
    if (!isDevPreview && isSupabaseConfigured && supabase) {
      await supabase
        .from("lessons")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", lessonId);
      invalidateContentCache();
    }

    const nextTree = tree.map((t) =>
      t.id === trackId
        ? {
            ...t,
            modules: t.modules.map((m) =>
              m.id === moduleId
                ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) }
                : m
            ),
          }
        : t
    );
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return nextTree;
  },

  async deleteTrack(tree, trackId, { isDevPreview }) {
    if (!isDevPreview && isSupabaseConfigured && supabase) {
      await supabase
        .from("tracks")
        .update({ deleted_at: new Date().toISOString() })
        .eq("id", trackId);
      invalidateContentCache();
    }
    const nextTree = tree.filter((t) => t.id !== trackId);
    if (isDevPreview) writeLocalStudioTree(nextTree);
    return nextTree;
  },

  async uploadLessonMedia(file, { isDevPreview }) {
    if (!file) return null;

    const optimized = await optimizeImageToWebp(file, {
      maxWidth: 1280,
      maxHeight: 1280,
      quality: 0.82,
    });

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const ext =
        optimized.type === "image/webp"
          ? "webp"
          : optimized.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `aulas/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from("lesson-media")
        .upload(filePath, optimized, {
          upsert: false,
          contentType: optimized.type,
          cacheControl: "31536000",
        });

      if (error) throw error;

      const { data } = await supabase.storage
        .from("lesson-media")
        .createSignedUrl(filePath, 60 * 60 * 24 * 365);

      return data?.signedUrl ?? null;
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("ERRO_LEITURA_IMAGEM"));
      reader.readAsDataURL(optimized);
    });
  },
};
