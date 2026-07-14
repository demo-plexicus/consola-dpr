import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Calendar,
  Search,
  X,
  User,
  DollarSign,
  TrendingDown,
  CreditCard,
  AlertTriangle,
  Wallet,
} from "lucide-react";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";

type CollaboratorOption = (typeof ercAnalyticsMock.collaborators)[number];
type OverviewData = typeof ercAnalyticsMock.solvencia.overview;
type IndividualData = (typeof ercAnalyticsMock.solvencia.individuals)[keyof typeof ercAnalyticsMock.solvencia.individuals];

const BURO_META: Record<string, { label: string; textCls: string; bgCls: string; hex: string }> = {
  tendencia_pago: { label: "Tendencia a Pago", textCls: "text-green-700", bgCls: "bg-green-100", hex: "#16a34a" },
  tendencia_atraso: { label: "Tendencia a Atraso", textCls: "text-yellow-700", bgCls: "bg-yellow-100", hex: "#ca8a04" },
  tendencia_impago: { label: "Tendencia a Impago", textCls: "text-red-700", bgCls: "bg-red-100", hex: "#dc2626" },
  sin_registro: { label: "Sin Registro en Buró", textCls: "text-gray-600", bgCls: "bg-gray-100", hex: "#6b7280" },
  bloqueado: { label: "Buró Bloqueado", textCls: "text-red-900", bgCls: "bg-red-200", hex: "#7f1d1d" },
};

const GASTO_COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#ec4899", "#f43f5e", "#f97316", "#eab308", "#22c55e", "#14b8a6"];

const formatMoney = (value: number | null | undefined, decimals = 0) => {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

const formatPercent = (value: number | null | undefined) => (value != null ? `${Math.round(value)}%` : "—");

function GaugeArc({ value, color, size = 80 }: { value: number | null; color: string; size?: number }) {
  const stroke = size * 0.115;
  const radius = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const startDeg = 225;
  const sweep = 270;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcPath = (sweepAngle: number) => {
    const start = toRad(startDeg);
    const end = toRad(startDeg + sweepAngle);
    const x1 = cx + radius * Math.cos(start);
    const y1 = cy + radius * Math.sin(start);
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${sweepAngle > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };

  const filled = Math.max(0, Math.min(sweep, ((value ?? 0) / 100) * sweep));

  return (
    <svg width={size} height={size} className="overflow-visible shrink-0">
      <path d={arcPath(sweep)} fill="none" stroke="#e5e7eb" strokeWidth={stroke} strokeLinecap="round" />
      <path d={arcPath(filled)} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
    </svg>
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
        <button type="button" onClick={onClear} className="shrink-0 hover:text-destructive" data-testid="button-clear-solvencia-collab">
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
        data-testid="input-solvencia-search"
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
              data-testid={`solvencia-collab-option-${entry.id}`}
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

function KpiCard({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <Card className="min-w-0">
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/10 p-2 shrink-0">
            <Icon className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs leading-snug text-muted-foreground">{label}</p>
            <p className="mt-0.5 truncate text-lg font-bold tabular-nums">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DonutWithLegend({
  data,
  title,
  height = 160,
}: {
  data: { name: string; value: number; color: string; sub?: string }[];
  title: string;
  height?: number;
}) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="text-sm font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 px-5 pb-5">
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius="42%" outerRadius="65%" dataKey="value" paddingAngle={data.length > 1 ? 3 : 0}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number, name: string) => [total > 0 ? `${((value / total) * 100).toFixed(1)}%` : "0%", name]} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1.5">
          {data.map((entry, index) => (
            <div key={index} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: entry.color }} />
                <span className="truncate text-xs text-muted-foreground">{entry.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {entry.sub ? <span className="text-xs font-semibold tabular-nums">{entry.sub}</span> : null}
                <span className="w-10 text-right text-xs text-muted-foreground">{total > 0 ? `${((entry.value / total) * 100).toFixed(1)}%` : "—"}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function TendenciaCard({ distribution }: { distribution: OverviewData["tendenciaDistribution"] }) {
  const withData = distribution.filter((entry) => entry.count > 0);
  const pieData = withData.map((entry) => ({
    name: BURO_META[entry.buroStatus]?.label ?? entry.buroStatus,
    value: entry.count,
    color: BURO_META[entry.buroStatus]?.hex ?? "#6b7280",
  }));
  const total = distribution.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <Card className="flex flex-col">
      <CardHeader className="px-5 pt-5 pb-1">
        <CardTitle className="text-sm font-semibold">Tendencia a Pago</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 px-5 pb-5">
        {pieData.length > 0 ? (
          <div style={{ height: 150 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius="40%" outerRadius="62%" dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number, name: string) => [`${value} (${total > 0 ? ((value / total) * 100).toFixed(1) : 0}%)`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : null}
        <div className="space-y-2">
          {distribution.map((entry) => {
            const meta = BURO_META[entry.buroStatus];
            return (
              <div key={entry.buroStatus} className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: meta?.hex ?? "#6b7280" }} />
                <span className="flex-1 truncate text-xs text-muted-foreground">{meta?.label ?? entry.buroStatus}</span>
                <span className="shrink-0 text-xs font-semibold tabular-nums">{entry.count}</span>
                <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">{formatPercent(entry.percentage)}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function GeneralDashboard({ data }: { data: OverviewData }) {
  const incomePieData = [
    { name: "Comprobable", value: data.ingresoDistribution.comprobablePct, color: "#6366f1", sub: formatMoney(data.ingresoDistribution.comprobablePromedio) },
    { name: "No Comprobable", value: data.ingresoDistribution.noComprobablePct, color: "#a855f7", sub: formatMoney(data.ingresoDistribution.noComprobablePromedio) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="ERC Solvencia completados" value={String(data.totalCompleted)} icon={CreditCard} />
        <KpiCard label="Ingreso mensual promedio" value={formatMoney(data.kpis.ingresoMensualPromedio)} icon={DollarSign} />
        <KpiCard label="Gasto mensual promedio" value={formatMoney(data.kpis.gastoMensualPromedio)} icon={TrendingDown} />
        <KpiCard label="Deuda Buró promedio" value={formatMoney(data.kpis.deudaMensualBuroPromedio)} icon={AlertTriangle} />
        <KpiCard label="Capacidad de ahorro prom." value={formatPercent(data.kpis.capacidadAhorroPctPromedio)} icon={Wallet} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DonutWithLegend data={incomePieData} title="Distribución del Ingreso" height={160} />
        <TendenciaCard distribution={data.tendenciaDistribution} />
      </div>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Distribución del Gasto en 9 Categorías</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.gastoDistribution} margin={{ top: 4, right: 8, left: 0, bottom: 72 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 10, fill: "#6b7280" }}
                angle={-40}
                textAnchor="end"
                interval={0}
                height={72}
                tickFormatter={(value: string) => (value.length > 20 ? `${value.slice(0, 20)}…` : value)}
              />
              <YAxis tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}k`} tick={{ fontSize: 10, fill: "#6b7280" }} width={44} />
              <Tooltip
                formatter={(value: number, _name: string, props: any) => [
                  `${formatMoney(value)} · ${props?.payload?.pctIngreso?.toFixed(1) ?? "—"}% del ingreso`,
                  "Promedio mensual",
                ]}
                cursor={{ fill: "rgba(0,0,0,0.04)" }}
              />
              <Bar dataKey="avgAmount" radius={[4, 4, 0, 0]} maxBarSize={52}>
                {data.gastoDistribution.map((_, index) => (
                  <Cell key={index} fill={GASTO_COLORS[index % GASTO_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Perfil Financiero General</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: "Antigüedad crediticia", value: data.creditProfile.antiguedadPromedio != null ? `${data.creditProfile.antiguedadPromedio.toFixed(1)} años` : "—" },
              { label: "Créditos promedio", value: data.creditProfile.numeroCreditosPromedio != null ? data.creditProfile.numeroCreditosPromedio.toFixed(1) : "—" },
              { label: "Deuda total promedio", value: formatMoney(data.creditProfile.deudaTotalPromedio) },
              { label: "Score crediticio prom.", value: data.creditProfile.scoreCrediticioPromedio != null ? String(data.creditProfile.scoreCrediticioPromedio) : "—" },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums">{item.value}</p>
              </div>
            ))}
            <div>
              <p className="text-xs text-muted-foreground">Categoría más frecuente</p>
              <div className="mt-1">
                {(() => {
                  const meta = BURO_META[data.creditProfile.categoriaFrecuente];
                  return meta ? <Badge className={`border-0 text-xs ${meta.bgCls} ${meta.textCls}`}>{meta.label}</Badge> : <span className="text-sm font-bold">—</span>;
                })()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Indicadores Clave</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { value: data.indicadores.actividadInformalPct, label: "Actividad Informal", color: "#f97316" },
              { value: data.indicadores.capacidadEndeudamientoPct, label: "Cap. de Endeudamiento", color: "#ef4444" },
              { value: data.indicadores.aportacionDeudaTotalPct, label: "Aportación a Deuda Total", color: "#8b5cf6" },
            ].map((indicator) => (
              <div key={indicator.label} className="flex flex-col items-center rounded-xl border bg-card px-3 py-4">
                <GaugeArc value={indicator.value} color={indicator.color} size={90} />
                <p className="mt-2 text-2xl font-bold tabular-nums leading-none" style={{ color: indicator.color }}>
                  {indicator.value != null ? `${Math.round(indicator.value)}%` : "—"}
                </p>
                <p className="mt-1.5 text-center text-xs leading-tight text-muted-foreground">{indicator.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Capacidad de Ahorro</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-6">
          <div className="flex flex-col items-center gap-3">
            <GaugeArc value={data.capacidadAhorro.pctPromedio} color="#22c55e" size={110} />
            <p className="text-3xl font-bold tabular-nums leading-none text-green-600">{formatPercent(data.capacidadAhorro.pctPromedio)}</p>
            <p className="text-xs text-muted-foreground">Ahorro promedio del grupo</p>
            <div className="mt-2 w-full max-w-sm rounded-xl border bg-muted/50 px-5 py-4 text-center">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Préstamo mensual sugerido</p>
              <p className="mt-1 text-base font-bold text-foreground tabular-nums">
                {data.capacidadAhorro.prestamoSugeridoMin != null && data.capacidadAhorro.prestamoSugeridoMax != null
                  ? `${formatMoney(data.capacidadAhorro.prestamoSugeridoMin)} a ${formatMoney(data.capacidadAhorro.prestamoSugeridoMax)}`
                  : "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function IndividualDashboard({ data }: { data: IndividualData }) {
  const buroMeta = BURO_META[data.buroStatus] ?? { label: data.buroStatus, textCls: "text-gray-600", bgCls: "bg-gray-100", hex: "#6b7280" };
  const gastoItems = [
    { key: "gastoAlimentos", label: "Alimentos, Bebidas y/o Tabaco", value: data.gastoAlimentos },
    { key: "gastoRopa", label: "Ropa y calzado", value: data.gastoRopa },
    { key: "gastoVivienda", label: "Servicios de vivienda", value: data.gastoVivienda },
    { key: "gastoLimpieza", label: "Limpieza y cuidados", value: data.gastoLimpieza },
    { key: "gastoSalud", label: "Cuidados de salud", value: data.gastoSalud },
    { key: "gastoTransporte", label: "Transporte y comunicaciones", value: data.gastoTransporte },
    { key: "gastoEducacion", label: "Educación y Entretenimiento", value: data.gastoEducacion },
    { key: "gastoCuidados", label: "Cuidados personales", value: data.gastoCuidados },
    { key: "gastoOtros", label: "Otros gastos", value: data.gastoOtros },
  ];
  const incomePieData = [
    { name: "Comprobable", value: data.ingresoComprobable, color: "#6366f1", sub: formatMoney(data.ingresoComprobable) },
    { name: "No Comprobable", value: data.ingresoNoComprobable, color: "#a855f7", sub: formatMoney(data.ingresoNoComprobable) },
  ];

  return (
    <div className="space-y-5">
      <Card className="border-primary/25">
        <CardContent className="px-5 pt-5 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Colaborador</p>
              <p className="truncate text-xl font-bold">{data.evaluado.fullName}</p>
              <p className="mt-0.5 font-mono text-sm text-muted-foreground">{data.evaluado.ninOrCurp}</p>
            </div>
            <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
              <Badge className={`${buroMeta.bgCls} ${buroMeta.textCls} border-0 px-2.5 py-0.5 text-xs font-semibold`}>
                {buroMeta.label}
              </Badge>
              {data.scoreCrediticio != null ? (
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Score Buró</p>
                  <p className="text-3xl font-extrabold leading-none tabular-nums" style={{ color: buroMeta.hex }}>
                    {data.scoreCrediticio}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t pt-4 sm:grid-cols-4">
            {[
              { label: "Ingreso mensual", value: formatMoney(data.ingresoMensualTotal) },
              { label: "Gasto mensual", value: formatMoney(data.gastoMensualTotal) },
              { label: "Deuda Buró", value: formatMoney(data.deudaMensualBuro) },
              { label: "Num. créditos", value: String(data.numeroCreditos) },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="mt-0.5 text-sm font-bold tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DonutWithLegend data={incomePieData} title="Distribución del Ingreso" height={150} />
        <Card className="flex flex-col">
          <CardHeader className="px-5 pt-5 pb-1">
            <CardTitle className="text-sm font-semibold">Capacidad de Ahorro y Préstamo</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col items-center justify-center gap-3 px-5 pb-5">
            <GaugeArc value={data.capacidadAhorroPct} color="#22c55e" size={100} />
            <p className="text-3xl font-bold tabular-nums leading-none text-green-600">{formatPercent(data.capacidadAhorroPct)}</p>
            <p className="text-xs text-muted-foreground">Capacidad de ahorro</p>
            <div className="mt-1 w-full rounded-xl border bg-muted/50 px-4 py-3 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Préstamo mensual sugerido</p>
              <p className="mt-1 text-sm font-bold text-foreground tabular-nums">
                {data.prestamoMensualSugeridoMax > 0
                  ? `${formatMoney(data.prestamoMensualSugeridoMin)} a ${formatMoney(data.prestamoMensualSugeridoMax)}`
                  : "Sin capacidad disponible"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Indicadores Financieros</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { value: data.actividadInformalPct, label: "Actividad Informal", color: "#f97316" },
              { value: data.capacidadEndeudamientoPct, label: "Cap. de Endeudamiento", color: "#ef4444" },
              { value: data.aportacionDeudaTotalPct, label: "Aportación a Deuda Total", color: "#8b5cf6" },
            ].map((indicator) => (
              <div key={indicator.label} className="flex flex-col items-center rounded-xl border bg-card px-3 py-4">
                <GaugeArc value={indicator.value} color={indicator.color} size={90} />
                <p className="mt-2 text-2xl font-bold tabular-nums leading-none" style={{ color: indicator.color }}>
                  {indicator.value != null ? `${Math.round(indicator.value)}%` : "—"}
                </p>
                <p className="mt-1.5 text-center text-xs leading-tight text-muted-foreground">{indicator.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">
            Distribución del Gasto
            <span className="ml-2 text-xs font-normal text-muted-foreground">Total: {formatMoney(data.gastoMensualTotal)}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="space-y-3">
            {gastoItems.map((item, index) => {
              const percentageValue = data.ingresoMensualTotal > 0 ? (item.value / data.ingresoMensualTotal) * 100 : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex-1 truncate text-muted-foreground">{item.label}</span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {formatMoney(item.value)}
                      <span className="ml-1 font-normal text-muted-foreground">({percentageValue.toFixed(1)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, percentageValue)}%`, background: GASTO_COLORS[index % GASTO_COLORS.length] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="px-5 pt-5 pb-1">
          <CardTitle className="text-sm font-semibold">Perfil Crediticio</CardTitle>
        </CardHeader>
        <CardContent className="px-5 pb-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: "Score Crediticio", value: data.scoreCrediticio != null ? String(data.scoreCrediticio) : "N/A" },
              { label: "Antigüedad crediticia", value: `${data.antiguedadCrediticiaAnios.toFixed(1)} años` },
              { label: "Número de créditos", value: String(data.numeroCreditos) },
              { label: "Deuda total declarada", value: formatMoney(data.deudaTotal) },
              { label: "Deuda mensual Buró", value: formatMoney(data.deudaMensualBuro) },
              { label: "% Aportación deuda", value: formatPercent(data.aportacionDeudaTotalPct) },
              { label: "Tendencia", value: buroMeta.label },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-muted/60 px-3 py-2.5">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-0.5 truncate text-sm font-bold">{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-20 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="h-80 animate-pulse rounded-xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}

export function SolvenciaTab({ area, subarea }: { area?: string; subarea?: string }) {
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const formatDate = (date: Date) => date.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(formatDate(oneYearAgo));
  const [endDate, setEndDate] = useState(formatDate(now));
  const [collaborator, setCollaborator] = useState<CollaboratorOption | null>(null);

  const isIndividual = collaborator !== null;

  const overview = useMemo(() => ercAnalyticsMock.solvencia.overview, [startDate, endDate, area, subarea]);
  const individual = useMemo(() => {
    if (!collaborator) return null;
    return ercAnalyticsMock.solvencia.individuals[collaborator.id] ?? null;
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
                data-testid="solvencia-filter-start"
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
                data-testid="solvencia-filter-end"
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
              <CreditCard className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
              <p className="font-medium text-muted-foreground">El colaborador no cuenta con ERC - Solvencia disponible</p>
              <p className="mt-1 text-xs text-muted-foreground">Selecciona otro colaborador o ajusta el periodo.</p>
            </CardContent>
          </Card>
        )
      ) : overview ? (
        <GeneralDashboard data={overview} />
      ) : (
        <Card>
          <CardContent className="py-14 text-center">
            <CreditCard className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <p className="font-medium text-muted-foreground">No hay datos de ERC - Solvencia para el periodo seleccionado</p>
            <p className="mt-1 text-xs text-muted-foreground">Intenta ampliar el rango de fechas o generar evaluaciones ERC completadas.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
