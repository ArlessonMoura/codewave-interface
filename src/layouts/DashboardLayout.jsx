import { Outlet } from "react-router";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { SiteHeader } from "@/components/dashboard/SiteHeader";

export default function DashboardLayout() {
  return (
    <SidebarProvider
      className="ova-stage has-data-[variant=inset]:bg-transparent"
      style={{
        "--sidebar-width": "16.5rem",
        "--header-height": "3.75rem",
      }}
    >
      {/* Camadas atmosféricas animadas (Synthwave 3D Grid + Orbs + CRT Scanlines) */}
      <div aria-hidden="true" className="ova-horizon-grid" />
      <div aria-hidden="true" className="ova-orb ova-orb-pink" />
      <div aria-hidden="true" className="ova-orb ova-orb-cyan" />
      <div aria-hidden="true" className="ova-orb ova-orb-amber" />
      <div aria-hidden="true" className="ova-crt-overlay" />

      <AppSidebar variant="inset" className="z-20" />

      <SidebarInset className="ova-glass-inset z-10 overflow-hidden">
        <SiteHeader />
        <div className="ova-laser-line shrink-0" aria-hidden="true" />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
