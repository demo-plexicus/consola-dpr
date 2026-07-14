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
  TrendingUp,
  Home,
  Wifi,
  BookOpen,
  DollarSign,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";

type CollaboratorOption = (typeof ercAnalyticsMock.collaborators)[number];
type OverviewData = (typeof ercAnalyticsMock.socioeconomico.overview);
type IndividualData = (typeof ercAnalyticsMock.socioeconomico.individuals)[keyof typeof ercAnalyticsMock.socioeconomico.individuals];

const LEVEL_COLORS: Record<string, string> = {
  E: "#dc2626",
  D: "#ea580c",
  "D+": "#f97316",
  "C-": "#eab308",
  C: "#84cc16",
  "C+": "#22c55e",
  AB: "#16a34a",
};

const AREA_META: { key: keyof OverviewData["areaDistributions"]; label: string; icon: React.ReactNode }[] = [
  { key: "ingreso", label: "Ingreso", icon: <DollarSign className="h-4 w-4" /> },
  { key: "educacion", label: "Educación", icon: <BookOpen className="h-4 w-4" /> },
  { key: "digitalizacion", label: "Digitalización", icon: <Wifi className="h-4 w-4" /> },
  { key: "vivienda", label: "Vivienda", icon: <Home className="h-4 w-4" /> },
  { key: "ubicacion", label: "Ubicación", icon: <TrendingUp className="h-4 w-4" /> },
];

const DIG_META: Array<{ key: keyof OverviewData["economiaDigital"]; label: string }> = [
  { key: "telefonoCelular", label: "Teléfono celular" },
  { key: "television", label: "Televisión" },
  { key: "internetFijo", label: "Internet fijo" },
  { key: "computadora", label: "Computadora" },
  { key: "telefonoInteligente", label: "Teléfono inteligente" },
  { key: "internetMovil", label: "Internet móvil" },
  { key: "motocicletaPropia", label: "Motocicleta propia" },
  { key: "tabletaElectronica", label: "Tableta electrónica" },
  { key: "vehiculoPropio", label: "Vehículo propio" },
  { key: "viviendaPropia", label: "Vivienda propia" },
];

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />;
}

function LevelBadge({ level }: { level: string }) {
  const color = LEVEL_COLORS[level] ?? "#6b7280";
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-bold text-white"
      style={{ backgroundColor: color }}
    >
      {level}
    </span>
  );
}

function MetricBar({ label, avg, min, max }: { label: string; avg: number | null; min: number | null; max: number | null }) {
  const pct = avg ?? 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">
          Prom: <span className="font-semibold text-foreground">{avg !== null ? `${avg}%` : "—"}</span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>Mín: {min !== null ? `${min}%` : "—"}</span>
        <span>Máx: {max !== null ? `${max}%` : "—"}</span>
      </div>
    </div>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center space-y-2 py-16 text-center">
      <div className="mb-2 rounded-full bg-muted p-4">
        <TrendingUp className="h-8 w-8 text-muted-foreground" />
      </div>
      <p className="text-base font-semibold text-foreground">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function GeneralDashboard({ data }: { data: OverviewData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total ERC Completados</p>
            <p className="mt-1 text-3xl font-bold" data-testid="erc-total-completed">
              {data.totalCompleted}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Distribución de Nivel Socioeconómico General</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.levelDistribution} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="level" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                formatter={(value: number, _name: string, entry: any) => [`${value} (${entry.payload.percentage}%)`, "Colaboradores"]}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.levelDistribution.map((entry) => (
                  <Cell key={entry.level} fill={LEVEL_COLORS[entry.level] ?? "#6b7280"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.levelDistribution.map((entry) => (
              <div key={entry.level} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: LEVEL_COLORS[entry.level] ?? "#6b7280" }} />
                <span className="font-semibold text-foreground">{entry.level}</span>
                <span>{entry.count} ({entry.percentage}%)</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Distribución por Área Evaluada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {AREA_META.map((area) => {
              const distribution = data.areaDistributions[area.key] ?? [];
              return (
                <div key={area.key}>
                  <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    {area.icon}
                    {area.label}
                  </div>
                  <ResponsiveContainer width="100%" height={140}>
                    <BarChart data={distribution} margin={{ top: 2, right: 4, left: -20, bottom: 2 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="level" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                      <Tooltip
                        formatter={(value: number, _name: string, entry: any) => [`${value} (${entry.payload.percentage}%)`, "Colaboradores"]}
                        contentStyle={{ fontSize: 11 }}
                      />
                      <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                        {distribution.map((entry) => (
                          <Cell key={entry.level} fill={LEVEL_COLORS[entry.level] ?? "#6b7280"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Economía Digital</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {DIG_META.map((item) => {
              const dataPoint = data.economiaDigital[item.key];
              return (
                <div key={item.key} className="rounded-lg border border-border p-3 space-y-2" data-testid={`erc-dig-${item.key}`}>
                  <p className="text-xs font-medium text-foreground leading-tight">{item.label}</p>
                  <div className="flex gap-3">
                    <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span className="font-semibold">{dataPoint.yesCount}</span>
                      <span className="text-muted-foreground">({dataPoint.yesPct}%)</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-rose-600 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" />
                      <span className="font-semibold">{dataPoint.noCount}</span>
                      <span className="text-muted-foreground">({dataPoint.noPct}%)</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${dataPoint.yesPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {(["ingresoFamiliarDistribution", "ingresoPersonalDistribution"] as const).map((key, index) => (
        <Card key={key}>
          <CardHeader>
            <CardTitle className="text-base">{index === 0 ? "Distribución de Ingreso Familiar" : "Distribución de Ingreso Personal"}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data[key]} margin={{ top: 4, right: 16, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} angle={-45} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  formatter={(value: number, _name: string, entry: any) => [`${value} (${entry.payload.percentage}%)`, "Colaboradores"]}
                  contentStyle={{ fontSize: 12 }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Métricas Calculadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <MetricBar label="Estructura Familiar" {...data.metrics.estructuraFamiliar} />
          <MetricBar label="Patrimonio Declarado" {...data.metrics.patrimonioDeclarado} />
          <MetricBar label="Zonificación Vivienda" {...data.metrics.zonificacionVivienda} />
        </CardContent>
      </Card>
    </div>
  );
}

function IndividualDashboard({ data }: { data: IndividualData }) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-muted p-3">
                <User className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground" data-testid="individual-fullname">{data.evaluado.fullName}</p>
                <p className="text-sm text-muted-foreground">{data.evaluado.ninOrCurp}</p>
              </div>
            </div>
            <div className="sm:ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Nivel General:</span>
              <span
                className="rounded-xl px-4 py-1 text-2xl font-black text-white"
                style={{ backgroundColor: LEVEL_COLORS[data.overallSocioeconomicLevel] ?? "#6b7280" }}
                data-testid="individual-level"
              >
                {data.overallSocioeconomicLevel}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nivel por Áreas Evaluadas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {AREA_META.map((area) => {
              const level = data.areas?.[area.key] ?? "—";
              return (
                <div key={area.key} className="space-y-2 rounded-lg border border-border p-3 text-center" data-testid={`individual-area-${area.key}`}>
                  <div className="flex justify-center text-muted-foreground">{area.icon}</div>
                  <p className="text-xs font-medium text-muted-foreground">{area.label}</p>
                  <LevelBadge level={level} />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Economía Digital</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DIG_META.map((item) => {
              const hasValue = data.economiaDigital?.[item.key] === true;
              return (
                <div key={item.key} className="flex items-center justify-between border-b border-border py-1.5 last:border-0" data-testid={`individual-dig-${item.key}`}>
                  <span className="text-sm text-foreground">{item.label}</span>
                  <div className={`flex items-center gap-1 text-sm font-semibold ${hasValue ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
                    {hasValue ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Sí
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4" />
                        No
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Ingreso Familiar</p>
            <p className="mt-1 text-2xl font-bold" data-testid="individual-ingreso-familiar">
              {formatCurrency(data.ingresoFamiliar ?? 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Ingreso Personal</p>
            <p className="mt-1 text-2xl font-bold" data-testid="individual-ingreso-personal">
              {formatCurrency(data.ingresoPersonal ?? 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Métricas Calculadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {[
            { label: "Estructura Familiar", value: data.estructuraFamiliar },
            { label: "Patrimonio Declarado", value: data.patrimonioDeclarado },
            { label: "Zonificación Vivienda", value: data.zonificacionVivienda },
          ].map((metric) => (
            <div key={metric.label} className="space-y-1" data-testid={`individual-metric-${metric.label}`}>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-foreground">{metric.label}</span>
                <span className="font-bold text-foreground">{metric.value ?? 0}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${metric.value ?? 0}%` }} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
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
    if (normalized.length < 1) return [];
    return ercAnalyticsMock.collaborators.filter((entry) => {
      return entry.fullName.toLowerCase().includes(normalized) || entry.ninOrCurp.toLowerCase().includes(normalized);
    });
  }, [query]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (value) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm">
        <User className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="font-medium text-foreground">{value.fullName}</span>
        <span className="text-xs text-muted-foreground">{value.ninOrCurp}</span>
        <button type="button" onClick={onClear} className="ml-auto text-muted-foreground hover:text-foreground" data-testid="erc-collab-clear">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Buscar colaborador por nombre o CURP…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          data-testid="erc-collab-search"
        />
      </div>
      {open && results.length > 0 ? (
        <div className="absolute top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
          {results.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-accent"
              onMouseDown={() => {
                onSelect(entry);
                setQuery("");
                setOpen(false);
              }}
              data-testid={`erc-collab-option-${entry.id}`}
            >
              <User className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="font-medium">{entry.fullName}</span>
              <span className="ml-auto text-xs text-muted-foreground">{entry.ninOrCurp}</span>
            </button>
          ))}
        </div>
      ) : null}
      {open && query.length >= 1 && results.length === 0 ? (
        <div className="absolute top-full z-50 mt-1 w-full rounded-lg border border-border bg-popover px-3 py-3 text-sm text-muted-foreground shadow-lg">
          Sin resultados
        </div>
      ) : null}
    </div>
  );
}

export function SocioeconomicoTab({ area, subarea }: { area?: string; subarea?: string }) {
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const formatDate = (date: Date) => date.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [collaborator, setCollaborator] = useState<CollaboratorOption | null>(null);

  const isIndividual = collaborator !== null;

  const overview = useMemo(() => {
    return ercAnalyticsMock.socioeconomico.overview;
  }, [startDate, endDate, area, subarea]);

  const individual = useMemo(() => {
    if (!collaborator) return null;
    return ercAnalyticsMock.socioeconomico.individuals[collaborator.id] ?? null;
  }, [collaborator, startDate, endDate, area, subarea]);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> Fecha Inicio
              </label>
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} data-testid="erc-filter-start" />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" /> Fecha Fin
              </label>
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} data-testid="erc-filter-end" />
            </div>
            <div className="space-y-1">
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

      {false ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <SkeletonBlock key={item} className="h-48 w-full" />
          ))}
        </div>
      ) : isIndividual ? (
        individual ? (
          <IndividualDashboard data={individual} />
        ) : (
          <Card>
            <CardContent className="pt-6">
              <EmptyState
                title="El colaborador no cuenta con ERC - Socioeconómico disponible"
                subtitle="Selecciona otro colaborador o ajusta el periodo."
              />
            </CardContent>
          </Card>
        )
      ) : overview ? (
        <GeneralDashboard data={overview} />
      ) : (
        <Card>
          <CardContent className="pt-6">
            <EmptyState
              title="No hay datos de ERC - Socioeconómico para el periodo seleccionado"
              subtitle="Intenta ampliar el rango de fechas o generar evaluaciones ERC completadas."
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
