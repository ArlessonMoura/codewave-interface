import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { EnrolledJourneysHud } from "@/components/dashboard/EnrolledJourneysHud";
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
  const {
    user,
    enrollments,
    multiAccess,
    isAdminMaster,
    isDevPreview,
    accessState,
  } = useAuth();
  const { journeys, setActiveJourneyId } = useActiveJourney();
  const allBlocks = useTrackBlocks(null);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completedIds, setCompletedIds] = useState(getCompletedTopicIds);

  // Opção 1-B: na Visão Geral, carrega todas as tecnologias de todas as trilhas matriculadas ativas
  const allowedJourneyIds = useMemo(() => {
    if (isAdminMaster) return null;
    const activeIds = (multiAccess?.activeEnrollments ?? [])
      .map((e) => e.cohort?.journey_id)
      .filter(Boolean);
    if (activeIds.length > 0) return [...new Set(activeIds)];
    const allEnrolledIds = (enrollments ?? [])
      .map((e) => e.cohort?.journey_id)
      .filter(Boolean);
    return allEnrolledIds.length > 0 ? [...new Set(allEnrolledIds)] : null;
  }, [isAdminMaster, multiAccess?.activeEnrollments, enrollments]);

  const allowedIdsKey = allowedJourneyIds ? allowedJourneyIds.join(",") : "all";

  useEffect(() => {
    let active = true;
    const journeyIds = allowedIdsKey === "all" ? null : allowedIdsKey.split(",");

    contentService
      .fetchTracks({
        journeyIds,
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
  }, [allowedIdsKey, isAdminMaster, isDevPreview]);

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

  const journeyNameById = useMemo(() => {
    const map = {};
    for (const j of journeys) {
      map[j.id] = j.name;
    }
    return map;
  }, [journeys]);

  const activeCategory = searchParams.get("categoria") || "all";
  const matchedBlock = allBlocks.find((b) => b.slug === activeCategory);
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

  const distinctJourneyCount = useMemo(() => {
    const set = new Set(tracks.map((t) => t.journeyId).filter(Boolean));
    return set.size;
  }, [tracks]);

  return (
    <div className="space-y-6">
      {activeCategoryId === "all" && (
        <EnrolledJourneysHud
          journeys={journeys}
          allTracks={tracks}
          completedSet={completedSet}
          onSelectJourney={setActiveJourneyId}
        />
      )}

      <TechCatalog
        technologies={categoryFiltered}
        journeyNameById={journeyNameById}
        showJourneyTag={distinctJourneyCount > 1}
        activeCategoryId={activeCategoryId}
        activeCategoryLabel={activeCategoryLabel}
        isExtraCategory={Boolean(matchedBlock?.is_extra)}
        canAccessExtra={Boolean(accessState?.canAccessExtra)}
        canRequestExtra={Boolean(accessState?.canRequestExtra)}
        completedSet={completedSet}
        loading={loading}
      />
    </div>
  );
}
