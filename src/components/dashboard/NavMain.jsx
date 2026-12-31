import PropTypes from "prop-types";
import { Link, useLocation, useMatch, useSearchParams } from "react-router";
import { Compass } from "lucide-react";
import { BlockIcon } from "@/components/BlockIcon";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { contentService } from "@/services/contentService";

export function NavMain({ items }) {
  const location = useLocation();
  const trackMatch = useMatch("/trilha/:slug");
  const lessonMatch = useMatch("/trilha/:slug/aula/:lessonSlug");
  const [searchParams] = useSearchParams();
  const trackSlug = trackMatch?.params?.slug || lessonMatch?.params?.slug;
  const activeTrack = trackSlug
    ? contentService.getCachedTrackMeta(trackSlug)
    : null;
  const activeCategory =
    activeTrack?.category || searchParams.get("categoria") || "all";

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Explorar todas as trilhas da Code Wave"
              isActive={location.pathname.startsWith("/trilhas")}
              className="ova-btn-cyber h-9 font-mono text-sm font-bold uppercase tracking-[0.16em]"
            >
              <Link to="/trilhas">
                <Compass className="size-4" />
                <span>Explorar_Trilhas</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarGroupLabel className="mt-2 flex items-center justify-between font-mono text-xs uppercase tracking-[0.24em] text-secondary/75">
          <span>CANAL // トラック</span>
          <span className="text-[10px] text-primary/80">
            CH.{String(items.length).padStart(2, "0")}
          </span>
        </SidebarGroupLabel>

        <SidebarMenu className="gap-1">
          {items.map((item) => {
            const StaticIcon = item.icon;
            const isActive =
              (location.pathname === "/home" || Boolean(activeTrack)) &&
              activeCategory === item.category;
            const iconClass = isActive
              ? "size-4 text-secondary drop-shadow-[0_0_8px_rgba(0,245,255,0.9)]"
              : "size-4 text-muted-foreground";

            return (
              <SidebarMenuItem key={item.id || item.category}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  isActive={isActive}
                  className="h-9 rounded-lg border border-transparent transition-all duration-200 hover:border-secondary/35 hover:bg-secondary/10 hover:text-secondary"
                >
                  <Link to={item.to}>
                    {StaticIcon ? (
                      <StaticIcon className={iconClass} />
                    ) : (
                      <BlockIcon
                        iconName={item.iconName}
                        iconUrl={item.iconUrl}
                        className={iconClass}
                      />
                    )}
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
  );
}

NavMain.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      title: PropTypes.string.isRequired,
      code: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      icon: PropTypes.elementType,
      iconName: PropTypes.string,
      iconUrl: PropTypes.string,
    })
  ).isRequired,
};
