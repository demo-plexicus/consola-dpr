import { Activity, AlertTriangle, CheckCircle, CreditCard, Settings2, ShieldAlert, UserPlus } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DashboardActivityEvent, DashboardRecentActivity } from "@/features/dashboard/types";

const eventStyle: Record<
  DashboardActivityEvent["type"],
  { color: string; bg: string; icon: typeof UserPlus }
> = {
  enrollment: { color: "text-blue-600", bg: "bg-blue-100", icon: UserPlus },
  evaluation: { color: "text-green-600", bg: "bg-green-100", icon: CheckCircle },
  alert: { color: "text-orange-600", bg: "bg-orange-100", icon: ShieldAlert },
  credential: { color: "text-violet-600", bg: "bg-violet-100", icon: CreditCard },
  admin: { color: "text-slate-500", bg: "bg-slate-100", icon: Settings2 },
};

const severityDot: Record<DashboardActivityEvent["severity"], string> = {
  info: "bg-blue-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
};

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);

  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} día${days > 1 ? "s" : ""}`;

  return new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

function formatTrendDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" });
}

function EventFeed({ events }: { events: DashboardActivityEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
        <Activity className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-muted-foreground">Aún no hay actividad reciente</p>
        <p className="max-w-xs text-xs text-muted-foreground/70">
          La actividad operativa de la plataforma aparecerá aquí conforme se registren procesos, evaluaciones y alertas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {events.map((event, index) => {
        const style = eventStyle[event.type];
        const Icon = style.icon;

        return (
          <div
            key={event.id}
            className={`flex gap-3 py-3 ${index < events.length - 1 ? "border-b border-border/40" : ""}`}
            data-testid={`activity-event-${event.id}`}
          >
            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg p-1.5 ${style.bg}`}>
              <Icon className={`h-3.5 w-3.5 ${style.color}`} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold leading-tight text-foreground">{event.title}</p>
                <span className="mt-0.5 shrink-0 text-[10px] text-muted-foreground">
                  {relativeTime(event.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{event.collaboratorName}</p>
              {(event.area || event.subarea) && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {event.area ? (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium">
                      {event.area}
                    </span>
                  ) : null}
                  {event.subarea ? (
                    <span className="rounded-md bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {event.subarea}
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            <div className={`mt-2 h-2 w-2 shrink-0 rounded-full ${severityDot[event.severity]}`} />
          </div>
        );
      })}
    </div>
  );
}

function TrendChart({ trend }: { trend: DashboardRecentActivity["trend"] }) {
  const data = trend.map((item) => ({
    name: formatTrendDate(item.date),
    Evaluaciones: item.evaluationsCompleted,
    Enrollments: item.enrollmentsCreated,
  }));

  return (
    <div className="h-[130px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={6} barGap={2}>
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} labelStyle={{ fontWeight: 600 }} />
          <Bar dataKey="Evaluaciones" fill="#10b981" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Enrollments" fill="#3b82f6" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function DailyIndicators({ summary }: { summary: DashboardRecentActivity["dailySummary"] }) {
  const items = [
    { label: "Evaluaciones hoy", value: summary.evaluationsToday, color: "text-green-600" },
    { label: "Enrollments hoy", value: summary.enrollmentsToday, color: "text-blue-600" },
    { label: "Alertas hoy", value: summary.alertsToday, color: "text-orange-600" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border bg-card px-3 py-2">
          <p className="text-[10px] leading-tight text-muted-foreground">{item.label}</p>
          <p className={`text-lg font-bold tabular-nums ${item.color}`}>{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function AlertSummaryPanel({ alertSummary }: { alertSummary: DashboardRecentActivity["alertSummary"] }) {
  const relevant = alertSummary.filter((item) => item.count > 0);

  return (
      <></>
  );
}

export function ActivityPanel({ data }: { data: DashboardRecentActivity }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3" data-testid="activity-panel">
      <div className="lg:col-span-2">
        <div
          className="overflow-x-hidden overflow-y-auto pr-1.5 scroll-smooth"
          style={{ maxHeight: "420px", scrollbarWidth: "thin", scrollbarColor: "rgba(0,0,0,0.18) transparent" }}
        >
          <EventFeed events={data.events} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Actividad últimos 7 días
          </p>
          {data.trend.length > 0 ? (
            <>
              <TrendChart trend={data.trend} />
              <div className="mt-1.5 flex gap-3">
                <div className="flex items-center gap-1">
                  <div className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                  <span className="text-[10px] text-muted-foreground">Evaluaciones</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
                  <span className="text-[10px] text-muted-foreground">Enrollments</span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-[130px] items-center justify-center rounded-lg border border-dashed border-border/40">
              <span className="text-xs text-muted-foreground">Sin datos de tendencia</span>
            </div>
          )}
        </div>

        <DailyIndicators summary={data.dailySummary} />
        <AlertSummaryPanel alertSummary={data.alertSummary} />
      </div>
    </div>
  );
}
