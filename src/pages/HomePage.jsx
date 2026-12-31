import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { useAuth } from "@/context/AuthContext";
import { useActiveJourney } from "@/hooks/useActiveJourney";
import { useTrackBlocks } from "@/hooks/useTrackBlocks";
import { contentService } from "@/services/contentService";
import {
  getCompletedTopicIds,
  loadUserCompletedTopicIds,
} from "@/services/progressService";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const { user, isAdminMaster, isDevPreview, accessState } = useAuth();
  const { activeJourney } = useActiveJourney();
  const blocks = useTrackBlocks(activeJourney?.id);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);

  useEffect(() => {
    let active = true;

    contentService
      .fetchTracks({
        journeyId: activeJourney?.id ?? null,
        includeDrafts: isAdminMaster,
        isDevPreview,
      })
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
  }, [activeJourney?.id, isAdminMaster, isDevPreview]);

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
  const matchedBlock = blocks.find((b) => b.slug === activeCategory);
  const activeCategoryId = matchedBlock ? matchedBlock.slug : "all";
  const activeCategoryLabel = matchedBlock
    ? matchedBlock.label || matchedBlock.name
    : "Visão Geral";

  const categoryFiltered =
    activeCategoryId === "all"
      ? tracks
      : tracks.filter(
          (tech) =>
            tech.category === activeCategoryId ||
            (matchedBlock?.id && tech.blockId === matchedBlock.id)
        );

  return (
    <TechCatalog
      journeyName={activeJourney?.name || "Trilha Neon"}
      technologies={categoryFiltered}
      activeCategoryId={activeCategoryId}
      activeCategoryLabel={activeCategoryLabel}
      isExtraCategory={Boolean(matchedBlock?.is_extra)}
      canAccessExtra={Boolean(accessState?.canAccessExtra)}
      canRequestExtra={Boolean(accessState?.canRequestExtra)}
      completedSet={completedSet}
      loading={loading}
    />
  );
}
