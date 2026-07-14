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
import {
  Calendar,
  Search,
  X,
  User,
  Brain,
  Clock,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";

type CollaboratorOption = (typeof ercAnalyticsMock.collaborators)[number];
type OverviewData = typeof ercAnalyticsMock.psicometrico.overview;
type IndividualData = (typeof ercAnalyticsMock.psicometrico.individuals)[keyof typeof ercAnalyticsMock.psicometrico.individuals];

type PerfilAptitudes = IndividualData["perfilAptitudes"];
type AreasEvaluadas = IndividualData["areasEvaluadas"];

const AREA_META: { key: keyof AreasEvaluadas; label: string; color: string }[] = [
  { key: "resolucionProblemasPct", label: "Resolución de problemas", color: "#6366f1" },
  { key: "autogestionPct", label: "Autogestión", color: "#3b82f6" },
  { key: "colaboracionPct", label: "Colaboración", color: "#22c55e" },
  { key: "comunicacionAsertivaPct", label: "Comunicación Asertiva", color: "#f59e0b" },
  { key: "gestionEmocionalPct", label: "Gestión Emocional", color: "#ec4899" },
];

const APT_META: { key: keyof PerfilAptitudes; label: string; fullLabel: string; color: string }[] = [
  { key: "CE", label: "CE", fullLabel: "Experiencia concreta", color: "#f97316" },
  { key: "RO", label: "RO", fullLabel: "Observación reflexiva", color: "#6366f1" },
  { key: "AC", label: "AC", fullLabel: "Conceptualización abstracta", color: "#3b82f6" },
  { key: "AE", label: "AE", fullLabel: "Experimentación activa", color: "#22c55e" },
];

const PERFIL_COLORS: Record<string, string> = {
  Iniciación: "#6366f1",
  Experimentación: "#f97316",
  Imaginación: "#ec4899",
  Reflexión: "#3b82f6",
  Análisis: "#22c55e",
  Pensamiento: "#14b8a6",
  Decisión: "#f59e0b",
  Acción: "#ef4444",
  Equilibrio: "#8b5cf6",
  Colaborativo: "#2563eb",
  Ejecutor: "#22c55e",
};

const pct = (value: number | null | undefined) => (value != null ? `${Math.round(value)}%` : "—");
const fmtMin = (value: number | null | undefined) => (value != null ? `${Math.round(value)} min` : "—");

function AdecuacionGauge({ value, large = false }: { value: number; large?: boolean }) {
  const color = value >= 70 ? "#16a34a" : value >= 50 ? "#d97706" : "#dc2626";
  const label = value >= 70 ? "Alta adecuación" : value >= 50 ? "Adecuación media" : "Baja adecuación";
  const size = large ? 140 : 64;
  const radius = large ? 58 : 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className={`flex ${large ? "flex-col items-center gap-2 py-4" : "items-center gap-3"}`}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={large ? 14 : 7} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={large ? 14 : 7}
            strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <span className={`absolute font-bold tabular-nums ${large ? "text-3xl font-extrabold" : "text-sm"}`} style={{ color }}>
          {value}%
        </span>
      </div>
      {large ? (
        <span className="rounded-full border px-3 py-1 text-sm font-semibold" style={{ background: `${color}18`, color, borderColor: `${color}55` }}>
          {label}
        </span>
      ) : (
        <div>
          <p className="text-xs text-muted-foreground">Adecuación al Perfil</p>
          <p className="text-sm font-semibold" style={{ color }}>{label}</p>
        </div>
      )}
    </div>
  );
}

function AptCard({
  label,
  fullLabel,
  value,
  color,
  max = 40,
}: {
  label: string;
  fullLabel: string;
  value: number;
  color: string;
  max?: number;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-lg font-extrabold" style={{ color }}>{label}</span>
          <p className="mt-0.5 text-xs leading-tight text-muted-foreground">{fullLabel}</p>
        </div>
        <span className="text-2xl font-bold tabular-nums" style={{ color }}>{value}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
      <p className="text-[10px] text-muted-foreground">máx. {max} pts</p>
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
        <button type="button" onClick={onClear} className="shrink-0 hover:text-destructive" data-testid="button-clear-psico-collab">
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
        data-testid="input-psico-search"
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
              data-testid={`psico-collab-option-${entry.id}`}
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
  const consistenteCount = data.tendenciaDistribution.find((entry) => entry.key === "Consistente")?.count ?? 0;
  const inconsistenteCount = data.tendenciaDistribution.find((entry) => entry.key === "Inconsistente")?.count ?? 0;
  const perfilBarData = data.perfilPredominanteDistribution.map((entry) => ({
    name: entry.label,
    count: entry.count,
    fill: PERFIL_COLORS[entry.key] ?? "#6b7280",
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "ERC Psicométrico completados", value: String(data.totalCompleted), icon: Brain, color: "text-primary", bg: "bg-primary/10" },
          { label: "Adecuación al perfil promedio", value: pct(data.averages.adecuacionPerfilPct), icon: TrendingUp, color: "text-green-700", bg: "bg-green-100" },
          { label: "Tiempo promedio", value: fmtMin(data.averages.tiempoRealizacionMin), icon: Clock, color: "text-indigo-700", bg: "bg-indigo-100" },
          { label: "Tendencia Consistente", value: String(consistenteCount), icon: CheckCircle2, color: "text-teal-700", bg: "bg-teal-100" },
          { label: "Tendencia Inconsistente", value: String(inconsistenteCount), icon: CheckCircle2, color: "text-orange-700", bg: "bg-orange-100" },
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
            <CardTitle className="text-sm font-semibold">Resultado Obtenido — Adecuación al Perfil</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex flex-col items-center gap-4">
              <AdecuacionGauge value={Math.round(data.averages.adecuacionPerfilPct ?? 0)} large />
              <div className="grid w-full grid-cols-2 gap-2 border-t pt-4 text-center">
                <div className="rounded-lg bg-muted px-3 py-2">
                  <p className="text-xs text-muted-foreground">Promedio grupo</p>
                  <p className="text-xl font-bold tabular-nums">{pct(data.averages.adecuacionPerfilPct)}</p>
                </div>
                <div className="rounded-lg bg-muted px-3 py-2">
                  <p className="text-xs text-muted-foreground">Total evaluados</p>
                  <p className="text-xl font-bold tabular-nums">{data.totalCompleted}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Perfil de Aptitudes — Promedios del Grupo</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-2 gap-3">
              {APT_META.map((entry) => (
                <AptCard
                  key={entry.key}
                  label={entry.label}
                  fullLabel={entry.fullLabel}
                  value={Math.round(data.averages[entry.key] ?? 0)}
                  color={entry.color}
                />
              ))}
            </div>
            <p className="mt-3 text-center text-[10px] text-muted-foreground">CE + RO + AC + AE = 100 pts · máx. 40 pts por dimensión</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Áreas Evaluadas — Promedios del Grupo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-5 pb-5">
          {AREA_META.map((entry) => (
            <div key={entry.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{entry.label}</span>
                <span className="ml-2 shrink-0 font-bold" style={{ color: entry.color }}>
                  {pct(data.averages[entry.key])}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${data.averages[entry.key] ?? 0}%`, background: entry.color }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Perfil Predominante — Distribución</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perfilBarData} layout="vertical" margin={{ top: 4, right: 36, left: 4, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: "#6b7280" }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip formatter={(value: number) => [`${value}`, "Colaboradores"]} />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={20}>
                    {perfilBarData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Tendencia — Distribución del Grupo</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="mt-2 space-y-3">
              {data.tendenciaDistribution.map((entry) => (
                <div
                  key={entry.key}
                  className={`flex items-center gap-3 rounded-xl border px-5 py-4 ${entry.key === "Consistente" ? "border-teal-200 bg-teal-50 dark:bg-teal-950/30" : "border-orange-200 bg-orange-50 dark:bg-orange-950/30"}`}
                >
                  <CheckCircle2 className={`h-5 w-5 shrink-0 ${entry.key === "Consistente" ? "text-teal-600" : "text-orange-500"}`} />
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${entry.key === "Consistente" ? "text-teal-800 dark:text-teal-300" : "text-orange-800 dark:text-orange-300"}`}>
                      {entry.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{entry.count} colaboradores · {pct(entry.percentage)}</p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: entry.key === "Consistente" ? "#0d948820" : "#f9731620" }}>
                    <span className={`text-lg font-bold tabular-nums ${entry.key === "Consistente" ? "text-teal-700" : "text-orange-600"}`}>
                      {entry.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border bg-card px-5 py-3">
              <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Tiempo promedio de realización</p>
                <p className="text-lg font-bold tabular-nums">{fmtMin(data.averages.tiempoRealizacionMin)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IndividualDashboard({ data }: { data: IndividualData }) {
  const perfilColor = PERFIL_COLORS[data.perfilPredominante] ?? "#6366f1";
  const consistent = data.tendencia === "Consistente";

  return (
    <div className="space-y-5">
      <Card className="border-2 border-primary/30">
        <CardContent className="px-5 pt-5 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Colaborador</p>
              <p className="truncate text-xl font-bold">{data.evaluado.fullName}</p>
              <p className="mt-0.5 font-mono text-sm text-muted-foreground">{data.evaluado.ninOrCurp}</p>
            </div>
            <AdecuacionGauge value={Math.round(data.adecuacionPerfilPct)} large />
          </div>
          <div className="mt-4 flex flex-wrap gap-3 border-t pt-4">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: perfilColor }} />
              <span className="text-sm font-semibold">Perfil: <span style={{ color: perfilColor }}>{data.perfilPredominante}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className={`h-4 w-4 ${consistent ? "text-teal-600" : "text-orange-500"}`} />
              <span className={`text-sm font-semibold ${consistent ? "text-teal-700" : "text-orange-600"}`}>{data.tendencia}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Tiempo: <span className="font-semibold text-foreground">{data.tiempoRealizacionMin} min</span></span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Perfil de Aptitudes</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="grid grid-cols-2 gap-3">
              {APT_META.map((entry) => (
                <AptCard
                  key={entry.key}
                  label={entry.label}
                  fullLabel={entry.fullLabel}
                  value={data.perfilAptitudes?.[entry.key] ?? 0}
                  color={entry.color}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-2">
              <span className="text-xs text-muted-foreground">Total</span>
              <span className="text-sm font-bold">
                {(data.perfilAptitudes?.CE ?? 0) + (data.perfilAptitudes?.RO ?? 0) + (data.perfilAptitudes?.AC ?? 0) + (data.perfilAptitudes?.AE ?? 0)} / 100
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Áreas Evaluadas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            {AREA_META.map((entry) => {
              const value = data.areasEvaluadas?.[entry.key] ?? 0;
              return (
                <div key={entry.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{entry.label}</span>
                    <span className="ml-2 shrink-0 font-bold" style={{ color: entry.color }}>{Math.round(value ?? 0)}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${value}%`, background: entry.color }} />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="h-48 animate-pulse rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}

export function PsicometricoTab({ area, subarea }: { area?: string; subarea?: string }) {
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const formatDate = (date: Date) => date.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [collaborator, setCollaborator] = useState<CollaboratorOption | null>(null);

  const isIndividual = collaborator !== null;
  const overviewData = useMemo(() => ercAnalyticsMock.psicometrico.overview, [startDate, endDate, area, subarea]);
  const individualData = useMemo(() => {
    if (!collaborator) return null;
    return ercAnalyticsMock.psicometrico.individuals[collaborator.id] ?? null;
  }, [collaborator, startDate, endDate, area, subarea]);

  const isLoading = false;

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-[140px] flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" /> Fecha Inicio
              </label>
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="h-8 text-sm" data-testid="psico-filter-start" />
            </div>
            <div className="flex min-w-[140px] flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" /> Fecha Fin
              </label>
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="h-8 text-sm" data-testid="psico-filter-end" />
            </div>
            <div className="flex min-w-[200px] flex-1 flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" /> Colaborador
              </label>
              <CollabSearch value={collaborator} onSelect={setCollaborator} onClear={() => setCollaborator(null)} />
            </div>
            {isIndividual ? (
              <button
                type="button"
                onClick={() => setCollaborator(null)}
                className="flex h-8 items-center gap-1 text-xs text-primary underline underline-offset-2"
                data-testid="button-psico-ver-general"
              >
                <ChevronRight className="h-3 w-3 rotate-180" /> Ver analítica general
              </button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <LoadingSkeleton />
      ) : isIndividual ? (
        individualData ? (
          <IndividualDashboard data={individualData} />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-muted/30 py-16 text-center">
            <Brain className="h-8 w-8 text-muted-foreground" />
            <p className="text-base font-semibold">El colaborador no cuenta con ERC - Psicométrico disponible</p>
            <p className="text-sm text-muted-foreground">Selecciona otro colaborador o ajusta el periodo.</p>
          </div>
        )
      ) : overviewData ? (
        <GeneralDashboard data={overviewData} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-muted/30 py-16 text-center">
          <Brain className="h-8 w-8 text-muted-foreground" />
          <p className="text-base font-semibold">No hay datos de ERC - Psicométrico para el periodo seleccionado</p>
          <p className="text-sm text-muted-foreground">Intenta ampliar el rango de fechas o generar evaluaciones ERC completadas.</p>
        </div>
      )}
    </div>
  );
}
