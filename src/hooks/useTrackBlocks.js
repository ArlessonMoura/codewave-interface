import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useActiveJourney } from "@/hooks/useActiveJourney";
import {
  CATALOG_UPDATED_EVENT,
  contentService,
} from "@/services/contentService";

/**
 * Carrega os blocos dinâmicos da jornada ativa (com cache SWR de 5 min)
 * e sincroniza automaticamente quando o Adm Master altera jornadas/blocos no Studio.
 */
export function useTrackBlocks(explicitJourneyId = null) {
  const { isDevPreview } = useAuth();
  const { activeJourney } = useActiveJourney();
  const journeyId = explicitJourneyId ?? activeJourney?.id ?? null;

  const [blocks, setBlocks] = useState(() =>
    contentService.getCachedBlocks(journeyId)
  );

  useEffect(() => {
    let active = true;

    function load(force = false) {
      contentService
        .fetchBlocks({ journeyId, isDevPreview, force })
        .then(({ blocks: loaded }) => {
          if (active && Array.isArray(loaded)) {
            setBlocks(loaded);
          }
        })
        .catch(() => {
          // mantém fallback em cache
        });
    }

    load(false);

    function handleCatalogUpdated() {
      load(true);
    }

    window.addEventListener(CATALOG_UPDATED_EVENT, handleCatalogUpdated);
    return () => {
      active = false;
      window.removeEventListener(CATALOG_UPDATED_EVENT, handleCatalogUpdated);
    };
  }, [journeyId, isDevPreview]);

  return blocks;
}
