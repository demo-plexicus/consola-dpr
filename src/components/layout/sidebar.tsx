import { LogOut, PanelLeftClose, ShieldCheck } from "lucide-react";
import { navigate } from "@/hooks/use-pathname";
import { useAppState } from "@/app/app-state";
import { cn } from "@/lib/cn";
import { useResolvedRoutes } from "./../../hooks/use-resolved-routes";

type SidebarProps = {
  pathname: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
};

export function Sidebar({ pathname, mobileOpen, onCloseMobile }: SidebarProps) {
  const { session, signOut } = useAppState();

  const { routes, isLoadingRole } = useResolvedRoutes();

  const visibleRoutes = routes.filter(
    (route) => route.showInSidebar && (!route.permKey || session.permissions[route.permKey]),
  );

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/30 transition lg:hidden",
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onCloseMobile}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-sidebar transition lg:sticky lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border/50 px-6">
          <div className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-primary">
            <ShieldCheck className="h-6 w-6" />
            <span>DPR</span>
          </div>
          <button
            className="rounded-md p-2 text-muted-foreground lg:hidden"
            onClick={onCloseMobile}
            type="button"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 py-4">
          <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Plataforma
          </div>

          <nav className="flex flex-col gap-1">
            {isLoadingRole ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-md px-3 py-2"
                >
                  <div className="h-4 w-4 shrink-0 rounded bg-slate-200 animate-pulse" />
                  <div
                    className="h-4 rounded bg-slate-200 animate-pulse"
                    style={{ width: `${50 + i * 10}%` }}
                  />
                </div>
              ))
            ) : (
              visibleRoutes.map((route) => {
                const isActive =
                  route.path === "/"
                    ? pathname === "/"
                    : pathname.startsWith(route.activePrefix ?? route.path);
                const Icon = route.icon;

                return (
                  <button
                    key={route.path}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-all duration-200",
                      isActive
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                    onClick={() => {
                      navigate(route.path);
                      onCloseMobile();
                    }}
                    type="button"
                  >
                    {Icon ? (
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground",
                        )}
                      />
                    ) : null}
                    <span className="truncate">{route.navigationLabel}</span>
                  </button>
                );
              })
            )}
          </nav>
        </div>

        {/* <div className="mt-auto border-t border-border/50 p-3">
          <div className="rounded-lg px-2 py-2 transition-colors hover:bg-sidebar-accent">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-sm font-medium text-primary">
                {session.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-foreground">{session.email}</div>
                <div className="truncate text-xs text-muted-foreground">{session.role}</div>
              </div>
            </div>
          </div>
          <button
            className="mt-2 inline-flex w-full items-center justify-start gap-2 rounded-md px-2 py-2 text-sm text-destructive transition-colors hover:bg-accent"
            onClick={() => {
              signOut();
              navigate("/login");
            }}
            type="button"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div> */}
      </aside>
    </>
  );
}