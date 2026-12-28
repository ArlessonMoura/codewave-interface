const STORAGE_KEY = "codewave_completed_topics_v1";

/**
 * Lê os identificadores de tópicos/projetos concluídos no armazenamento local.
 * Ponto único de integração futura com a tabela `public.user_topic_progress` no Supabase.
 */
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
