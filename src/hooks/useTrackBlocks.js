import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  CATALOG_UPDATED_EVENT,
  contentService,
} from "@/services/contentService";

/**
 * Carrega os blocos dinâmicos de trilhas do banco (com cache SWR de 5 min)
 * e sincroniza automaticamente quando o Adm Master altera blocos no Studio.
 */
export function useTrackBlocks() {
  const { isDevPreview } = useAuth();
  const [blocks, setBlocks] = useState(() => contentService.getCachedBlocks());

  useEffect(() => {
    let active = true;

    function load(force = false) {
      contentService
        .fetchBlocks({ isDevPreview, force })
        .then(({ blocks: loaded }) => {
          if (active && Array.isArray(loaded) && loaded.length > 0) {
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
  }, [isDevPreview]);

  return blocks;
}
