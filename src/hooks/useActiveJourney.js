import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_JOURNEY } from "@/lib/journeyDefaults";
import {
  CATALOG_UPDATED_EVENT,
  contentService,
} from "@/services/contentService";

const JOURNEY_STORAGE_KEY = "codewave_active_journey_id";
const JOURNEY_CHANGED_EVENT = "codewave:active-journey-changed";

function readStoredJourneyId() {
  try {
    return window.sessionStorage.getItem(JOURNEY_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

/**
 * Gerencia a jornada ativa na visão do Estudante (e do Adm em "Ver como Estudante"):
 * prioriza seleção explícita > jornada da turma do aluno > jornada padrão.
 */
export function useActiveJourney() {
  const { cohort, isAdminMaster, isDevPreview } = useAuth();
  const [journeys, setJourneys] = useState(() =>
    contentService.getCachedJourneys()
  );
  const [selectedId, setSelectedId] = useState(readStoredJourneyId);

  useEffect(() => {
    let active = true;

    function load(force = false) {
      contentService
        .fetchJourneys({
          includeDrafts: isAdminMaster,
          isDevPreview,
          force,
        })
        .then(({ journeys: loaded }) => {
          if (active && Array.isArray(loaded) && loaded.length > 0) {
            setJourneys(loaded);
          }
        })
        .catch(() => {});
    }

    load(false);

    function onCatalogUpdate() {
      load(true);
    }
    function onJourneyChange() {
      setSelectedId(readStoredJourneyId());
    }

    window.addEventListener(CATALOG_UPDATED_EVENT, onCatalogUpdate);
    window.addEventListener(JOURNEY_CHANGED_EVENT, onJourneyChange);
    return () => {
      active = false;
      window.removeEventListener(CATALOG_UPDATED_EVENT, onCatalogUpdate);
      window.removeEventListener(JOURNEY_CHANGED_EVENT, onJourneyChange);
    };
  }, [isAdminMaster, isDevPreview]);

  const setActiveJourneyId = useCallback((nextId) => {
    try {
      if (nextId) {
        window.sessionStorage.setItem(JOURNEY_STORAGE_KEY, nextId);
      } else {
        window.sessionStorage.removeItem(JOURNEY_STORAGE_KEY);
      }
    } catch {
      // ignora
    }
    setSelectedId(nextId || null);
    window.dispatchEvent(new CustomEvent(JOURNEY_CHANGED_EVENT));
  }, []);

  const cohortJourneyId = cohort?.journey_id ?? null;

  const activeJourney = useMemo(() => {
    if (!Array.isArray(journeys) || journeys.length === 0) {
      return DEFAULT_JOURNEY;
    }
    return (
      (selectedId && journeys.find((j) => j.id === selectedId)) ||
      (cohortJourneyId && journeys.find((j) => j.id === cohortJourneyId)) ||
      journeys.find((j) => j.is_default) ||
      journeys[0]
    );
  }, [journeys, selectedId, cohortJourneyId]);

  return {
    journeys,
    activeJourney,
    setActiveJourneyId,
  };
}
