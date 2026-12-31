import { useEffect, useState } from "react";
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router";
import { History, Search, ShieldCheck } from "lucide-react";
import { QuickSearchModal } from "@/components/dashboard/QuickSearchModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useTrackBlocks } from "@/hooks/useTrackBlocks";
import { contentService } from "@/services/contentService";
import {
  getLastVisitedLesson,
  STUDY_STATE_UPDATED_EVENT,
} from "@/services/studyStateService";

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const trackMatch = useMatch("/trilha/:slug");
  const lessonMatch = useMatch("/trilha/:slug/aula/:lessonSlug");
  const journeyMatch = useMatch("/trilhas/:journeySlug");
  const [searchParams] = useSearchParams();
  const { user, isDevPreview, isAdminMaster, role, setViewAsStudent } = useAuth();
  const blocks = useTrackBlocks();
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastLesson, setLastLesson] = useState(() =>
    getLastVisitedLesson(user?.id)
  );

  useEffect(() => {
    function syncLast() {
      setLastLesson(getLastVisitedLesson(user?.id));
    }
    syncLast();
    window.addEventListener(STUDY_STATE_UPDATED_EVENT, syncLast);
    return () =>
      window.removeEventListener(STUDY_STATE_UPDATED_EVENT, syncLast);
  }, [user?.id]);

  // Atalho global Ctrl+K / Cmd+K para Busca Rápida
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeCategoryId = searchParams.get("categoria") || "all";
  const matchedBlock = blocks.find((b) => b.slug === activeCategoryId);
  const trackSlug = trackMatch?.params?.slug || lessonMatch?.params?.slug;
  const activeTrack = trackSlug
    ? contentService.getCachedTrackMeta(trackSlug)
    : null;
  const fallbackTrackTitle = trackSlug
    ? trackSlug.replace(/-/g, " ")
    : "Trilha";

  let currentPageLabel = "Visão Geral";
  if (location.pathname === "/perfil") {
    currentPageLabel = "Editar Perfil";
  } else if (location.pathname === "/trilhas") {
    currentPageLabel = "Explorar Trilhas";
  } else if (journeyMatch?.params?.journeySlug) {
    currentPageLabel = journeyMatch.params.journeySlug.replace(/-/g, " ");
  } else if (location.pathname === "/duvidas") {
    currentPageLabel = "Dúvidas do Meet";
  } else if (lessonMatch && activeTrack) {
    currentPageLabel = `${activeTrack.name} // Aula`;
  } else if (activeTrack) {
    currentPageLabel = activeTrack.name;
  } else if (lessonMatch) {
    currentPageLabel = `${fallbackTrackTitle} // Aula`;
  } else if (trackMatch) {
    currentPageLabel = fallbackTrackTitle;
  } else if (activeCategoryId !== "all" && matchedBlock) {
    currentPageLabel = matchedBlock.label || matchedBlock.name;
  }

  const lastLessonUrl = lastLesson
    ? `/trilha/${lastLesson.trackSlug}/aula/${lastLesson.lessonSlug}`
    : null;
  const showContinueChip =
    Boolean(lastLessonUrl) && location.pathname !== lastLessonUrl;

  function handleReturnToAdmin() {
    setViewAsStudent(false);
    navigate("/admin");
  }

  return (
    <>
      <header className="flex h-(--header-height) shrink-0 items-center gap-2 bg-black/25 px-4 backdrop-blur-md transition-[width,height] ease-linear lg:px-6">
        <div className="flex w-full items-center gap-2">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink asChild>
                  <Link
                    to="/home"
                    className="font-mono text-sm uppercase tracking-[0.2em] text-secondary/85 hover:text-secondary"
                  >
                    code_wave
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden text-primary/70 sm:inline-flex" />

              {activeTrack && (
                <>
                  <BreadcrumbItem className="hidden md:inline-flex">
                    <BreadcrumbLink asChild>
                      <Link
                        to={`/home?categoria=${activeTrack.category}`}
                        className="font-mono text-sm uppercase tracking-[0.16em] text-muted-foreground hover:text-secondary"
                      >
                        {activeTrack.categoryLabel}
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden text-primary/70 md:inline-flex" />
                </>
              )}

              <BreadcrumbItem>
                <BreadcrumbPage className="font-mono text-base uppercase tracking-[0.16em] text-foreground">
                  {currentPageLabel}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="ml-auto flex items-center gap-2">
            {showContinueChip && (
              <Link
                to={lastLessonUrl}
                title={`Continuar: ${lastLesson.lessonTitle} (${lastLesson.trackName})`}
                className="hidden h-8 max-w-52 items-center gap-1.5 rounded-lg border border-[#c4ff00]/45 bg-[#c4ff00]/10 px-2.5 font-mono text-xs text-[#c4ff00] transition-colors hover:bg-[#c4ff00]/20 xl:inline-flex"
              >
                <History className="size-3.5 shrink-0" />
                <span className="truncate">
                  Continuar: {lastLesson.lessonTitle}
                </span>
              </Link>
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar aulas e assuntos (Ctrl+K)"
              className="h-8 gap-2 border-secondary/40 bg-black/45 px-2.5 font-mono text-xs text-secondary hover:border-secondary hover:bg-secondary/15"
            >
              <Search className="size-3.5" />
              <span className="hidden sm:inline">BUSCAR</span>
              <kbd className="hidden rounded border border-secondary/35 bg-secondary/10 px-1.5 py-0.5 text-[10px] text-secondary/90 md:inline">
                Ctrl+K
              </kbd>
            </Button>

            {isAdminMaster && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleReturnToAdmin}
                className="h-8 border-amber-400/55 bg-amber-500/12 px-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300 hover:bg-amber-500/22 hover:text-amber-200"
              >
                <ShieldCheck className="size-3.5" />
                VOLTAR_ADM
              </Button>
            )}

            {import.meta.env.DEV && isDevPreview && (
              <Badge
                variant="outline"
                className="hidden border-[#c4ff00]/50 bg-[#c4ff00]/12 font-mono text-xs uppercase tracking-[0.18em] text-[#c4ff00] shadow-[0_0_12px_rgba(196,255,0,0.2)] lg:inline-flex"
              >
                dev // {role === "admin_master" ? "adm" : "estudante"}
              </Badge>
            )}

            <Badge
              variant="outline"
              className="hidden gap-1.5 border-secondary/50 bg-secondary/12 font-mono text-xs uppercase tracking-[0.2em] text-secondary shadow-[0_0_14px_rgba(0,245,255,0.22)] md:inline-flex"
            >
              <span className="ova-led size-1.5 text-secondary" />
              v2.0 // online
            </Badge>

            <Separator
              orientation="vertical"
              className="mx-1 bg-secondary/30 data-[orientation=vertical]:h-4"
            />
            <SidebarTrigger
              side="right"
              className="-mr-1 border border-secondary/30 bg-secondary/10 text-secondary hover:border-secondary hover:bg-secondary/20 hover:text-secondary"
              aria-label="Alternar barra lateral"
            />
          </div>
        </div>
      </header>

      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
