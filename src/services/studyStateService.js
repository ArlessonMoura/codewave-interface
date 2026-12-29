const LAST_LESSON_PREFIX = "codewave_last_lesson_v1::";
const BOOKMARKS_PREFIX = "codewave_bookmarks_v1::";

export const STUDY_STATE_UPDATED_EVENT = "codewave:study-state-updated";

function emitStudyStateUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STUDY_STATE_UPDATED_EVENT));
  }
}

function scopeKey(prefix, userId) {
  return `${prefix}${userId || "guest"}`;
}

export function buildLessonBookmarkKey(trackSlug, lessonSlug) {
  return `${trackSlug}::${lessonSlug}`;
}

export function getLastVisitedLesson(userId) {
  try {
    const raw = window.localStorage.getItem(
      scopeKey(LAST_LESSON_PREFIX, userId)
    );
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.trackSlug || !parsed?.lessonSlug) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLastVisitedLesson(userId, lessonMeta) {
  if (!lessonMeta?.trackSlug || !lessonMeta?.lessonSlug) return null;
  const payload = {
    trackSlug: lessonMeta.trackSlug,
    trackName: lessonMeta.trackName || lessonMeta.trackSlug,
    lessonSlug: lessonMeta.lessonSlug,
    lessonTitle: lessonMeta.lessonTitle || lessonMeta.lessonSlug,
    moduleTitle: lessonMeta.moduleTitle || "",
    visitedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(
      scopeKey(LAST_LESSON_PREFIX, userId),
      JSON.stringify(payload)
    );
    emitStudyStateUpdate();
  } catch {
    // ignora indisponibilidade de localStorage
  }
  return payload;
}

export function getBookmarkedLessons(userId) {
  try {
    const raw = window.localStorage.getItem(
      scopeKey(BOOKMARKS_PREFIX, userId)
    );
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isLessonBookmarked(userId, trackSlug, lessonSlug) {
  const key = buildLessonBookmarkKey(trackSlug, lessonSlug);
  return getBookmarkedLessons(userId).some((item) => item.key === key);
}

export function toggleBookmarkedLesson(userId, lessonMeta) {
  if (!lessonMeta?.trackSlug || !lessonMeta?.lessonSlug) {
    return { bookmarked: false, list: getBookmarkedLessons(userId) };
  }
  const key = buildLessonBookmarkKey(
    lessonMeta.trackSlug,
    lessonMeta.lessonSlug
  );
  const current = getBookmarkedLessons(userId);
  const exists = current.some((item) => item.key === key);

  const nextList = exists
    ? current.filter((item) => item.key !== key)
    : [
        {
          key,
          trackSlug: lessonMeta.trackSlug,
          trackName: lessonMeta.trackName || lessonMeta.trackSlug,
          lessonSlug: lessonMeta.lessonSlug,
          lessonTitle: lessonMeta.lessonTitle || lessonMeta.lessonSlug,
          moduleTitle: lessonMeta.moduleTitle || "",
          savedAt: new Date().toISOString(),
        },
        ...current,
      ];

  try {
    window.localStorage.setItem(
      scopeKey(BOOKMARKS_PREFIX, userId),
      JSON.stringify(nextList)
    );
    emitStudyStateUpdate();
  } catch {
    // ignora indisponibilidade de localStorage
  }

  return { bookmarked: !exists, list: nextList };
}
