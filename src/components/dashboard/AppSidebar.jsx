import { Link } from "react-router";
import {
  BookOpen,
  Code2,
  LayoutDashboard,
  Server,
  Sparkles,
  Terminal,
} from "lucide-react";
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

const navMainItems = [
  {
    title: "Visão Geral",
    code: "00",
    to: "/home",
    category: "all",
    icon: LayoutDashboard,
  },
  {
    title: "Fundamentos",
    code: "01",
    to: "/home?categoria=fundamentos",
    category: "fundamentos",
    icon: BookOpen,
  },
  {
    title: "Front-end",
    code: "02",
    to: "/home?categoria=frontend",
    category: "frontend",
    icon: Code2,
  },
  {
    title: "Back-end",
    code: "03",
    to: "/home?categoria=backend",
    category: "backend",
    icon: Server,
  },
  {
    title: "Especial (Extra)",
    code: "04",
    to: "/home?categoria=especial",
    category: "especial",
    icon: Sparkles,
  },
];

export function AppSidebar(props) {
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
