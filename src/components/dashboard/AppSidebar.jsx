import { Link } from "react-router";
import {
  BookOpen,
  Code2,
  Database,
  LayoutDashboard,
  Server,
  Terminal,
  UserCog,
  Wrench,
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
import { NavSecondary } from "@/components/dashboard/NavSecondary";
import { NavUser } from "@/components/dashboard/NavUser";

const navMainItems = [
  {
    title: "Visão Geral",
    to: "/home",
    category: "all",
    icon: LayoutDashboard,
  },
  {
    title: "Frontend",
    to: "/home?categoria=frontend",
    category: "frontend",
    icon: Code2,
  },
  {
    title: "Backend",
    to: "/home?categoria=backend",
    category: "backend",
    icon: Server,
  },
  {
    title: "Bancos de Dados",
    to: "/home?categoria=database",
    category: "database",
    icon: Database,
  },
  {
    title: "Desktop & DevOps",
    to: "/home?categoria=tools",
    category: "tools",
    icon: Wrench,
  },
];

const navSecondaryItems = [
  {
    title: "Meu Perfil",
    to: "/perfil",
    icon: UserCog,
  },
  {
    title: "Catálogo Completo",
    to: "/home#catalogo",
    icon: BookOpen,
  },
];

export function AppSidebar(props) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:p-1.5"
            >
              <Link to="/home">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary/20 text-primary ring-1 ring-primary/40">
                  <Terminal className="size-4" />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-mono text-base font-bold tracking-wider text-foreground">
                    TRILHA_NEON
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    CodeWave v1.0
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMainItems} />
        <NavSecondary items={navSecondaryItems} className="mt-auto" />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
