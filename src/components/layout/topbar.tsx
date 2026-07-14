import { Building2, CalendarDays, ChevronDown, LogOut, Shield } from "lucide-react";
import { formatLongDate } from "@/lib/formatters";
import { useAppState } from "@/app/app-state";
import { navigate } from "@/hooks/use-pathname";
import { useState, useRef, useEffect } from "react";

type TopbarProps = {
  title: string;
  description: string;
  onOpenSidebar: () => void;
};

export function Topbar({ title, description, onOpenSidebar }: TopbarProps) {
  const { session } = useAppState();
  const appState = useAppState();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const handleSignOut = async () => {
   // console.log("1. Sign out button clicked");
    try {
      navigate("/login");
      localStorage.clear();
      sessionStorage.clear();
      await appState.signOut();
      // console.log("2. signOut() function finished executing successfully");
    } catch (error) {
      navigate("/login");
      console.error("Error during sign out:", error);
    }
  };


  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = session.name.slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 md:px-8">

        {/* Logo */}
        <div className="flex items-center gap-2.5">
          {/* <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
            <Shield className="h-4 w-4 text-blue-600" />
          </div> */}
          {/* <span className="text-[15px] font-medium text-slate-900">DPR</span> */}
        </div>

        {/* Right */}
        <div className="flex items-center gap-5">

          {/* Fecha */}
          {/* <div className="hidden items-center gap-1.5 text-[13px] text-slate-500 md:flex">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <span>{formatLongDate(new Date())}</span>
          </div>

          <div className="hidden h-7 w-px bg-slate-200 md:block" /> */}

          {/* Organización */}
          <div className="hidden items-center gap-1.5 text-[13px] md:flex">
            <Building2 className="h-4 w-4 text-slate-400" />
            <span className="font-medium text-slate-700">{session.area ? `${session.area} - ${session.organization}` : session.organization}</span>
          </div>

          <div className="hidden h-7 w-px bg-slate-200 md:block" />

          {/* User dropdown */}
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-2 pr-3 transition-colors hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-[11px] font-medium text-blue-700">
                {initials}
              </div>
              <div className="text-left leading-tight">
                <div className="text-[13px] font-medium text-slate-800">
                  {session.name.split(" ")[0]} {session.name.split(" ")[1]?.[0]}.
                </div>
                <div className="text-[11px] text-slate-500">{session.role}</div>
              </div>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {open && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">

                {/* Header del dropdown */}
                <div className="border-b border-slate-100 px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-[13px] font-medium text-blue-700">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-slate-800">{session.email}</div>
                      <div className="text-[12px] text-slate-500">{session.role}</div>
                    </div>
                  </div>
                </div>

                {/* Organización */}
                <div className="px-3 py-2">
                  <div className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2">
                    <Building2 className="h-4 w-4 flex-shrink-0 text-slate-400" />
                    <div>
                      <div className="text-[11px] text-slate-400">Organización</div>
                      <div className="text-[13px] font-medium text-slate-700">{session.organization}</div>
                    </div>
                  </div>
                </div>

                {/* Cerrar sesión */}
                <div className="border-t border-slate-100 px-3 pb-3">
                  <button
                    onClick={handleSignOut}
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13px] text-red-600 transition-colors hover:bg-red-50"
                  >
                     <LogOut className="h-4 w-4" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}