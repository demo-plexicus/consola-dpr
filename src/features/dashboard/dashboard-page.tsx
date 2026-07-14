import { Activity, AlertTriangle, CheckCircle, Users } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ActivityPanel } from "@/features/dashboard/components/activity-panel";
import { QuickLinks } from "@/features/dashboard/components/quick-links";
import { useEffect, useState } from "react";
import { apiGetInfoDashboard } from "@/api/ApiGetInfoDashboard";

const statCardMeta = [
  { title: "Total Evaluados", key: "totalEvaluados", icon: Users, color: "text-blue-600", bgColor: "bg-blue-600/10" },
  { title: "Procesos Abiertos", key: "openProcesses", icon: Activity, color: "text-amber-600", bgColor: "bg-amber-600/10" },
  { title: "Completados", key: "completedProcesses", icon: CheckCircle, color: "text-emerald-600", bgColor: "bg-emerald-600/10" },
  { title: "Con Alertas", key: "flaggedEvaluados", icon: AlertTriangle, color: "text-rose-600", bgColor: "bg-rose-600/10" },
] as const;

// ─── Skeleton stat card ───────────────────────────────────────────────────────
function SkeletonStatCard() {
  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="flex flex-col items-center justify-center space-y-4 pb-3 pt-6 text-center">
        {/* Icon placeholder */}
        <div className="h-11 w-11 rounded-2xl bg-slate-200 animate-pulse" />
        {/* Title placeholder */}
        <div className="h-3.5 w-28 rounded-md bg-slate-200 animate-pulse" />
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center pb-6 pt-2 text-center">
        {/* Value placeholder */}
        <div className="h-9 w-24 rounded-lg bg-slate-200 animate-pulse" />
      </CardContent>
    </Card>
  );
}

// ─── Skeleton activity row ────────────────────────────────────────────────────
function SkeletonActivityRow() {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/40 last:border-0">
      {/* Icon circle */}
      <div className="mt-0.5 h-8 w-8 shrink-0 rounded-full bg-slate-200 animate-pulse" />
      <div className="flex-1 space-y-2">
        {/* Title */}
        <div className="h-4 w-2/3 rounded-md bg-slate-200 animate-pulse" />
        {/* Subtitle */}
        <div className="h-3 w-1/3 rounded-md bg-slate-200 animate-pulse" />
        {/* Badges */}
        <div className="flex gap-2 pt-0.5">
          <div className="h-5 w-20 rounded-full bg-slate-200 animate-pulse" />
          <div className="h-5 w-24 rounded-full bg-slate-200 animate-pulse" />
        </div>
      </div>
      {/* Date */}
      <div className="h-3 w-12 rounded-md bg-slate-200 animate-pulse mt-1" />
    </div>
  );
}

// ─── Skeleton quick links ─────────────────────────────────────────────────────
function SkeletonQuickLinks() {
  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader className="pb-3">
        <div className="h-5 w-36 rounded-md bg-slate-200 animate-pulse" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 rounded-xl border border-border/50 p-4"
          >
            <div className="h-9 w-9 shrink-0 rounded-full bg-slate-200 animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded-md bg-slate-200 animate-pulse" />
              <div className="h-3 w-3/4 rounded-md bg-slate-200 animate-pulse" />
            </div>
            <div className="h-4 w-4 rounded bg-slate-200 animate-pulse" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ─── Skeleton activity panel (chart + stats side) ─────────────────────────────
function SkeletonActivityPanel() {
  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      {/* Left: list */}
      <div className="flex-1 space-y-0 divide-y divide-border/40">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonActivityRow key={i} />
        ))}
      </div>

      {/* Right: chart + mini stats */}
      <div className="w-full lg:w-56 shrink-0 space-y-4">
        {/* Chart area */}
        <div>
          <div className="h-3 w-40 rounded bg-slate-200 animate-pulse mb-3" />
          <div className="flex items-end gap-1 h-32">
            {[60, 90, 50, 130, 80, 110, 70].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-slate-200 animate-pulse"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          {/* X-axis labels */}
          <div className="flex justify-between mt-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-2.5 w-14 rounded bg-slate-200 animate-pulse" />
            ))}
          </div>
        </div>

        {/* Mini stat cards */}
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border/50 p-3 space-y-2">
              <div className="h-2.5 w-16 rounded bg-slate-200 animate-pulse" />
              <div className="h-6 w-10 rounded-md bg-slate-200 animate-pulse" />
            </div>
          ))}
        </div>

        {/* Alerts section */}
        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-slate-200 animate-pulse" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2">
              <div className="h-3.5 w-32 rounded bg-slate-200 animate-pulse" />
              <div className="h-5 w-7 rounded-full bg-slate-200 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Full dashboard skeleton ──────────────────────────────────────────────────
function DashboardSkeleton() {
  return (
    <PageShell>
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-4 w-72 rounded-md bg-slate-200 animate-pulse" />
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>

        {/* Bottom panels */}
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="border-border/50 shadow-sm lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="space-y-1.5">
                <div className="h-5 w-40 rounded-md bg-slate-200 animate-pulse" />
                <div className="h-3 w-56 rounded-md bg-slate-200 animate-pulse" />
              </div>
            </CardHeader>
            <CardContent>
              <SkeletonActivityPanel />
            </CardContent>
          </Card>

          <SkeletonQuickLinks />
        </div>
      </div>
    </PageShell>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const [data, setData] = useState<any>();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await apiGetInfoDashboard();
        setData(result);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };
    fetchData();
  }, []);

  if (!data) return <DashboardSkeleton />;

  return (
    <PageShell>
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Panel Estadistico</h1>
          <p className="mt-1 text-muted-foreground">Resumen de operaciones de la consola.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {statCardMeta.map((stat) => {
            const Icon = stat.icon;
            const value = data?.stats?.[stat.key] ?? 0;

            return (
              <Card
                key={stat.title}
                className="border-border/50 shadow-sm transition-shadow hover:shadow-md"
              >
                <CardHeader className="flex flex-col items-center justify-center space-y-4 pb-3 pt-6 text-center">
                  <div className={`rounded-2xl p-3 ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <CardTitle className="text-sm font-medium leading-none text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center pb-6 pt-2 text-center">
                  <div className="font-display text-3xl font-bold tracking-tight text-foreground">
                    {value.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="border-border/50 shadow-sm lg:col-span-2">
            <CardHeader className="pb-3">
              <div>
                <CardTitle className="font-display">Actividad Reciente</CardTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Eventos operativos recientes de la plataforma
                </p>
              </div>
            </CardHeader>
            <CardContent>
              <ActivityPanel data={data?.recentActivity ?? []} />
            </CardContent>
          </Card>

          <QuickLinks />
        </div>
      </div>
    </PageShell>
  );
}
