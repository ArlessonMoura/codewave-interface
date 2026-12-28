import { Link, useLocation, useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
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
import { TECH_CATEGORIES } from "@/data/technologies";

export function SiteHeader() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { isDevPreview } = useAuth();
  const activeCategoryId = searchParams.get("categoria") || "all";

  const categoryObj = TECH_CATEGORIES.find((c) => c.id === activeCategoryId);

  let currentPageLabel = "Visão Geral";
  if (location.pathname === "/perfil") {
    currentPageLabel = "Editar Perfil";
  } else if (activeCategoryId !== "all" && categoryObj) {
    currentPageLabel = categoryObj.label;
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b border-border/60 px-4 transition-[width,height] ease-linear lg:px-6">
      <div className="flex w-full items-center gap-2">
        <SidebarTrigger className="-ml-1" aria-label="Alternar barra lateral" />
        <Separator
          orientation="vertical"
          className="mx-1 data-[orientation=vertical]:h-4"
        />

        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  to="/home"
                  className="font-mono text-sm uppercase tracking-wider"
                >
                  trilha_neon
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-medium">
                {currentPageLabel}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-2">
          {import.meta.env.DEV && isDevPreview && (
            <Badge
              variant="outline"
              className="border-emerald-400/40 bg-emerald-500/10 font-mono text-xs uppercase tracking-widest text-emerald-300"
            >
              dev_preview
            </Badge>
          )}
          <Badge
            variant="outline"
            className="border-secondary/40 bg-secondary/10 font-mono text-xs uppercase tracking-widest text-secondary"
          >
            v1.0 // ativo
          </Badge>
        </div>
      </div>
    </header>
  );
}
