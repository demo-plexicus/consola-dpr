import { AppRouter, useCurrentRoute } from "@/app/router";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useMobileMenu } from "@/hooks/use-mobile-menu";
import { usePathname } from "@/hooks/use-pathname";

export function AppShell() {
  const pathname = usePathname();
  const currentRoute = useCurrentRoute();
  const mobileMenu = useMobileMenu();

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <Sidebar pathname={pathname} mobileOpen={mobileMenu.isOpen} onCloseMobile={mobileMenu.close} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={currentRoute.title}
          description={currentRoute.description}
          onOpenSidebar={mobileMenu.open}
        />
        <AppRouter />
      </div>
    </div>
  );
}
