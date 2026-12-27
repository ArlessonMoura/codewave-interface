import PropTypes from "prop-types";
import { Link, useLocation, useSearchParams } from "react-router";
import { Compass } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function NavMain({ items }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("categoria") || "all";

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Explorar todas as trilhas"
              className="bg-primary text-primary-foreground shadow-[0_0_16px_rgba(255,0,217,0.35)] hover:bg-primary/90 hover:text-primary-foreground"
            >
              <Link to="/home">
                <Compass />
                <span className="font-mono text-sm font-bold uppercase tracking-wider">
                  Explorar_Trilhas
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <SidebarGroupLabel className="mt-2 font-mono uppercase tracking-widest text-muted-foreground">
          Trilhas
        </SidebarGroupLabel>

        <SidebarMenu>
          {items.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === "/home" && activeCategory === item.category;

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  isActive={isActive}
                >
                  <Link to={item.to}>
                    <Icon />
                    <span>{item.title}</span>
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
      title: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      icon: PropTypes.elementType.isRequired,
    })
  ).isRequired,
};
