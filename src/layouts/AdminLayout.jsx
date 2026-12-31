import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  BarChart3,
  Code2,
  Eye,
  GraduationCap,
  HelpCircle,
  KeyRound,
  LogOut,
  UserCog,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const { user, profile, isDevPreview, setViewAsStudent, signOut } = useAuth();

  const currentNav = location.pathname.startsWith("/admin/perfil")
    ? { title: "Meu Perfil e Avatar" }
    : (ADMIN_NAV.find((item) =>
        item.to === "/admin"
          ? location.pathname === "/admin"
          : location.pathname.startsWith(item.to)
      ) ?? ADMIN_NAV[0]);

  const adminName =
    profile?.full_name?.trim() || user?.email?.split("@")[0] || "Adm Master";
  const adminInitials = adminName.slice(0, 2).toUpperCase();
  const adminAvatarUrl = profile?.avatar_url ?? "";

  function handleViewAsStudent() {
    setViewAsStudent(true);
    navigate("/home");
  }

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <SidebarProvider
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
        <header className="flex h-(--header-height) shrink-0 items-center gap-2 bg-black/25 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-2 font-mono text-sm uppercase tracking-[0.18em]">
            <span className="hidden text-amber-300 sm:inline">adm_master</span>
            <span className="hidden text-primary/70 sm:inline">/</span>
            <span className="text-foreground">{currentNav.title}</span>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {import.meta.env.DEV && isDevPreview && (
              <Badge
                variant="outline"
                className="border-amber-400/55 bg-amber-500/12 font-mono text-xs uppercase tracking-[0.18em] text-amber-300"
              >
                dev // adm_master
              </Badge>
            )}
            <Badge
              variant="outline"
              className="gap-1.5 border-secondary/50 bg-secondary/12 font-mono text-xs uppercase tracking-[0.18em] text-secondary"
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
              className="-mr-1 border border-secondary/30 bg-secondary/10 text-secondary hover:border-secondary hover:bg-secondary/20"
              aria-label="Alternar barra lateral administrativa"
            />
          </div>
        </header>

        <div className="ova-laser-line shrink-0" aria-hidden="true" />

        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-5 p-4 md:p-6">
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
                className="data-[slot=sidebar-menu-button]:p-1.5 hover:bg-amber-500/12 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
              >
                <Link to="/admin">
                  <div className="ova-icon-dock flex size-9 shrink-0 items-center justify-center rounded-lg p-1 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0.5">
                    <BrandLogo
                      variant="admin"
                      className="size-7 drop-shadow-[0_0_8px_rgba(255,158,0,0.75)] group-data-[collapsible=icon]:size-6"
                    />
                  </div>
                  <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="ova-chromatic-title truncate font-mono text-lg font-bold tracking-[0.14em]">
                      CODE_WAVE
                    </span>
                    <span className="flex items-center gap-1.5 truncate font-mono text-[11px] tracking-[0.2em] text-amber-300/85">
                      <span className="ova-led size-1.5 text-amber-300" />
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
                    className="ova-btn-cyber h-9 font-mono text-xs font-bold uppercase tracking-[0.16em]"
                  >
                    <Eye className="size-4" />
                    <span>Ver_como_Estudante</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <SidebarGroupLabel className="mt-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.24em] text-amber-300/80">
                <span>PAINEL // コマンド</span>
                <span className="text-[10px] text-secondary">ADM</span>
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
                        className="h-9 rounded-lg border border-transparent transition-all hover:border-secondary/35 hover:bg-secondary/10 hover:text-secondary"
                      >
                        <Link to={item.to}>
                          <Icon
                            className={
                              isActive
                                ? "text-secondary"
                                : "text-muted-foreground"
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
          <div className="ova-laser-line mb-2 opacity-55" aria-hidden="true" />
          <div className="flex items-center justify-between gap-2 px-1.5 py-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:px-0">
            <Link
              to="/admin/perfil"
              title="Editar perfil e avatar do Adm Master"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-secondary/12 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0"
            >
              <Avatar className="size-9 shrink-0 rounded-lg ring-1 ring-amber-400/60 group-data-[collapsible=icon]:size-7">
                {adminAvatarUrl && (
                  <AvatarImage
                    src={adminAvatarUrl}
                    alt={adminName}
                    className="rounded-lg object-cover"
                  />
                )}
                <AvatarFallback className="rounded-lg bg-gradient-to-br from-amber-500/35 to-primary/35 font-mono text-xs font-bold text-foreground">
                  {adminInitials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <p className="truncate font-mono text-sm text-foreground">
                  {adminName}
                </p>
                <p className="flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-amber-300">
                  <UserCog className="size-3" />
                  Perfil / Avatar
                </p>
              </div>
            </Link>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={handleLogout}
              aria-label="Encerrar sessão"
              className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/15 hover:text-destructive group-data-[collapsible=icon]:hidden"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}
