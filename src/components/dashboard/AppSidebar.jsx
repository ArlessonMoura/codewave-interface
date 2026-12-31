import { useMemo } from "react";
import { Link, useLocation } from "react-router";
import {
  HelpCircle,
  LayoutDashboard,
  Orbit,
} from "lucide-react";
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
import { useActiveJourney } from "@/hooks/useActiveJourney";
import { useTrackBlocks } from "@/hooks/useTrackBlocks";

export function AppSidebar(props) {
  const location = useLocation();
  const { journeys, activeJourney, setActiveJourneyId } = useActiveJourney();
  const blocks = useTrackBlocks(activeJourney?.id);

  const navMainItems = useMemo(() => {
    const overview = {
      id: "all",
      title: "Visão Geral",
      code: "00",
      to: "/home",
      category: "all",
      icon: LayoutDashboard,
    };

    const dynamicBlocks = blocks.map((block, idx) => ({
      id: block.id || block.slug,
      title: block.label || block.name,
      code: String(idx + 1).padStart(2, "0"),
      to: `/home?categoria=${block.slug}`,
      category: block.slug,
      iconName: block.icon_name,
      iconUrl: block.icon_url,
    }));

    return [overview, ...dynamicBlocks];
  }, [blocks]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="pb-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5 hover:bg-primary/15"
            >
              <Link to="/home">
                <div className="ova-icon-dock flex size-9 shrink-0 items-center justify-center rounded-lg p-1">
                  <BrandLogo className="size-7 drop-shadow-[0_0_8px_rgba(0,245,255,0.75)]" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="ova-chromatic-title truncate font-mono text-lg font-bold tracking-[0.14em]">
                    CODE_WAVE
                  </span>
                  <span className="flex items-center gap-1.5 truncate font-mono text-[11px] uppercase tracking-[0.18em] text-secondary/85">
                    <span className="ova-led size-1.5 text-[#c4ff00]" />
                    {activeJourney?.name || "Trilha Neon"} // ネオン
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="ova-laser-line mt-1 opacity-75" aria-hidden="true" />
        {journeys.length > 1 && (
          <div className="px-1.5 pt-2 group-data-[collapsible=icon]:hidden">
            <select
              aria-label="Alternar jornada"
              value={activeJourney?.id || ""}
              onChange={(e) => setActiveJourneyId(e.target.value)}
              className="ova-input-hud h-8 w-full rounded-md px-2 font-mono text-xs text-foreground"
            >
              {journeys.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMainItems} />

        <SidebarGroup className="pt-0">
          <SidebarGroupLabel className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.24em] text-amber-300/80">
            <span>COMANDO // ナビ</span>
            <span className="text-[10px] text-secondary">HUD</span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip="Mapa da Jornada Neon"
                  isActive={location.pathname === "/mapa"}
                  className="h-9 rounded-lg border border-transparent transition-all duration-200 hover:border-secondary/35 hover:bg-secondary/10 hover:text-secondary"
                >
                  <Link to="/mapa">
                    <Orbit
                      className={
                        location.pathname === "/mapa"
                          ? "size-4 text-secondary drop-shadow-[0_0_8px_rgba(0,245,255,0.9)]"
                          : "size-4 text-muted-foreground"
                      }
                    />
                    <span className="flex-1 truncate">Mapa da Jornada</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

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
