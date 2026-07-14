import { useEffect, useMemo, useRef, useState, type ElementType } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Calendar, ChevronRight, Search, ShieldCheck, Star, Truck, User, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";

type CollaboratorOption = (typeof ercAnalyticsMock.collaborators)[number];
type OverviewData = typeof ercAnalyticsMock.autotransporte.overview;
type IndividualsMap = typeof ercAnalyticsMock.autotransporte.individuals;
type IndividualData = IndividualsMap[keyof IndividualsMap];

const AREA_META = [
  { key: "conocimientoGeneralPct", label: "Conocimiento general", color: "#6366f1" },
  { key: "alcoholDrogasPct", label: "Alcohol y drogas", color: "#22c55e" },
  { key: "peatonesBicicletasPct", label: "Peatones y bicicletas", color: "#f59e0b" },
  { key: "fatigaManejoDefensivoPct", label: "Fatiga y manejo defensivo", color: "#f97316" },
  { key: "interseccionesSenalizacionPct", label: "Intersecciones y señalización", color: "#3b82f6" },
] as const;

const TIPO_COLORS: Record<string, string> = {
  A: "#6366f1",
  B: "#22c55e",
  C: "#f59e0b",
  F: "#3b82f6",
};

const COND_COLORS: Record<string, string> = {
  Excelente: "#16a34a",
  Buena: "#22c55e",
  Regular: "#f59e0b",
  Baja: "#dc2626",
};

const pct = (value: number | null | undefined) => (value != null ? `${Math.round(value)}%` : "—");
const fmtNum = (value: number | null | undefined, decimals = 1) => (value != null ? value.toFixed(decimals) : "—");

function ProgressBar({
  value,
  color,
  label,
  unit = "%",
}: {
  value: number | null;
  color: string;
  label: string;
  unit?: string;
}) {
  const safeValue = value ?? 0;

  return (
    <div className="space-y-1.5 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold tabular-nums" style={{ color }}>
          {value != null ? `${Math.round(value)}${unit}` : "—"}
        </p>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, safeValue)}%`, background: color }} />
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  background,
}: {
  label: string;
  value: string;
  icon: ElementType;
  color: string;
  background: string;
}) {
  return (
    <Card className="min-w-0">
      <CardContent className="pb-4 pt-5">
        <div className="flex items-start gap-3">
          <div className={`shrink-0 rounded-lg p-2 ${background}`}>
            <Icon className={`h-4 w-4 ${color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-xs leading-snug text-muted-foreground">{label}</p>
            <p className="mt-0.5 text-xl font-bold tabular-nums">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CompetenciaGauge({ value, large = false }: { value: number; large?: boolean }) {
  const color = value >= 70 ? "#16a34a" : value >= 50 ? "#d97706" : "#dc2626";
  const label = value >= 70 ? "Aprobado" : value >= 50 ? "En Proceso" : "No Aprobado";

  if (large) {
    return (
      <div className="flex flex-col items-center gap-2 py-4">
        <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
          <svg width={140} height={140} viewBox="0 0 140 140">
            <circle cx={70} cy={70} r={58} fill="none" stroke="#e5e7eb" strokeWidth={14} />
            <circle
              cx={70}
              cy={70}
              r={58}
              fill="none"
              stroke={color}
              strokeWidth={14}
              strokeDasharray={`${(value / 100) * 364.4} 364.4`}
              strokeLinecap="round"
              transform="rotate(-90 70 70)"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-3xl font-extrabold tabular-nums" style={{ color }}>
              {value}%
            </span>
          </div>
        </div>
        <span className="rounded-full border px-3 py-1 text-sm font-semibold" style={{ background: `${color}18`, color, borderColor: `${color}55` }}>
          {label}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex items-center justify-center" style={{ width: 64, height: 64 }}>
        <svg width={64} height={64} viewBox="0 0 64 64">
          <circle cx={32} cy={32} r={26} fill="none" stroke="#e5e7eb" strokeWidth={7} />
          <circle
            cx={32}
            cy={32}
            r={26}
            fill="none"
            stroke={color}
            strokeWidth={7}
            strokeDasharray={`${(value / 100) * 163.4} 163.4`}
            strokeLinecap="round"
            transform="rotate(-90 32 32)"
          />
        </svg>
        <span className="absolute text-sm font-bold tabular-nums" style={{ color }}>
          {value}%
        </span>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Competencia Vial</p>
        <p className="text-sm font-semibold" style={{ color }}>
          {label}
        </p>
      </div>
    </div>
  );
}

function CollabSearch({
  value,
  collaborators,
  onSelect,
  onClear,
}: {
  value: CollaboratorOption | null;
  collaborators: CollaboratorOption[];
  onSelect: (collaborator: CollaboratorOption) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return collaborators;
    }

    return collaborators.filter((entry) => {
      return entry.fullName.toLowerCase().includes(normalized) || entry.ninOrCurp.toLowerCase().includes(normalized);
    });
  }, [collaborators, query]);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  if (value) {
    return (
      <div className="flex h-8 w-full items-center gap-2 rounded-md border bg-muted px-2 text-sm">
        <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="flex-1 truncate">{value.fullName}</span>
        <button type="button" onClick={onClear} className="shrink-0 hover:text-destructive" data-testid="button-clear-auto-collab">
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
        data-testid="input-auto-search"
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
              data-testid={`auto-collab-option-${entry.id}`}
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
  const { totalCompleted, averages, areas, licencia, experienciaProfesional } = data;
  const licTotal = licencia.validasCount + licencia.noValidasCount || 1;
  const licValidaPct = Math.round((licencia.validasCount / licTotal) * 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="ERC Autotransporte completados" value={String(totalCompleted)} icon={Truck} color="text-primary" background="bg-primary/10" />
        <KpiCard label="Competencia vial promedio" value={pct(averages.competenciaVialPct)} icon={Star} color="text-blue-700" background="bg-blue-100" />
        <KpiCard label="Experiencia promedio" value={`${fmtNum(averages.experienciaAnios)} años`} icon={Calendar} color="text-indigo-700" background="bg-indigo-100" />
        <KpiCard label="Accidentes promedio" value={fmtNum(averages.accidentesCount)} icon={AlertTriangle} color="text-orange-700" background="bg-orange-100" />
        <KpiCard label="Robos promedio" value={fmtNum(averages.robosCount)} icon={AlertTriangle} color="text-red-700" background="bg-red-100" />
        <KpiCard label="Licencias válidas" value={`${licencia.validasCount} (${licValidaPct}%)`} icon={ShieldCheck} color="text-green-700" background="bg-green-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Resultado Obtenido — Competencia Vial</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex flex-col items-center gap-4">
              <CompetenciaGauge value={Math.round(averages.competenciaVialPct ?? 0)} large />
              <div className="grid w-full grid-cols-2 gap-2 border-t pt-4 text-center">
                <div className="rounded-lg bg-muted px-3 py-2">
                  <p className="text-xs text-muted-foreground">Promedio</p>
                  <p className="text-xl font-bold tabular-nums">{pct(averages.competenciaVialPct)}</p>
                </div>
                <div className="rounded-lg bg-muted px-3 py-2">
                  <p className="text-xs text-muted-foreground">Total evaluados</p>
                  <p className="text-xl font-bold tabular-nums">{totalCompleted}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Áreas Evaluadas — Promedios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            {AREA_META.map((entry) => (
              <div key={entry.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate text-muted-foreground">{entry.label}</span>
                  <span className="ml-2 shrink-0 font-bold" style={{ color: entry.color }}>
                    {pct(areas[entry.key])}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full transition-all" style={{ width: `${areas[entry.key] ?? 0}%`, background: entry.color }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pb-1 pt-5">
          <CardTitle className="text-sm font-semibold">Experiencia Profesional — Resumen del Grupo</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Experiencia promedio", value: `${fmtNum(averages.experienciaAnios)} años` },
              { label: "Transporte principal", value: experienciaProfesional.transportePrincipalMasFrecuente || "—" },
              { label: "Accidentes promedio", value: fmtNum(averages.accidentesCount) },
              { label: "Robos promedio", value: fmtNum(averages.robosCount) },
            ].map((entry) => (
              <div key={entry.label} className="rounded-xl border bg-card p-4 text-center">
                <p className="mb-1 text-xs leading-snug text-muted-foreground">{entry.label}</p>
                <p className="text-lg font-bold tabular-nums">{entry.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {([
              ["Conducción nocturna", experienciaProfesional.conduccionNocturnaDistribution],
              ["Largas distancias", experienciaProfesional.largasDistanciasDistribution],
            ] as [string, { key: string; label: string; count: number; percentage: number; }[]][]).map(([title, items]) => (
              <div key={title}>
                <p className="mb-3 text-xs font-semibold text-muted-foreground">{title}</p>
                <div className="space-y-2">
                  {items.map((entry) => (
                    <div key={entry.key} className="flex items-center gap-2">
                      <span className="w-20 shrink-0 text-xs text-muted-foreground">{entry.label}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full" style={{ width: `${entry.percentage}%`, background: COND_COLORS[entry.key] ?? "#6b7280" }} />
                      </div>
                      <span className="w-10 text-right text-xs font-semibold tabular-nums">{entry.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Indicadores — Promedios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <ProgressBar label="Experiencia declarada" value={averages.experienciaDeclaradaPct} color="#6366f1" />
            <ProgressBar label="Capacidad técnica" value={averages.capacidadTecnicaPct} color="#3b82f6" />
            <ProgressBar label="Documentación presentada" value={averages.documentacionPresentadaPct} color="#22c55e" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Licencia de Conducir — Distribución</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="mb-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-center">
                <p className="text-xs font-medium text-green-700">Válidas</p>
                <p className="text-2xl font-bold text-green-700">{licencia.validasCount}</p>
                <p className="text-xs text-muted-foreground">{licValidaPct}%</p>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-center">
                <p className="text-xs font-medium text-red-700">No válidas</p>
                <p className="text-2xl font-bold text-red-700">{licencia.noValidasCount}</p>
                <p className="text-xs text-muted-foreground">{100 - licValidaPct}%</p>
              </div>
            </div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Distribución por tipo</p>
            <div style={{ height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={licencia.tiposDistribution} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="key" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#6b7280" }} width={28} />
                  <Tooltip formatter={(value: number) => [`${value}`, "Colaboradores"]} />
                  <Bar dataKey="count" maxBarSize={48} radius={[4, 4, 0, 0]}>
                    {licencia.tiposDistribution.map((entry) => (
                      <Cell key={entry.key} fill={TIPO_COLORS[entry.key] ?? "#6b7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
              <span>
                <span className="font-medium text-foreground">Emisor más frecuente:</span> {licencia.emisorMasFrecuente}
              </span>
              <span>
                <span className="font-medium text-foreground">País más frecuente:</span> {licencia.paisMasFrecuente}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IndividualDashboard({ data }: { data: IndividualData }) {
  const { evaluado, competenciaVialPct, areas, experienciaProfesional, indicadores, licencia } = data;
  const licColor = licencia.estatus === "Válido" ? "text-green-700" : "text-red-700";
  const licBackground = licencia.estatus === "Válido" ? "bg-green-100 border-green-300" : "bg-red-100 border-red-300";

  return (
    <div className="space-y-5">
      <Card className="border-2 border-primary/30">
        <CardContent className="px-5 pb-5 pt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Colaborador</p>
              <p className="truncate text-xl font-bold">{evaluado.fullName}</p>
              <p className="mt-0.5 font-mono text-sm text-muted-foreground">{evaluado.ninOrCurp}</p>
            </div>
            <CompetenciaGauge value={Math.round(competenciaVialPct)} large />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pb-1 pt-5">
          <CardTitle className="text-sm font-semibold">Áreas Evaluadas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 px-5 pb-5">
          {AREA_META.map((entry) => {
            const value = areas[entry.key] ?? 0;

            return (
              <div key={entry.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{entry.label}</span>
                  <span className="ml-2 shrink-0 font-bold" style={{ color: entry.color }}>
                    {Math.round(value)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full" style={{ width: `${value}%`, background: entry.color }} />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Experiencia Profesional</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <dl className="space-y-2.5">
              {[
                { term: "Experiencia", value: `${experienciaProfesional.experienciaAnios} año${experienciaProfesional.experienciaAnios !== 1 ? "s" : ""}` },
                { term: "Transporte principal", value: experienciaProfesional.transportePrincipal },
                { term: "Accidentes", value: String(experienciaProfesional.accidentesCount) },
                { term: "Robos", value: String(experienciaProfesional.robosCount) },
                { term: "Conducción nocturna", value: experienciaProfesional.conduccionNocturna },
                { term: "Largas distancias", value: experienciaProfesional.largasDistancias },
              ].map((row) => (
                <div key={row.term} className="flex items-center justify-between border-b py-1.5 last:border-0">
                  <dt className="text-xs text-muted-foreground">{row.term}</dt>
                  <dd className="text-sm font-semibold">{row.value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-5 pb-1 pt-5">
            <CardTitle className="text-sm font-semibold">Indicadores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-5 pb-5">
            <ProgressBar label="Experiencia declarada" value={indicadores.experienciaDeclaradaPct} color="#6366f1" />
            <ProgressBar label="Capacidad técnica" value={indicadores.capacidadTecnicaPct} color="#3b82f6" />
            <ProgressBar label="Documentación presentada" value={indicadores.documentacionPresentadaPct} color="#22c55e" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pb-1 pt-5">
          <CardTitle className="text-sm font-semibold">Licencia de Conducir</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "Número", value: licencia.numero },
              { label: "Tipo", value: `Tipo ${licencia.tipo}` },
              { label: "Emisor", value: licencia.emisor },
              { label: "País", value: licencia.pais },
              { label: "Emitido", value: licencia.emitido },
            ].map((entry) => (
              <div key={entry.label} className="rounded-xl border bg-card px-4 py-3">
                <p className="mb-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">{entry.label}</p>
                <p className="truncate text-sm font-semibold">{entry.value}</p>
              </div>
            ))}
            <div className={`rounded-xl border px-4 py-3 ${licBackground}`}>
              <p className="mb-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">Estatus</p>
              <p className={`text-sm font-bold ${licColor}`}>{licencia.estatus}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function AutotransporteTab({ area, subarea }: { area?: string; subarea?: string }) {
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const formatDate = (value: Date) => value.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [collaborator, setCollaborator] = useState<CollaboratorOption | null>(null);

  const overviewData = ercAnalyticsMock.autotransporte.overview;
  const individualData = collaborator ? ercAnalyticsMock.autotransporte.individuals[collaborator.id] ?? null : null;
  const isIndividual = collaborator !== null;

  void startDate;
  void endDate;
  void area;
  void subarea;

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="pb-4 pt-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex min-w-[140px] flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" /> Fecha Inicio
              </label>
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="h-8 text-sm" data-testid="auto-filter-start" />
            </div>
            <div className="flex min-w-[140px] flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" /> Fecha Fin
              </label>
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="h-8 text-sm" data-testid="auto-filter-end" />
            </div>
            <div className="flex min-w-[200px] flex-1 flex-col gap-1">
              <label className="flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" /> Colaborador
              </label>
              <CollabSearch value={collaborator} collaborators={ercAnalyticsMock.collaborators} onSelect={setCollaborator} onClear={() => setCollaborator(null)} />
            </div>
            {isIndividual ? (
              <button
                type="button"
                onClick={() => setCollaborator(null)}
                className="flex h-8 items-center gap-1 text-xs text-primary underline underline-offset-2"
                data-testid="button-auto-ver-general"
              >
                <ChevronRight className="h-3 w-3 rotate-180" /> Ver analítica general
              </button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {isIndividual ? (
        individualData ? (
          <IndividualDashboard data={individualData} />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-muted/30 py-16 text-center">
            <Truck className="h-8 w-8 text-muted-foreground" />
            <p className="text-base font-semibold">Sin datos para este colaborador</p>
            <p className="text-sm text-muted-foreground">No se encontraron evaluaciones ERC - Autotransporte completadas.</p>
          </div>
        )
      ) : overviewData ? (
        <GeneralDashboard data={overviewData} />
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border bg-muted/30 py-16 text-center">
          <Truck className="h-8 w-8 text-muted-foreground" />
          <p className="text-base font-semibold">No hay datos de ERC - Autotransporte para el periodo seleccionado</p>
          <p className="text-sm text-muted-foreground">Intenta ampliar el rango de fechas o generar evaluaciones ERC completadas.</p>
        </div>
      )}
    </div>
  );
}
