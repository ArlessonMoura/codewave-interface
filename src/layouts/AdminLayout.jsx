import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  BarChart3,
  Code2,
  Eye,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { NavUser } from "@/components/dashboard/NavUser";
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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { useBootTransition } from "@/lib/bootTransition";

const ADMIN_NAV = [
  { title: "Visão Executiva (BI)", code: "01", to: "/admin", icon: BarChart3 },
  {
    title: "Alunos & Financeiro",
    code: "02",
    to: "/admin/alunos",
    icon: Users,
  },
  { title: "Turmas", code: "03", to: "/admin/turmas", icon: GraduationCap },
  { title: "Convites", code: "04", to: "/admin/convites", icon: KeyRound },
  { title: "Studio Code Wave", code: "05", to: "/admin/studio", icon: Code2 },
  { title: "Dúvidas Meet", code: "06", to: "/admin/duvidas", icon: HelpCircle },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDevPreview, setViewAsStudent } = useAuth();
  const { phase } = useBootTransition();
  const isRevealing = phase === "revealing";

  const currentNav = location.pathname.startsWith("/admin/perfil")
    ? { title: "Editar Perfil" }
    : (ADMIN_NAV.find((item) =>
        item.to === "/admin"
          ? location.pathname === "/admin"
          : location.pathname.startsWith(item.to)
      ) ?? ADMIN_NAV[0]);

  function handleViewAsStudent() {
    setViewAsStudent(true);
    navigate("/home");
  }

  return (
    <SidebarProvider
      data-boot-reveal={isRevealing ? "true" : undefined}
      className="ova-stage has-data-[variant=inset]:bg-transparent"
      style={{
        "--sidebar-width": "21rem",
        "--header-height": "3.75rem",
      }}
    >
      <div aria-hidden="true" className="ova-horizon-grid" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-orb ova-orb-amber" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      <SidebarInset className="ova-glass-inset z-10 overflow-hidden">
        <header className="flex h-(--header-height) shrink-0 items-center gap-2 bg-black/25 px-4 backdrop-blur-md transition-[width,height] ease-linear lg:px-6">
          <div className="flex w-full items-center gap-2">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <BreadcrumbLink asChild>
                    <Link
                      to="/admin"
                      className="font-mono text-sm uppercase tracking-[0.2em] text-secondary/85 hover:text-secondary"
                    >
                      code_wave
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden text-primary/70 sm:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="font-mono text-base uppercase tracking-[0.16em] text-foreground">
                    {currentNav.title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="ml-auto flex items-center gap-2">
              {import.meta.env.DEV && isDevPreview && (
                <Badge
                  variant="outline"
                  className="hidden border-[#c4ff00]/50 bg-[#c4ff00]/12 font-mono text-xs uppercase tracking-[0.18em] text-[#c4ff00] shadow-[0_0_12px_rgba(196,255,0,0.2)] lg:inline-flex"
                >
                  dev // adm
                </Badge>
              )}
              <Badge
                variant="outline"
                className="hidden gap-1.5 border-secondary/50 bg-secondary/12 font-mono text-xs uppercase tracking-[0.2em] text-secondary shadow-[0_0_14px_rgba(0,245,255,0.22)] md:inline-flex"
              >
                <span className="ova-led size-1.5 text-secondary" />
                v2.0 // governança
              </Badge>
              <Separator
                orientation="vertical"
                className="mx-1 bg-secondary/30 data-[orientation=vertical]:h-4"
              />
              <SidebarTrigger
                side="right"
                className="-mr-1 border border-secondary/30 bg-secondary/10 text-secondary hover:border-secondary hover:bg-secondary/20 hover:text-secondary"
                aria-label="Alternar barra lateral administrativa"
              />
            </div>
          </div>
        </header>

        <div className="ova-laser-line shrink-0" aria-hidden="true" />

        <div className="flex flex-1 flex-col">
          <div className="ova-boot-main @container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
            <Outlet />
          </div>
        </div>
      </SidebarInset>

      <Sidebar side="right" variant="inset" collapsible="icon" className="z-20">
        <SidebarHeader className="pb-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                size="lg"
                className="data-[slot=sidebar-menu-button]:p-1.5 hover:bg-primary/15 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
              >
                <Link to="/admin">
                  <div className="ova-icon-dock flex size-9 shrink-0 items-center justify-center rounded-lg p-1 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0.5">
                    <BrandLogo className="size-7 drop-shadow-[0_0_8px_rgba(0,245,255,0.75)] group-data-[collapsible=icon]:size-6" />
                  </div>
                  <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="ova-chromatic-title truncate font-mono text-lg font-bold tracking-[0.14em]">
                      CODE_WAVE
                    </span>
                    <span className="flex items-center gap-1.5 truncate font-mono text-[11px] uppercase tracking-[0.18em] text-secondary/85">
                      <span className="ova-led size-1.5 text-[#c4ff00]" />
                      ADM_MASTER // マスター
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="ova-laser-line mt-1 opacity-75" aria-hidden="true" />
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="flex flex-col gap-2.5">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    tooltip="Alternar para visão de estudante"
                    onClick={handleViewAsStudent}
                    className="ova-btn-cyber h-9 font-mono text-sm font-bold uppercase tracking-[0.16em]"
                  >
                    <Eye className="size-4" />
                    <span>Ver_como_Estudante</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <SidebarGroupLabel className="mt-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.24em] text-secondary/75">
                <span>PAINEL // コマンド</span>
                <span className="text-[10px] text-primary/80">
                  CH.{String(ADMIN_NAV.length).padStart(2, "0")}
                </span>
              </SidebarGroupLabel>

              <SidebarMenu className="gap-1">
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/admin"
                      ? location.pathname === "/admin"
                      : location.pathname.startsWith(item.to);

                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        isActive={isActive}
                        className="h-9 rounded-lg border border-transparent transition-all duration-200 hover:border-secondary/35 hover:bg-secondary/10 hover:text-secondary"
                      >
                        <Link to={item.to}>
                          <Icon
                            className={
                              isActive
                                ? "size-4 text-secondary drop-shadow-[0_0_8px_rgba(0,245,255,0.9)]"
                                : "size-4 text-muted-foreground"
                            }
                          />
                          <span className="flex-1 truncate">{item.title}</span>
                          <span className="font-mono text-xs tracking-widest text-muted-foreground/70 group-data-[collapsible=icon]:hidden">
                            {item.code}
                          </span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="pt-2">
          <div className="ova-laser-line mb-1 opacity-55" aria-hidden="true" />
          <NavUser profilePath="/admin/perfil" />
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}
