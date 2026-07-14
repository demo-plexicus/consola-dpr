import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Calendar, Search, X, User, ShieldAlert, ShieldCheck, ShieldX, CheckCircle2 } from "lucide-react";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";

type CollaboratorOption = (typeof ercAnalyticsMock.collaborators)[number];
type OverviewData = typeof ercAnalyticsMock.riesgo.overview;
type IndividualData = (typeof ercAnalyticsMock.riesgo.individuals)[keyof typeof ercAnalyticsMock.riesgo.individuals];
type RiesgoLevel = "Bajo" | "Medio" | "Alto";

const NIVEL_META: Record<RiesgoLevel, { hex: string; textCls: string; bgCls: string; borderCls: string; icon: React.ElementType }> = {
  Bajo: { hex: "#16a34a", textCls: "text-green-700", bgCls: "bg-green-100", borderCls: "border-green-300", icon: ShieldCheck },
  Medio: { hex: "#d97706", textCls: "text-amber-700", bgCls: "bg-amber-100", borderCls: "border-amber-300", icon: ShieldAlert },
  Alto: { hex: "#dc2626", textCls: "text-red-700", bgCls: "bg-red-100", borderCls: "border-red-300", icon: ShieldX },
};

const AREA_META: { key: keyof IndividualData["areas"]; label: string }[] = [
  { key: "traficoIlegal", label: "Tráfico Ilegal" },
  { key: "roboFraude", label: "Robo y Fraude" },
  { key: "libertadIntegridad", label: "Delitos contra la Libertad e Integridad" },
  { key: "fugaInformacion", label: "Fuga de Información" },
  { key: "estupefacientes", label: "Consumo de Estupefacientes" },
  { key: "beneficiosIlicitos", label: "Beneficios Ilícitos" },
];

const RIESGO_COLORS: Record<string, string> = {
  Bajo: "#16a34a",
  Medio: "#d97706",
  Alto: "#dc2626",
};

const pct = (value: number | null | undefined) => (value != null ? `${Math.round(value)}%` : "—");

function NivelBadge({ level, large = false }: { level: RiesgoLevel; large?: boolean }) {
  const meta = NIVEL_META[level];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${meta.bgCls} ${meta.textCls} ${meta.borderCls} ${large ? "px-4 py-1.5 text-base" : "px-2.5 py-0.5 text-xs"}`}
    >
      <Icon className={large ? "h-4 w-4" : "h-3 w-3"} />
      Riesgo {level}
    </span>
  );
}

function AreaRow({ label, area }: { label: string; area: IndividualData["areas"][keyof IndividualData["areas"]] }) {
  const meta = NIVEL_META[area.level];
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="truncate text-xs text-muted-foreground">{label}</span>
          <span className={`ml-2 shrink-0 text-xs font-bold ${meta.textCls}`}>{area.scorePct}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${area.scorePct}%`, background: meta.hex }} />
        </div>
      </div>
      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs font-semibold ${meta.bgCls} ${meta.textCls} ${meta.borderCls}`}>
        {area.level}
      </span>
    </div>
  );
}

function IndicatorBar({ label, value, color }: { label: string; value: number | null; color: string }) {
  const safeValue = value ?? 0;
  return (
    <div className="space-y-1.5 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold tabular-nums" style={{ color }}>{pct(value)}</p>
      </div>
      <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, safeValue)}%`, background: color }} />
      </div>
    </div>
  );
}

function CollabSearch({
  value,
  onSelect,
  onClear,
}: {
  value: CollaboratorOption | null;
  onSelect: (collaborator: CollaboratorOption) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!open || normalized.length < 1) return [];
    return ercAnalyticsMock.collaborators.filter((entry) => {
      return entry.fullName.toLowerCase().includes(normalized) || entry.ninOrCurp.toLowerCase().includes(normalized);
    });
  }, [open, query]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (value) {
    return (
      <div className="flex h-8 w-full items-center gap-2 rounded-md border bg-muted px-2 text-sm">
        <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate">{value.fullName}</span>
        <button type="button" onClick={onClear} className="shrink-0 hover:text-destructive" data-testid="button-clear-riesgo-collab">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative w-full">
      <Search className="pointer-events-none absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar colaborador..."
        className="h-8 pl-8 text-sm"
        data-testid="input-riesgo-search"
      />
      {open && results.length > 0 ? (
        <div className="absolute left-0 top-9 z-50 max-h-48 w-full overflow-auto rounded-md border bg-popover shadow-lg">
          {results.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-accent"
              onClick={() => {
                onSelect(entry);
                setOpen(false);
                setQuery("");
              }}
              data-testid={`riesgo-collab-option-${entry.id}`}
            >
              <span className="truncate font-medium">{entry.fullName}</span>
              <span className="text-xs text-muted-foreground">{entry.ninOrCurp}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function GeneralDashboard({ data }: { data: OverviewData }) {
  const globalBajoCount = data.riesgoGlobalDistribution.find((entry) => entry.key === "Bajo")?.count ?? 0;
  const globalMedioCount = data.riesgoGlobalDistribution.find((entry) => entry.key === "Medio")?.count ?? 0;
  const globalAltoCount = data.riesgoGlobalDistribution.find((entry) => entry.key === "Alto")?.count ?? 0;
  const areaBarData = AREA_META.map((entry) => {
    const distribution = data.areasDistribution[entry.key] ?? { bajo: 0, medio: 0, alto: 0 };
    return {
      name: entry.label.length > 20 ? `${entry.label.slice(0, 20)}…` : entry.label,
      Bajo: distribution.bajo,
      Medio: distribution.medio,
      Alto: distribution.alto,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "ERC Riesgo completados", value: String(data.totalCompleted), icon: ShieldAlert, color: "text-primary", bg: "bg-primary/10" },
          { label: "Riesgo Bajo", value: String(globalBajoCount), icon: ShieldCheck, color: "text-green-700", bg: "bg-green-100" },
          { label: "Riesgo Medio", value: String(globalMedioCount), icon: ShieldAlert, color: "text-amber-700", bg: "bg-amber-100" },
          { label: "Riesgo Alto", value: String(globalAltoCount), icon: ShieldX, color: "text-red-700", bg: "bg-red-100" },
        ].map((item) => (
          <Card key={item.label} className="min-w-0">
            <CardContent className="pt-5 pb-4">
              <div className="flex items-start gap-3">
                <div className={`rounded-lg p-2 shrink-0 ${item.bg}`}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs leading-snug text-muted-foreground">{item.label}</p>
                  <p className="mt-0.5 text-xl font-bold tabular-nums">{item.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Distribución de Nivel de Riesgo Global</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.riesgoGlobalDistribution} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="key" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6b7280" }} width={32} />
                  <Tooltip formatter={(value: number, _name: string, payload: any) => [`${value} (${payload.payload.percentage}%)`, "Colaboradores"]} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={60}>
                    {data.riesgoGlobalDistribution.map((entry) => (
                      <Cell key={entry.key} fill={RIESGO_COLORS[entry.key] ?? "#6b7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {data.riesgoGlobalDistribution.map((entry) => (
                <div key={entry.key} className={`rounded-lg border px-2 py-2 ${NIVEL_META[entry.key]?.bgCls ?? "bg-muted"}`}>
                  <p className={`text-xs font-medium ${NIVEL_META[entry.key]?.textCls ?? "text-muted-foreground"}`}>{entry.key}</p>
                  <p className={`text-xl font-bold tabular-nums ${NIVEL_META[entry.key]?.textCls ?? "text-foreground"}`}>{entry.count}</p>
                  <p className="text-xs text-muted-foreground">{pct(entry.percentage)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">% de Riesgos — Promedio del Grupo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5">
            <p className="text-xs text-muted-foreground">Distribución promedio de respuestas por categoría de riesgo</p>
            <IndicatorBar label="% Riesgo Bajo" value={data.promedioRiesgos.bajoPct} color={RIESGO_COLORS.Bajo} />
            <IndicatorBar label="% Riesgo Medio" value={data.promedioRiesgos.medioPct} color={RIESGO_COLORS.Medio} />
            <IndicatorBar label="% Riesgo Alto" value={data.promedioRiesgos.altoPct} color={RIESGO_COLORS.Alto} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Áreas Evaluadas — Distribución por Nivel</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaBarData} margin={{ top: 4, right: 8, left: 0, bottom: 70 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#6b7280" }} angle={-40} textAnchor="end" interval={0} height={70} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6b7280" }} width={32} />
                <Tooltip />
                <Bar dataKey="Bajo" fill={RIESGO_COLORS.Bajo} radius={[3, 3, 0, 0]} maxBarSize={20} />
                <Bar dataKey="Medio" fill={RIESGO_COLORS.Medio} radius={[3, 3, 0, 0]} maxBarSize={20} />
                <Bar dataKey="Alto" fill={RIESGO_COLORS.Alto} radius={[3, 3, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            {(["Bajo", "Medio", "Alto"] as RiesgoLevel[]).map((level) => (
              <div key={level} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="inline-block h-3 w-3 rounded-sm" style={{ background: RIESGO_COLORS[level] }} />
                {level}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Indicadores Complementarios — Promedios</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <IndicatorBar label="Verificación de Identidad" value={data.indicadores.verificacionIdentidadPct} color="#6366f1" />
            <IndicatorBar label="Porcentaje de Incongruencias" value={data.indicadores.porcentajeIncongruenciasPct} color="#f97316" />
            <IndicatorBar label="Preguntas Resueltas" value={data.indicadores.preguntasResueltasPct} color="#22c55e" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Tendencia de Consistencia</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="flex flex-wrap gap-3">
            {data.tendenciaDistribution.map((entry) => (
              <div
                key={entry.key}
                className={`flex min-w-[180px] flex-1 items-center gap-2.5 rounded-xl border px-5 py-4 ${entry.key === "Consistente" ? "border-green-200 bg-green-50 dark:bg-green-950/30" : "border-orange-200 bg-orange-50 dark:bg-orange-950/30"}`}
              >
                <CheckCircle2 className={`h-5 w-5 shrink-0 ${entry.key === "Consistente" ? "text-green-600" : "text-orange-500"}`} />
                <div>
                  <p className={`text-sm font-semibold ${entry.key === "Consistente" ? "text-green-800 dark:text-green-300" : "text-orange-800 dark:text-orange-300"}`}>
                    {entry.label}
                  </p>
                  <p className="text-xs text-muted-foreground">{entry.count} colaboradores · {pct(entry.percentage)}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function IndividualDashboard({ data }: { data: IndividualData }) {
  const globalMeta = NIVEL_META[data.nivelRiesgoGlobal] ?? NIVEL_META.Medio;

  return (
    <div className="space-y-5">
      <Card className={`border-2 ${globalMeta.borderCls}`}>
        <CardContent className="px-5 pt-5 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Colaborador</p>
              <p className="truncate text-xl font-bold">{data.evaluado.fullName}</p>
              <p className="mt-0.5 font-mono text-sm text-muted-foreground">{data.evaluado.ninOrCurp}</p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <NivelBadge level={data.nivelRiesgoGlobal} large />
              <p className={`text-xs ${globalMeta.textCls}`}>
                {data.nivelRiesgoGlobal === "Bajo"
                  ? "Perfil confiable en esta etapa; predominan respuestas congruentes."
                  : data.nivelRiesgoGlobal === "Medio"
                    ? "Vulnerabilidades detectadas; se recomienda validación adicional."
                    : "Alta probabilidad de conductas riesgosas; alerta crítica."}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 border-t pt-4">
            <CheckCircle2 className={`h-4 w-4 ${data.tendenciaConsistencia === "Consistente" ? "text-green-600" : "text-orange-500"}`} />
            <span className="text-sm font-medium">Tendencia: {data.tendenciaConsistencia}</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">% de Riesgos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <IndicatorBar label="% Riesgo Bajo" value={data.porcentajesRiesgo.bajo} color={RIESGO_COLORS.Bajo} />
            <IndicatorBar label="% Riesgo Medio" value={data.porcentajesRiesgo.medio} color={RIESGO_COLORS.Medio} />
            <IndicatorBar label="% Riesgo Alto" value={data.porcentajesRiesgo.alto} color={RIESGO_COLORS.Alto} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Indicadores Complementarios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <IndicatorBar label="Verificación de Identidad" value={data.indicadores.verificacionIdentidadPct} color="#6366f1" />
            <IndicatorBar label="Porcentaje de Incongruencias" value={data.indicadores.porcentajeIncongruenciasPct} color="#f97316" />
            <IndicatorBar label="Preguntas Resueltas" value={data.indicadores.preguntasResueltasPct} color="#22c55e" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Áreas Evaluadas</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="space-y-4">
            {AREA_META.map((entry) => {
              const area = data.areas?.[entry.key];
              if (!area) return null;
              return <AreaRow key={entry.key} label={entry.label} area={area} />;
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="h-80 animate-pulse rounded-xl bg-muted" />
      <div className="h-48 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export function RiesgoTab({ area, subarea }: { area?: string; subarea?: string }) {
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const formatDate = (date: Date) => date.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [collaborator, setCollaborator] = useState<CollaboratorOption | null>(null);

  const isIndividual = collaborator !== null;
  const overview = useMemo(() => ercAnalyticsMock.riesgo.overview, [startDate, endDate, area, subarea]);
  const individual = useMemo(() => {
    if (!collaborator) return null;
    return ercAnalyticsMock.riesgo.individuals[collaborator.id] ?? null;
  }, [collaborator, startDate, endDate, area, subarea]);

  const isLoading = false;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-5 pb-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> Fecha Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                data-testid="riesgo-filter-start"
              />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> Fecha Fin
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                data-testid="riesgo-filter-end"
              />
            </div>
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <User className="h-3.5 w-3.5" /> Colaborador
              </label>
              <CollabSearch value={collaborator} onSelect={setCollaborator} onClear={() => setCollaborator(null)} />
            </div>
          </div>
          {isIndividual ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Mostrando analítica individual para <span className="font-semibold text-foreground">{collaborator!.fullName}</span>.{" "}
              <button type="button" className="underline hover:no-underline" onClick={() => setCollaborator(null)}>
                Ver analítica general
              </button>
            </p>
          ) : null}
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingSkeleton />
      ) : isIndividual ? (
        individual ? (
          <IndividualDashboard data={individual} />
        ) : (
          <Card>
            <CardContent className="py-14 text-center">
              <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
              <p className="font-medium text-muted-foreground">El colaborador no cuenta con ERC - Riesgo disponible</p>
              <p className="mt-1 text-xs text-muted-foreground">Selecciona otro colaborador o ajusta el periodo.</p>
            </CardContent>
          </Card>
        )
      ) : overview ? (
        <GeneralDashboard data={overview} />
      ) : (
        <Card>
          <CardContent className="py-14 text-center">
            <ShieldAlert className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="font-medium text-muted-foreground">No hay datos de ERC - Riesgo para el periodo seleccionado</p>
            <p className="mt-1 text-xs text-muted-foreground">Intenta ampliar el rango de fechas o generar evaluaciones ERC completadas.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
