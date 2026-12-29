import { DEFAULT_TRACK_BLOCKS } from "@/lib/blockIcons";
import { buildTopicLessonSlug } from "@/lib/catalogConstants";
import { minifySvgFile, optimizeImageToWebp } from "@/lib/imageOptimizer";
import { sanitizeLessonHtml } from "@/lib/sanitizeHtml";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { invalidateContentCache } from "@/services/contentService";

export const STUDIO_LOCAL_STORAGE_KEY = "codewave_studio_cms_v1";
export const STUDIO_BLOCKS_LOCAL_KEY = "codewave_studio_blocks_v1";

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

function normalizeBlockRow(row) {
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

function resolveBlockMeta(blocks, { blockId, block }) {
  const list =
    Array.isArray(blocks) && blocks.length > 0 ? blocks : DEFAULT_TRACK_BLOCKS;
  const found =
    (blockId && list.find((b) => b.id === blockId)) ||
    (block &&
      list.find((b) => b.slug === block || b.name === block || b.label === block)) ||
    list[0];
  return found;
}

async function buildInitialTreeFromSeed() {
  const { TECHNOLOGIES } = await import("@/data/technologies");
  return TECHNOLOGIES.map((tech, trackIdx) => {
    const matchedBlock = DEFAULT_TRACK_BLOCKS.find(
      (b) => b.slug === tech.category
    );
    return {
      id: `trk-${tech.slug}`,
      slug: tech.slug,
      name: tech.name,
      blockId: matchedBlock?.id || null,
      block: matchedBlock?.name || tech.block,
      category: tech.category,
      categoryLabel: matchedBlock?.label || tech.categoryLabel,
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
    };
  });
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

export function readLocalStudioBlocks() {
  try {
    const raw = window.localStorage.getItem(STUDIO_BLOCKS_LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalStudioBlocks(blocks) {
  try {
    window.localStorage.setItem(
      STUDIO_BLOCKS_LOCAL_KEY,
      JSON.stringify(blocks)
    );
  } catch {
    // ignora indisponibilidade de localStorage
  }
}

export const studioService = {
  /**
   * Carrega os blocos e a árvore leve do Explorador (SEM `content_json`/`content_html`).
   * O conteúdo de cada aula é carregado sob demanda em `loadLessonContent()`.
   */
  async loadTree({ isDevPreview = false } = {}) {
    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const [blocksRes, tracksRes] = await Promise.all([
        supabase
          .from("track_blocks")
          .select(
            "id, slug, name, label, icon_name, icon_url, is_extra, order_index"
          )
          .is("deleted_at", null)
          .order("order_index", { ascending: true }),
        supabase
          .from("tracks")
          .select(
            "id, slug, name, block_id, block, category, category_label, is_extra, icon_url, order_index, status, modules(id, slug, title, meta, tag, description, project_prompt, order_index, status, deleted_at, lessons(id, slug, title, order_index, status, deleted_at))"
          )
          .is("deleted_at", null)
          .order("order_index", { ascending: true }),
      ]);

      if (blocksRes.error) throw blocksRes.error;
      if (tracksRes.error) throw tracksRes.error;

      const blocks = (blocksRes.data ?? []).map(normalizeBlockRow);

      const remoteTree = (tracksRes.data ?? []).map((trk) => ({
        id: trk.id,
        slug: trk.slug,
        name: trk.name,
        blockId: trk.block_id || null,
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
      return { tree: remoteTree, blocks, source: "supabase" };
    }

    const cachedBlocks = readLocalStudioBlocks();
    const blocks = cachedBlocks
      ? cachedBlocks.map(normalizeBlockRow)
      : DEFAULT_TRACK_BLOCKS.map(normalizeBlockRow);
    if (!cachedBlocks) writeLocalStudioBlocks(blocks);

    const cached = readLocalStudioTree();
    if (cached) return { tree: cached, blocks, source: "local" };

    const initial = await buildInitialTreeFromSeed();
    writeLocalStudioTree(initial);
    return { tree: initial, blocks, source: "local" };
  },

  async createBlock(
    blocks,
    { name, label = "", iconName = "layers", iconUrl = "", isExtra = false },
    { isDevPreview = false }
  ) {
    const trimmedName = name.trim();
    const trimmedLabel = (label || trimmedName).trim();
    const baseSlug = slugify(trimmedName);
    const slugExists = blocks.some((b) => b.slug === baseSlug);
    const slug = slugExists
      ? `${baseSlug}-${String(Date.now()).slice(-4)}`
      : baseSlug;
    const orderIndex =
      blocks.reduce((max, b) => Math.max(max, b.order_index ?? 0), 0) + 1;

    const newBlock = normalizeBlockRow({
      id: `blk-${slug}-${Date.now()}`,
      slug,
      name: trimmedName,
      label: trimmedLabel,
      icon_name: iconName || "layers",
      icon_url: (iconUrl || "").trim(),
      is_extra: Boolean(isExtra),
      order_index: orderIndex,
    });

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("track_blocks")
        .insert({
          slug: newBlock.slug,
          name: newBlock.name,
          label: newBlock.label,
          icon_name: newBlock.icon_name,
          icon_url: newBlock.icon_url || null,
          is_extra: newBlock.is_extra,
          order_index: newBlock.order_index,
        })
        .select("id")
        .single();
      if (error) throw error;
      newBlock.id = data.id;
    }

    const nextBlocks = [...blocks, newBlock].sort(
      (a, b) => a.order_index - b.order_index
    );
    if (isDevPreview) writeLocalStudioBlocks(nextBlocks);
    invalidateContentCache();
    return { blocks: nextBlocks, created: newBlock };
  },

  async updateBlock(
    blocks,
    tree,
    blockId,
    { name, label = "", iconName = "layers", iconUrl = "", isExtra = false },
    { isDevPreview = false }
  ) {
    const existing = blocks.find((b) => b.id === blockId);
    if (!existing) throw new Error("BLOCO_NÃO_ENCONTRADO");

    const trimmedName = name.trim();
    const trimmedLabel = (label || trimmedName).trim();
    const trimmedIconUrl = (iconUrl || "").trim();
    const nextIsExtra = Boolean(isExtra);
    const nowIso = new Date().toISOString();

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("track_blocks")
        .update({
          name: trimmedName,
          label: trimmedLabel,
          icon_name: iconName || "layers",
          icon_url: trimmedIconUrl || null,
          is_extra: nextIsExtra,
          updated_at: nowIso,
        })
        .eq("id", blockId);
      if (error) throw error;

      // Sincroniza todas as trilhas vinculadas a este bloco
      const { error: syncErr } = await supabase
        .from("tracks")
        .update({
          block_id: blockId,
          block: trimmedName,
          category: existing.slug,
          category_label: trimmedLabel,
          is_extra: nextIsExtra,
          updated_at: nowIso,
        })
        .or(`block_id.eq.${blockId},category.eq.${existing.slug}`);
      if (syncErr) throw syncErr;
    }

    const nextBlocks = blocks.map((b) =>
      b.id === blockId
        ? {
            ...b,
            name: trimmedName,
            label: trimmedLabel,
            icon_name: iconName || "layers",
            icon_url: trimmedIconUrl,
            is_extra: nextIsExtra,
          }
        : b
    );

    const nextTree = tree.map((trk) => {
      const belongs =
        trk.blockId === blockId ||
        trk.category === existing.slug ||
        trk.block === existing.name;
      return belongs
        ? {
            ...trk,
            blockId,
            block: trimmedName,
            category: existing.slug,
            categoryLabel: trimmedLabel,
            extra: nextIsExtra,
          }
        : trk;
    });

    if (isDevPreview) {
      writeLocalStudioBlocks(nextBlocks);
      writeLocalStudioTree(nextTree);
    }
    invalidateContentCache();
    return { blocks: nextBlocks, tree: nextTree };
  },

  async reorderBlock(blocks, blockId, direction, { isDevPreview = false }) {
    const sorted = [...blocks].sort((a, b) => a.order_index - b.order_index);
    const idx = sorted.findIndex((b) => b.id === blockId);
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) {
      return sorted;
    }

    const copy = [...sorted];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);

    const nextBlocks = copy.map((b, i) => ({ ...b, order_index: i + 1 }));

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const nowIso = new Date().toISOString();
      await Promise.all(
        nextBlocks.map((b) =>
          supabase
            .from("track_blocks")
            .update({ order_index: b.order_index, updated_at: nowIso })
            .eq("id", b.id)
        )
      );
    }

    if (isDevPreview) writeLocalStudioBlocks(nextBlocks);
    invalidateContentCache();
    return nextBlocks;
  },

  async deleteBlock(blocks, tree, blockId, { isDevPreview = false }) {
    const target = blocks.find((b) => b.id === blockId);
    if (!target) return blocks;

    const hasTracks = tree.some(
      (trk) =>
        trk.blockId === blockId ||
        trk.category === target.slug ||
        trk.block === target.name
    );
    if (hasTracks) {
      throw new Error("BLOCO_COM_TRILHAS");
    }

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("track_blocks")
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", blockId);
      if (error) throw error;
    }

    const nextBlocks = blocks.filter((b) => b.id !== blockId);
    if (isDevPreview) writeLocalStudioBlocks(nextBlocks);
    invalidateContentCache();
    return nextBlocks;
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

  async uploadTrackIcon(file, { isDevPreview = false, folder = "cards" } = {}) {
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
      const filePath = `${folder}/${Date.now()}-${Math.random()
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

  async createTrack(
    tree,
    { name, blockId = "", block = "", img = "", blocks = DEFAULT_TRACK_BLOCKS },
    { isDevPreview }
  ) {
    const meta = resolveBlockMeta(blocks, { blockId, block });
    const slug = slugify(name);
    const newTrack = {
      id: `trk-${slug}-${Date.now()}`,
      slug,
      name: name.trim(),
      blockId: meta.id,
      block: meta.name,
      category: meta.slug,
      categoryLabel: meta.label,
      extra: Boolean(meta.is_extra),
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
          block_id: newTrack.blockId,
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

  async updateTrack(
    tree,
    trackId,
    { name, blockId = "", block = "", img = "", blocks = DEFAULT_TRACK_BLOCKS },
    { isDevPreview }
  ) {
    const meta = resolveBlockMeta(blocks, { blockId, block });
    const trimmedName = name.trim();
    const trimmedImg = (img || "").trim();

    if (!isDevPreview && isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("tracks")
        .update({
          name: trimmedName,
          block_id: meta.id,
          block: meta.name,
          category: meta.slug,
          category_label: meta.label,
          is_extra: Boolean(meta.is_extra),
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
            blockId: meta.id,
            block: meta.name,
            category: meta.slug,
            categoryLabel: meta.label,
            extra: Boolean(meta.is_extra),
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
