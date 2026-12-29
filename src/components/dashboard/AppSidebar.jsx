import { useMemo } from "react";
import { Link } from "react-router";
import { LayoutDashboard, Terminal } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavMain } from "@/components/dashboard/NavMain";
import { NavUser } from "@/components/dashboard/NavUser";
import { useTrackBlocks } from "@/hooks/useTrackBlocks";

export function AppSidebar(props) {
  const blocks = useTrackBlocks();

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
                <div className="ova-icon-dock flex size-9 shrink-0 items-center justify-center rounded-lg text-secondary">
                  <Terminal className="size-4 drop-shadow-[0_0_8px_rgba(0,245,255,0.85)]" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="ova-chromatic-title truncate font-mono text-lg font-bold tracking-[0.14em]">
                    TRILHA_NEON
                  </span>
                  <span className="flex items-center gap-1.5 truncate font-mono text-[11px] tracking-[0.2em] text-secondary/80">
                    <span className="ova-led size-1.5 text-[#c4ff00]" />
                    CODEWAVE // ネオン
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
      </SidebarContent>

      <SidebarFooter className="pt-2">
        <div className="ova-laser-line mb-1 opacity-55" aria-hidden="true" />
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
