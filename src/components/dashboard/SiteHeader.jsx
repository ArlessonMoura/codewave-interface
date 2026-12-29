import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router";
import { ShieldCheck } from "lucide-react";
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

export function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const trackMatch = useMatch("/trilha/:slug");
  const lessonMatch = useMatch("/trilha/:slug/aula/:lessonSlug");
  const [searchParams] = useSearchParams();
  const { isDevPreview, isAdminMaster, role, setViewAsStudent } = useAuth();
  const blocks = useTrackBlocks();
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

  function handleReturnToAdmin() {
    setViewAsStudent(false);
    navigate("/admin");
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 bg-black/25 px-4 backdrop-blur-md transition-[width,height] ease-linear lg:px-6">
      <div className="flex w-full items-center gap-2">
        <SidebarTrigger
          className="-ml-1 border border-secondary/30 bg-secondary/10 text-secondary hover:border-secondary hover:bg-secondary/20 hover:text-secondary"
          aria-label="Alternar barra lateral"
        />
        <Separator
          orientation="vertical"
          className="mx-1 bg-secondary/30 data-[orientation=vertical]:h-4"
        />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  to="/home"
                  className="font-mono text-sm uppercase tracking-[0.2em] text-secondary/85 hover:text-secondary"
                >
                  trilha_neon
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

        <div className="ml-auto flex items-center gap-2.5">
          {isAdminMaster && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleReturnToAdmin}
              className="h-7 border-amber-400/55 bg-amber-500/12 px-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-amber-300 hover:bg-amber-500/22 hover:text-amber-200"
            >
              <ShieldCheck className="size-3.5" />
              VOLTAR_ADM
            </Button>
          )}

          <span className="hidden items-center gap-1.5 font-mono text-xs tracking-[0.2em] text-muted-foreground/80 md:inline-flex">
            <span className="ova-led size-1.5 text-primary" />
            REC // 60Hz
          </span>

          {import.meta.env.DEV && isDevPreview && (
            <Badge
              variant="outline"
              className="border-[#c4ff00]/50 bg-[#c4ff00]/12 font-mono text-xs uppercase tracking-[0.18em] text-[#c4ff00] shadow-[0_0_12px_rgba(196,255,0,0.2)]"
            >
              dev // {role === "admin_master" ? "adm" : "estudante"}
            </Badge>
          )}

          <Badge
            variant="outline"
            className="gap-1.5 border-secondary/50 bg-secondary/12 font-mono text-xs uppercase tracking-[0.2em] text-secondary shadow-[0_0_14px_rgba(0,245,255,0.22)]"
          >
            <span className="ova-led size-1.5 text-secondary" />
            v2.0 // online
          </Badge>
        </div>
      </div>
    </header>
  );
}
