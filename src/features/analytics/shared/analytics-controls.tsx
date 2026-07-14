import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Users,
  Calendar,
  Receipt,
  Settings2,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  AnalyticsAreaOption,
  AnalyticsCollaborator,
} from "@/features/analytics/types";
import { analyticsPresets } from "@/features/analytics/mock/filters.mock";
import { cn } from "@/lib/cn";
import { DataStats } from "@/interfaces/DataStats.interface";
import { navigate } from "@/hooks/use-pathname";
import { billingPeriodsMock } from "@/mock/console-data";
import { useAppState } from "@/app/app-state";

const statCardMeta = [
  {
    title: "Total Evaluados",
    key: "totalEvaluados",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-600/10",
  },
  {
    title: "Procesos Abiertos",
    key: "openProcesses",
    icon: Activity,
    color: "text-amber-600",
    bgColor: "bg-amber-600/10",
  },
  {
    title: "Completados",
    key: "completedProcesses",
    icon: CheckCircle,
    color: "text-emerald-600",
    bgColor: "bg-emerald-600/10",
  },
  {
    title: "Con Alertas",
    key: "flaggedEvaluados",
    icon: AlertTriangle,
    color: "text-rose-600",
    bgColor: "bg-rose-600/10",
  },
] as const;

const controlClassName =
  "h-9 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-1 focus:ring-ring";

// ─── Organizaciones con acceso restringido a las stat cards ──────────────────
const RESTRICTED_ORGANIZATIONS = ["BUSINESS PREY"];

// ─── Skeleton stat card ───────────────────────────────────────────────────────
function SkeletonStatCard() {
  return (
    <div className="rounded-xl border border-border/50 bg-card shadow-sm">
      <div className="flex flex-col items-center justify-center space-y-4 pb-3 pt-6 px-4">
        <div className="h-11 w-11 rounded-2xl bg-slate-200 animate-pulse" />
        <div className="h-3.5 w-24 rounded bg-slate-200 animate-pulse" />
      </div>
      <div className="flex flex-col items-center justify-center pb-6 pt-2">
        <div className="h-9 w-16 rounded-lg bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}

// ─── AnalyticsSelect ──────────────────────────────────────────────────────────
type AnalyticsSelectProps = {
  label?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
  testId?: string;
  disabled?: boolean;
};

type BillingLine = {
  id: number;
  billingPeriodId: number;
  processKey: string;
  label: string;
  emitted: number;
  completed: number;
  unitPriceApplied: string;
  amount: string;
};

type BillingPeriod = {
  id: number;
  clientId: number;
  companyName: string;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  status: "PAGADO" | "PENDIENTE" | "VENCIDO";
  computedStatus: "PAGADO" | "PENDIENTE" | "VENCIDO";
  emittedCount: number;
  completedCount: number;
  totalAmount: string;
  createdAt: string;
  lines: BillingLine[];
};

type PriceListData = {
  prices: Record<string, number>;
  validFrom: string | null;
};

export function AnalyticsSelect({
  label,
  value,
  options,
  onChange,
  className,
  testId,
  disabled,
}: AnalyticsSelectProps) {
  return (
    <label className={cn("flex min-w-[160px] flex-col gap-1", className)}>
      {label ? (
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      ) : null}
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            controlClassName,
            "appearance-none pr-8",
            disabled && "cursor-not-allowed bg-muted/40",
          )}
          data-testid={testId}
          disabled={disabled}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </label>
  );
}

// ─── AnalyticsHeader ──────────────────────────────────────────────────────────
type AnalyticsHeaderProps = {
  title: string;
  description: string;
};

export function AnalyticsHeader({ title, description }: AnalyticsHeaderProps) {
  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

// ─── AnalyticsGlobalFilters ───────────────────────────────────────────────────
type AnalyticsGlobalFiltersProps = {
  showDateRange: boolean;
  DataStat?: DataStats;
  preset: string;
  onChangePreset: (value: string) => void;
  startDate: string | null;
  onChangeStartDate: (value: string) => void;
  endDate: string | null;
  onChangeEndDate: (value: string) => void;
  area: string;
  onChangeArea: (value: string) => void;
  subarea: string;
  onChangeSubarea: (value: string) => void;
  areas: AnalyticsAreaOption[];
  NameCompany?: string;
  isLoading?: boolean;
};

export function AnalyticsGlobalFilters({
  DataStat,
  showDateRange,
  preset,
  onChangePreset,
  startDate,
  onChangeStartDate,
  endDate,
  onChangeEndDate,
  area,
  onChangeArea,
  subarea,
  onChangeSubarea,
  areas,
  NameCompany,
  isLoading,
}: AnalyticsGlobalFiltersProps) {
  // ── Solo mostrar skeleton si aún no llegó el dato (null/undefined) ──────────
  const isStatsLoading =
    isLoading || !DataStat || DataStat?.overview?.totalCpvGenerados == null;

  const { session } = useAppState();
  const isRestrictedOrg = RESTRICTED_ORGANIZATIONS.includes(
    session.organization?.trim().toUpperCase(),
  );
  const [activeTab, setActiveTab] = useState("periodo");
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [detailPeriodId, setDetailPeriodId] = useState<number | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);
  const periodOptions = useMemo(() => buildPeriodOptions(), []);
  const [periods, setPeriods] = useState<BillingPeriod[]>(buildPeriods());
  const [priceData, setPriceData] = useState<PriceListData>(buildPriceData());

  function buildPeriodOptions() {
    const options = [];
    const now = new Date(2026, 2, 19);
    for (let index = 0; index < 12; index += 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
      const start = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
      const lastDay = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        0,
      ).getDate();
      const end = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
      const label = date.toLocaleDateString("es-MX", {
        month: "long",
        year: "numeric",
      });
      options.push({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        start,
        end,
      });
    }
    return options;
  }

  function buildPeriods(): BillingPeriod[] {
    return billingPeriodsMock.map((period, index) => {
      const option = buildPeriodOptions()[index] ?? buildPeriodOptions()[0];
      const unitPrices: Record<string, number> = {
        "N1B - Autenticación": 685,
        "N2B - Verificación documental": 712,
        "ERC - Riesgo": 1305,
        "ERC - Solvencia": 1205,
        "ERC - Psicométrico": 1137,
        DPR: 1591,
        "Credencial digital": 747,
        "Credencial física": 821,
      };

      const lines: BillingLine[] = period.lines.map((line, lineIndex) => ({
        id: period.id * 10 + lineIndex,
        billingPeriodId: period.id,
        processKey:
          line.label === "N1B - Autenticación"
            ? "N1B"
            : line.label === "N2B - Verificación documental"
              ? "N2B"
              : line.label === "ERC - Riesgo"
                ? "ERC_RIESGO"
                : line.label === "ERC - Solvencia"
                  ? "ERC_SOLVENCIA"
                  : line.label === "ERC - Psicométrico"
                    ? "ERC_PSICOMETRICO"
                    : line.label === "Credencial digital"
                      ? "CREDENCIAL_DIGITAL"
                      : line.label === "Credencial física"
                        ? "CREDENCIAL_FISICA"
                        : "DPR",
        label: line.label,
        emitted: line.emitted,
        completed: line.completed,
        unitPriceApplied: String(unitPrices[line.label] ?? 0),
        amount: String(line.amount),
      }));

      return {
        id: period.id,
        clientId: 1,
        companyName: period.companyName,
        periodStart: option.start,
        periodEnd: option.end,
        dueDate: period.dueDate,
        status: period.status,
        computedStatus: period.status,
        emittedCount: period.emitted,
        completedCount: period.completed,
        totalAmount: String(period.total),
        createdAt: `${option.start}T08:00:00.000Z`,
        lines,
      };
    });
  }

  function buildPriceData(): PriceListData {
    return {
      validFrom: "2026-03-01",
      prices: {
        N1B: 685,
        N2B: 712,
        N3B: 740,
        N4B: 815,
        N5B: 865,
        ERC_SOCIOECONOMICO: 1190,
        ERC_PSICOMETRICO: 1137,
        ERC_SOLVENCIA: 1205,
        ERC_AUTOTRANSPORTE: 1180,
        ERC_RIESGO: 1305,
        DPR: 1591,
        CREDENCIAL_DIGITAL: 747,
        CREDENCIAL_FISICA: 821,
      },
    };
  }

  const payloadStats = {
    totalEvaluados: DataStat?.overview?.totalCpvGenerados ?? 0,
    openProcesses: 0,
    completedProcesses: 0,
    flaggedEvaluados: 0,
  };

  const subareas = useMemo(() => {
    const selectedArea = areas.find((entry) => entry.name === area);
    return ["Todas", ...(selectedArea?.subareas ?? [])];
  }, [area, areas]);

  return (
    <>
      <Card className="shadow-sm">
        <CardContent className="flex flex-wrap items-end gap-3 py-4">
          {showDateRange ? (
            <>
              <div className="flex flex-col gap-2">
                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground pt-5">
                  <Calendar className="h-3.5 w-3.5" />
                  Rango rápido
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {analyticsPresets.map((option) => (
                    <Button
                      key={option}
                      type="button"
                      size="sm"
                      variant={preset === option ? "primary" : "secondary"}
                      onClick={() => onChangePreset(option)}
                      className="h-7 px-2.5"
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              </div>

              <label className="flex min-w-[150px] flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Fecha Inicio
                </span>
                <Input
                  type="date"
                  value={startDate ?? ""}
                  onChange={(event) => onChangeStartDate(event.target.value)}
                  className="h-9"
                />
              </label>
              <label className="flex min-w-[150px] flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Fecha Fin
                </span>
                <Input
                  type="date"
                  value={endDate ?? ""}
                  onChange={(event) => onChangeEndDate(event.target.value)}
                  className="h-9"
                />
              </label>

              <PageShell>
                <div className="flex flex-col gap-8">
                  <div>
                    <h1 className="font-display text-3xl font-bold text-foreground">
                      Panel Estadístico
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                      Resumen de la empresa.
                    </p>
                  </div>

                  {/* ── Cards: skeleton mientras carga, datos una vez listos ── */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {isStatsLoading
                      ? Array.from({ length: 4 }).map((_, i) => (
                          <SkeletonStatCard key={i} />
                        ))
                      : statCardMeta.map((stat) => {
                          const Icon = stat.icon;
                          const value =
                            stat.key === "totalEvaluados"
                              ? payloadStats.totalEvaluados
                              : stat.key === "openProcesses"
                                ? payloadStats.openProcesses
                                : stat.key === "completedProcesses"
                                  ? payloadStats.completedProcesses
                                  : stat.key === "flaggedEvaluados"
                                    ? payloadStats.flaggedEvaluados
                                    : 0;

                          return (
                            <Card
                              key={stat.title}
                              id={stat.key}
                              onClick={() => {
                                if (isRestrictedOrg) return;
                                // ── Click directo en la card, sin getElementById ──
                                if (
                                  stat.key === "totalEvaluados" &&
                                  NameCompany
                                ) {
                                  navigate(`/evaluadosbs/${NameCompany}`);
                                }
                              }}
                              className={cn(
                                "border-border/50 shadow-sm transition-shadow relative group",
                                isRestrictedOrg
                                  ? "cursor-not-allowed opacity-90"
                                  : "cursor-pointer hover:shadow-md",
                              )}
                            >
                              {/* Tooltip solo en Total Evaluados, y solo si no está restringido */}
                              {stat.key === "totalEvaluados" &&
                                !isRestrictedOrg && (
                                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 px-2.5 py-1 text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                                    Ver evaluados de esta empresa →
                                    <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800" />
                                  </div>
                                )}
                              <CardHeader className="flex flex-col items-center justify-center space-y-4 pb-3 pt-6 text-center">
                                <div
                                  className={`rounded-2xl p-3 ${stat.bgColor}`}
                                >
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
                </div>
              </PageShell>
            </>
          ) : null}
        </CardContent>
      </Card>
    </>
  );
}

// ─── CollaboratorPicker ───────────────────────────────────────────────────────
type CollaboratorPickerProps = {
  value: AnalyticsCollaborator | null;
  collaborators: AnalyticsCollaborator[];
  onChange: (value: AnalyticsCollaborator | null) => void;
  placeholder?: string;
  testId?: string;
};

export function CollaboratorPicker({
  value,
  collaborators,
  onChange,
  placeholder = "Buscar colaborador...",
  testId,
}: CollaboratorPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return collaborators;
    return collaborators.filter(
      (entry) =>
        entry.fullName.toLowerCase().includes(normalized) ||
        entry.ninOrCurp.toLowerCase().includes(normalized),
    );
  }, [collaborators, query]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  if (value) {
    return (
      <div className="flex h-9 items-center gap-2 rounded-md border border-border bg-muted/30 px-3 text-sm">
        <span className="truncate">{value.fullName}</span>
        <button
          type="button"
          className="ml-auto text-muted-foreground hover:text-foreground"
          onClick={() => onChange(null)}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        className="h-9 pl-9"
        data-testid={testId}
      />
      {open ? (
        <div className="absolute left-0 top-11 z-20 max-h-56 w-full overflow-auto rounded-md border border-border bg-popover shadow-md">
          {results.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              Sin resultados
            </p>
          ) : (
            results.map((collaborator) => (
              <button
                key={collaborator.id}
                type="button"
                className="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-accent"
                onMouseDown={() => {
                  onChange(collaborator);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="font-medium">{collaborator.fullName}</span>
                <span className="text-xs text-muted-foreground">
                  {collaborator.ninOrCurp}
                </span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

// ─── ErcFilters ───────────────────────────────────────────────────────────────
type ErcFiltersProps = {
  startDate: string;
  endDate: string;
  onChangeStartDate: (value: string) => void;
  onChangeEndDate: (value: string) => void;
  collaborator: AnalyticsCollaborator | null;
  collaborators: AnalyticsCollaborator[];
  onChangeCollaborator: (value: AnalyticsCollaborator | null) => void;
  testIdPrefix: string;
};

export function ErcFilters({
  startDate,
  endDate,
  onChangeStartDate,
  onChangeEndDate,
  collaborator,
  collaborators,
  onChangeCollaborator,
  testIdPrefix,
}: ErcFiltersProps) {
  return (
    <Card>
      <CardContent className="pt-5 pb-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Fecha Inicio
            </span>
            <Input
              type="date"
              value={startDate}
              onChange={(event) => onChangeStartDate(event.target.value)}
              className="h-9"
              data-testid={`${testIdPrefix}-start`}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Fecha Fin
            </span>
            <Input
              type="date"
              value={endDate}
              onChange={(event) => onChangeEndDate(event.target.value)}
              className="h-9"
              data-testid={`${testIdPrefix}-end`}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Colaborador
            </span>
            <CollaboratorPicker
              value={collaborator}
              collaborators={collaborators}
              onChange={onChangeCollaborator}
              testId={`${testIdPrefix}-collab`}
            />
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
