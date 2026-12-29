import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { useAuth } from "@/context/AuthContext";
import { TECH_CATEGORIES } from "@/lib/catalogConstants";
import { contentService } from "@/services/contentService";
import {
  getCompletedTopicIds,
  loadUserCompletedTopicIds,
} from "@/services/progressService";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const { user, isAdminMaster, isDevPreview, accessState } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);

  useEffect(() => {
    let active = true;

    contentService
      .fetchTracks({ includeDrafts: isAdminMaster, isDevPreview })
      .then(({ tracks: nextTracks }) => {
        if (active) {
          setTracks(Array.isArray(nextTracks) ? nextTracks : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdminMaster, isDevPreview]);

  useEffect(() => {
    let active = true;
    loadUserCompletedTopicIds(user?.id).then((ids) => {
      if (active) setCompletedIds(ids);
    });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const activeCategory = searchParams.get("categoria") || "all";
  const categoryObj =
    TECH_CATEGORIES.find((c) => c.id === activeCategory) ?? TECH_CATEGORIES[0];

  const categoryFiltered =
    activeCategory === "all"
      ? tracks
      : tracks.filter((tech) => tech.category === activeCategory);

  return (
    <TechCatalog
      technologies={categoryFiltered}
      activeCategoryId={categoryObj.id}
      activeCategoryLabel={categoryObj.label}
      canAccessExtra={Boolean(accessState?.canAccessExtra)}
      canRequestExtra={Boolean(accessState?.canRequestExtra)}
      completedSet={completedSet}
      loading={loading}
    />
  );
}
