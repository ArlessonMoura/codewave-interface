import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { TechCatalog } from "@/components/dashboard/TechCatalog";
import { useAuth } from "@/context/AuthContext";
import { TECH_CATEGORIES, TECHNOLOGIES } from "@/data/technologies";
import { contentService } from "@/services/contentService";

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const { isAdminMaster, accessState } = useAuth();
  const [tracks, setTracks] = useState(TECHNOLOGIES);

  useEffect(() => {
    let active = true;

    contentService
      .fetchTracks({ includeDrafts: isAdminMaster })
      .then(({ tracks: nextTracks }) => {
        if (active && Array.isArray(nextTracks) && nextTracks.length > 0) {
          setTracks(nextTracks);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdminMaster]);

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
    />
  );
}
