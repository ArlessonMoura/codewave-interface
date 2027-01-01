import PropTypes from "prop-types";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ChevronsUpDown, Clapperboard, LogOut, UserCog } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/AuthContext";
import { triggerNeuralBootTransition } from "@/lib/bootTransition";

function getInitials(email) {
  if (!email) return "TN";
  const prefix = email.split("@")[0] || "TN";
  return prefix.slice(0, 2).toUpperCase();
}

export function NavUser({ profilePath = "/perfil" }) {
  const { isMobile } = useSidebar();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const email = user?.email ?? "membro@neon.com";
  const displayName =
    profile?.full_name?.trim() || email.split("@")[0] || "Membro Neon";
  const avatarUrl = profile?.avatar_url ?? "";
  const initials = getInitials(profile?.full_name || email);

  async function handleSignOut() {
    try {
      await signOut();
      toast.success("SESSÃO_ENCERRADA");
      navigate("/login", { replace: true });
    } catch {
      toast.error("ERRO_AO_ENCERRAR_SESSÃO");
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="rounded-lg border border-primary/25 bg-primary/8 transition-all hover:border-secondary/50 hover:bg-secondary/12 data-[state=open]:border-secondary/60 data-[state=open]:bg-secondary/15 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent"
            >
              <Avatar className="size-8 shrink-0 rounded-lg ring-1 ring-primary/50 group-data-[collapsible=icon]:size-7">
                {avatarUrl && (
                  <AvatarImage
                    src={avatarUrl}
                    alt={displayName}
                    className="rounded-lg object-cover"
                  />
                )}
                <AvatarFallback className="rounded-lg bg-gradient-to-br from-primary/35 to-secondary/30 font-mono text-xs font-bold text-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-mono text-base tracking-wider text-foreground">
                  {displayName}
                </span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {email}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-secondary/80 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="ova-glass-panel min-w-56 rounded-xl border-secondary/40"
            side={isMobile ? "bottom" : "left"}
            align="end"
            sideOffset={6}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2.5 px-2.5 py-2 text-left text-sm">
                <Avatar className="size-8 rounded-lg ring-1 ring-secondary/50">
                  {avatarUrl && (
                    <AvatarImage
                      src={avatarUrl}
                      alt={displayName}
                      className="rounded-lg object-cover"
                    />
                  )}
                  <AvatarFallback className="rounded-lg bg-gradient-to-br from-primary/35 to-secondary/30 font-mono text-sm font-bold text-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-mono text-base tracking-wider text-foreground">
                    {displayName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-secondary/20" />

            <DropdownMenuGroup>
              <DropdownMenuItem
                onSelect={() => navigate(profilePath)}
                className="cursor-pointer font-mono text-sm tracking-wider"
              >
                <UserCog className="text-secondary" />
                <span>EDITAR_PERFIL</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => triggerNeuralBootTransition({ force: true })}
                className="cursor-pointer font-mono text-sm tracking-wider"
              >
                <Clapperboard className="text-primary" />
                <span>REVER_ABERTURA</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="bg-secondary/20" />

            <DropdownMenuItem
              variant="destructive"
              onSelect={handleSignOut}
              className="cursor-pointer font-mono text-sm tracking-wider"
            >
              <LogOut />
              <span>ENCERRAR_SESSÃO</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

NavUser.propTypes = {
  profilePath: PropTypes.string,
};
