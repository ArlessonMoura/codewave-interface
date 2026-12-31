import { useMemo } from "react";
import { Link, useLocation } from "react-router";
import { HelpCircle, LayoutDashboard } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavMain } from "@/components/dashboard/NavMain";
import { NavUser } from "@/components/dashboard/NavUser";
import { useAuth } from "@/context/AuthContext";
import { useTrackBlocks } from "@/hooks/useTrackBlocks";

export function AppSidebar(props) {
  const location = useLocation();
  const { isAdminMaster, multiAccess } = useAuth();
  const allBlocks = useTrackBlocks(null);

  const visibleBlocks = useMemo(() => {
    const allowedJourneyIds = isAdminMaster
      ? null
      : new Set(
          (multiAccess?.activeEnrollments ?? [])
            .map((e) => e.cohort?.journey_id)
            .filter(Boolean)
        );

    const scoped =
      allowedJourneyIds && allowedJourneyIds.size > 0
        ? allBlocks.filter(
            (b) => !b.journey_id || allowedJourneyIds.has(b.journey_id)
          )
        : allBlocks;

    // Deduplica blocos de mesmo slug entre múltiplas trilhas matriculadas
    const bySlug = new Map();
    for (const block of scoped) {
      if (!bySlug.has(block.slug)) {
        bySlug.set(block.slug, block);
      }
    }
    return [...bySlug.values()];
  }, [allBlocks, isAdminMaster, multiAccess?.activeEnrollments]);

  const navMainItems = useMemo(() => {
    const overview = {
      id: "all",
      title: "Visão Geral",
      code: "00",
      to: "/home",
      category: "all",
      icon: LayoutDashboard,
    };

    const dynamicBlocks = visibleBlocks.map((block, idx) => ({
      id: block.id || block.slug,
      title: block.label || block.name,
      code: String(idx + 1).padStart(2, "0"),
      to: `/home?categoria=${block.slug}`,
      category: block.slug,
      iconName: block.icon_name,
      iconUrl: block.icon_url,
    }));

    return [overview, ...dynamicBlocks];
  }, [visibleBlocks]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="pb-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5 hover:bg-primary/15 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <Link to="/home">
                <div className="ova-icon-dock flex size-9 shrink-0 items-center justify-center rounded-lg p-1 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0.5">
                  <BrandLogo className="size-7 drop-shadow-[0_0_8px_rgba(0,245,255,0.75)] group-data-[collapsible=icon]:size-6" />
                </div>
                <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="ova-chromatic-title truncate font-mono text-lg font-bold tracking-[0.14em]">
                    CODE_WAVE
                  </span>
                  <span className="flex items-center gap-1.5 truncate font-mono text-[11px] uppercase tracking-[0.18em] text-secondary/85">
                    <span className="ova-led size-1.5 text-[#c4ff00]" />
                    ESCOLA_DEV // コード
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="ova-laser-line mt-1 opacity-75" aria-hidden="true" />
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMainItems} />

        <SidebarGroup className="pt-0">
          <SidebarGroupLabel className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.24em] text-secondary/75">
            <span>COMANDO // ナビ</span>
            <span className="text-[10px] text-primary/80">HUD</span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Fila de Dúvidas para o Meet"
                  isActive={location.pathname === "/duvidas"}
                  className="h-9 rounded-lg border border-transparent transition-all duration-200 hover:border-secondary/35 hover:bg-secondary/10 hover:text-secondary"
                >
                  <Link to="/duvidas">
                    <HelpCircle
                      className={
                        location.pathname === "/duvidas"
                          ? "size-4 text-secondary drop-shadow-[0_0_8px_rgba(0,245,255,0.9)]"
                          : "size-4 text-muted-foreground"
                      }
                    />
                    <span className="flex-1 truncate">Dúvidas do Meet</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="pt-2">
        <div className="ova-laser-line mb-1 opacity-55" aria-hidden="true" />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
