import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const STORAGE_KEY = "codewave_completed_topics_v1";

export function getCompletedTopicIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedTopicIds(ids) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignora erro de privacidade/quota do localStorage
  }
}

export function toggleCompletedTopicId(prevIds, itemId) {
  const next = prevIds.includes(itemId)
    ? prevIds.filter((id) => id !== itemId)
    : [...prevIds, itemId];
  saveCompletedTopicIds(next);
  return next;
}

/**
 * Carrega o progresso do usuário em `public.user_lesson_progress` (quando autenticado no Supabase)
 * e mescla com o cache local para resposta instantânea.
 */
export async function loadUserCompletedTopicIds(userId) {
  const localIds = getCompletedTopicIds();
  if (!isSupabaseConfigured || !supabase || !userId || userId.startsWith("dev-preview")) {
    return localIds;
  }

  try {
    const { data, error } = await supabase
      .from("user_lesson_progress")
      .select("item_key")
      .eq("user_id", userId);

    if (error || !Array.isArray(data)) {
      return localIds;
    }

    const remoteIds = data.map((row) => row.item_key);
    saveCompletedTopicIds(remoteIds);
    return remoteIds;
  } catch {
    return localIds;
  }
}

/**
 * Alterna conclusão de um tópico/aula no estado local e sincroniza com `public.user_lesson_progress`.
 */
export async function syncToggleCompletedTopic({
  userId,
  trackSlug,
  itemKey,
  lessonId = null,
  prevIds,
}) {
  const wasCompleted = prevIds.includes(itemKey);
  const nextIds = toggleCompletedTopicId(prevIds, itemKey);

  if (
    !isSupabaseConfigured ||
    !supabase ||
    !userId ||
    userId.startsWith("dev-preview")
  ) {
    return nextIds;
  }

  try {
    if (wasCompleted) {
      await supabase
        .from("user_lesson_progress")
        .delete()
        .eq("user_id", userId)
        .eq("item_key", itemKey);
    } else {
      await supabase.from("user_lesson_progress").upsert(
        {
          user_id: userId,
          track_slug: trackSlug,
          item_key: itemKey,
          lesson_id: lessonId,
          completed_at: new Date().toISOString(),
        },
        { onConflict: "user_id,item_key" }
      );
    }
  } catch {
    // Mantém estado local atualizado mesmo em oscilação temporária de rede
  }

  return nextIds;
}
