import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, Users } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AnalyticsGlobalFilters,
  AnalyticsHeader,
} from "@/features/analytics/shared/analytics-controls";
import { AnalyticsNav } from "@/features/analytics/shared/analytics-nav";
import { StatCard } from "@/features/analytics/shared/analytics-primitives";
import { generalAnalyticsMock } from "@/features/analytics/general/mock/general.mock";

function getPresetDates(preset: string) {
  const end = new Date();

  if (preset === "Todo") {
    return {
      start: "2000-01-01",
      end: end.toISOString().slice(0, 10),
    };
  }

  const start = new Date(end);

  if (preset === "7 días") start.setDate(end.getDate() - 7);
  if (preset === "30 días") start.setDate(end.getDate() - 30);
  if (preset === "90 días") start.setDate(end.getDate() - 90);
  if (preset === "Año actual") start.setMonth(0, 1);

  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

export function GeneralAnalyticsPage() {
  const [preset, setPreset] = useState("30 días");
  const initialDates = getPresetDates("30 días");
  const [startDate, setStartDate] = useState(initialDates.start);
  const [endDate, setEndDate] = useState(initialDates.end);
  const [area, setArea] = useState("Todas");
  const [subarea, setSubarea] = useState("Todas");

  const handlePresetChange = (value: string) => {
    const dates = getPresetDates(value);
    setPreset(value);
    setStartDate(dates.start);
    setEndDate(dates.end);
  };

  return (
    <PageShell>
      <AnalyticsHeader
        title="Analítica"
        description="Panel de indicadores de verificacion y cumplimiento de procesos"
      />
      <AnalyticsNav />
      <AnalyticsGlobalFilters
        showDateRange
        preset={preset}
        onChangePreset={handlePresetChange}
        startDate={startDate}
        onChangeStartDate={setStartDate}
        endDate={endDate}
        onChangeEndDate={setEndDate}
        area={area}
        onChangeArea={(value) => {
          setArea(value);
          setSubarea("Todas");
        }}
        subarea={subarea}
        onChangeSubarea={setSubarea}
        areas={generalAnalyticsMock.areas}
      />

      <Card className="shadow-sm">
        <CardHeader className="px-5 pt-4 pb-1">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <TrendingUp className="h-4 w-4 text-primary" />
            Procesos Generados
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            CPV´s generados en el periodo
          </p>
        </CardHeader>
        <CardContent className="px-2 pt-2 pb-4">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={generalAnalyticsMock.trend}
              margin={{ top: 4, right: 20, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="cpvGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="CPV"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#cpvGradient)"
                dot={{ r: 3, fill: "hsl(var(--primary))" }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Total CPV Generados"
          value={generalAnalyticsMock.overview.totalCpvGenerados.toLocaleString(
            "es-MX",
          )}
          helper="CPV´s en el periodo"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label="Total de personas"
          value={generalAnalyticsMock.overview.totalColaboradores.toLocaleString(
            "es-MX",
          )}
          helper="CURPs en el periodo"
          icon={<Users className="h-5 w-5" />}
          tone="success"
        />
      </div>

      <Card className="shadow-sm">
        <CardHeader className="px-5 pt-4 pb-1">
          <CardTitle className="text-base font-semibold">
            Clasificación de Procesos Generados
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Generados vs completados por tipo de proceso
          </p>
        </CardHeader>
        <CardContent className="px-2 pt-2 pb-4">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={generalAnalyticsMock.classification}
              margin={{ top: 4, right: 20, left: 0, bottom: 60 }}
              barCategoryGap="25%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
                angle={-18}
                textAnchor="end"
                interval={0}
                height={60}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip />
              <Bar
                dataKey="generated"
                name="Generados"
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="completed"
                name="Completados"
                fill="#0f766e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="px-5 pt-4 pb-1">
          <CardTitle className="text-base font-semibold">
            Distribución de Confiabilidad
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Lectura consolidada del periodo actual.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 px-5 pt-2 pb-5 md:grid-cols-2">
          <div className="space-y-3">
            {generalAnalyticsMock.reliability.map((entry) => (
              <div
                key={entry.label}
                className="rounded-lg border border-border p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    {entry.label}
                  </div>
                  <span className="text-sm font-semibold">{entry.count}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${entry.percentage}%`,
                      backgroundColor: entry.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="grid gap-3">
            {generalAnalyticsMock.reliability.map((entry) => (
              <div
                key={entry.label}
                className="rounded-lg border border-border bg-muted/20 px-4 py-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">{entry.label}</span>
                  <span className="text-lg font-semibold">
                    {entry.percentage}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entry.count} pesonas dentro de esta clasificación.
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
