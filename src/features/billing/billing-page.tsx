import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, Clock, PlusCircle, Receipt, Settings2, Trash2 } from "lucide-react";
import { billingPeriodsMock } from "@/mock/console-data";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModalFrame } from "@/features/users/components/modal-frame";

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

const PROCESS_CATALOG = [
  { key: "N1B", label: "N1 — Autenticación de Identidad", category: "Identidad" },
  { key: "N2B", label: "N2 — Verificación Documental", category: "Identidad" },
  { key: "N3B", label: "N3 — Verificación Laboral", category: "Identidad" },
  { key: "N4B", label: "N4 — Verificación Patrimonial", category: "Identidad" },
  { key: "N5B", label: "N5 — Verificación de Seguridad", category: "Identidad" },
  { key: "ERC_SOCIOECONOMICO", label: "ERC-SOCIOECONÓMICO", category: "ERC" },
  { key: "ERC_PSICOMETRICO", label: "ERC-PSICOMÉTRICO", category: "ERC" },
  { key: "ERC_SOLVENCIA", label: "ERC-SOLVENCIA", category: "ERC" },
  { key: "ERC_AUTOTRANSPORTE", label: "ERC-AUTOTRANSPORTE", category: "ERC" },
  { key: "ERC_RIESGO", label: "ERC-RIESGO", category: "ERC" },
  { key: "DPR", label: "PRUEBA DPR", category: "DPR" },
  { key: "CREDENCIAL_DIGITAL", label: "TARJETA DIGITAL (EMITIDA)", category: "Credencialización" },
  { key: "CREDENCIAL_FISICA", label: "TARJETA FÍSICA (SOLICITADA)", category: "Credencialización" },
];

const CATEGORIES = ["Identidad", "ERC", "DPR", "Credencialización"];

function fmtMXN(value: string | number) {
  const numberValue = typeof value === "string" ? parseFloat(value) : value;
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(numberValue || 0);
}

function fmtDate(iso: string) {
  if (!iso) return "—";
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function buildPeriodOptions() {
  const options = [];
  const now = new Date(2026, 2, 19);
  for (let index = 0; index < 12; index += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    const start = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const end = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
    const label = date.toLocaleDateString("es-MX", { month: "long", year: "numeric" });
    options.push({ label: label.charAt(0).toUpperCase() + label.slice(1), start, end });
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

function StatusBadge({ status }: { status: string }) {
  if (status === "PAGADO") {
    return (
      <Badge className="gap-1 border-green-200 bg-green-100 text-green-700" tone="neutral">
        <CheckCircle2 className="h-3 w-3" /> PAGADO
      </Badge>
    );
  }

  if (status === "VENCIDO") {
    return (
      <Badge className="gap-1 border-red-200 bg-red-100 text-red-700" tone="neutral">
        <AlertTriangle className="h-3 w-3" /> VENCIDO
      </Badge>
    );
  }

  return (
    <Badge className="gap-1 border-amber-200 bg-amber-100 text-amber-700" tone="neutral">
      <Clock className="h-3 w-3" /> PENDIENTE
    </Badge>
  );
}

function ConsumptionTable({ lines }: { lines: BillingLine[] }) {
  const lineMap = useMemo(() => {
    const map = new Map<string, BillingLine>();
    lines.forEach((line) => map.set(line.processKey, line));
    return map;
  }, [lines]);

  const totalEmitted = lines.reduce((sum, line) => sum + line.emitted, 0);
  const totalCompleted = lines.reduce((sum, line) => sum + line.completed, 0);
  const totalAmount = lines.reduce((sum, line) => sum + parseFloat(line.amount || "0"), 0);

  return (
    <div className="overflow-hidden rounded-lg border border-border" data-testid="consumption-table">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/50">
            <th className="w-[45%] px-4 py-3 text-left font-semibold text-foreground">PROCESOS</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground">EMITIDOS</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground">COMPLETADOS</th>
            <th className="px-4 py-3 text-right font-semibold text-foreground">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.flatMap((category) => {
            const items = PROCESS_CATALOG.filter((item) => item.category === category);
            return [
              <tr key={`hdr-${category}`} className="bg-primary/5">
                <td className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-primary" colSpan={4}>
                  {category}
                </td>
              </tr>,
              ...items.map((item) => {
                const line = lineMap.get(item.key);
                const amount = line ? parseFloat(line.amount) : 0;
                const unit = line ? parseFloat(line.unitPriceApplied) : 0;
                return (
                  <tr key={item.key} className="border-t border-border/20 hover:bg-muted/30">
                    <td className="pl-6 pr-4 py-3 text-sm">{item.label}</td>
                    <td className="px-4 py-3 text-right text-sm tabular-nums">{line?.emitted ?? 0}</td>
                    <td className="px-4 py-3 text-right text-sm tabular-nums">{line?.completed ?? 0}</td>
                    <td className="px-4 py-3 text-right text-sm tabular-nums">
                      {unit === 0 && (line?.completed ?? 0) > 0 ? <span className="text-amber-600">$0 ⚠</span> : fmtMXN(amount)}
                    </td>
                  </tr>
                );
              }),
            ];
          })}
          <tr className="border-t-2 border-border bg-muted/50 font-semibold">
            <td className="px-4 py-3 text-sm font-bold">TOTAL</td>
            <td className="px-4 py-3 text-right text-sm font-bold tabular-nums">{totalEmitted}</td>
            <td className="px-4 py-3 text-right text-sm font-bold tabular-nums">{totalCompleted}</td>
            <td className="px-4 py-3 text-right text-sm font-bold tabular-nums text-primary">{fmtMXN(totalAmount)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PriceConfigModal({
  open,
  onClose,
  priceData,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  priceData: PriceListData;
  onSave: (prices: Record<string, number>) => void;
}) {
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(PROCESS_CATALOG.map((item) => [item.key, String(priceData.prices[item.key] ?? 0)])),
  );

  return (
    <ModalFrame maxWidthClassName="max-w-lg" onClose={onClose} open={open} title="Configurar precios">
      <div className="space-y-4">
        <p className="mb-3 text-xs text-muted-foreground">
          Los precios se aplican por proceso <strong>completado</strong>. La versión anterior queda archivada y no afecta facturas previas.
        </p>
        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {CATEGORIES.map((category) => (
            <div key={category}>
              <p className="mb-1 mt-2 text-xs font-semibold uppercase tracking-wider text-primary">{category}</p>
              {PROCESS_CATALOG.filter((item) => item.category === category).map((item) => (
                <div key={item.key} className="mb-1 flex items-center gap-3">
                  <Label className="w-56 shrink-0 text-xs">{item.label}</Label>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">$</span>
                    <Input
                      className="h-7 w-28 text-right text-xs"
                      data-testid={`price-input-${item.key}`}
                      min="0"
                      onChange={(event) => setPrices((current) => ({ ...current, [item.key]: event.target.value }))}
                      step="50"
                      type="number"
                      value={prices[item.key] ?? "0"}
                    />
                    <span className="text-xs text-muted-foreground">MXN</span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button onClick={onClose} size="sm" type="button" variant="secondary">
            Cancelar
          </Button>
          <Button
            data-testid="button-save-prices"
            onClick={() => onSave(Object.fromEntries(Object.entries(prices).map(([key, value]) => [key, parseFloat(value) || 0])))}
            size="sm"
            type="button"
          >
            Guardar precios
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

function PeriodDetailModal({
  period,
  onClose,
}: {
  period: BillingPeriod | null;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      description={period ? `Período ${fmtDate(period.periodStart)} – ${fmtDate(period.periodEnd)}` : undefined}
      maxWidthClassName="max-w-3xl"
      onClose={onClose}
      open={!!period}
      title={`Detalle de período ${period ? `${fmtDate(period.periodStart)} – ${fmtDate(period.periodEnd)}` : ""}`}
    >
      {period ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <StatusBadge status={period.computedStatus} />
            <span className="text-sm text-muted-foreground">
              Vence: <strong>{fmtDate(period.dueDate)}</strong>
            </span>
            <span className="text-sm text-muted-foreground">
              Total: <strong className="text-foreground">{fmtMXN(period.totalAmount)}</strong>
            </span>
          </div>
          {period.computedStatus === "VENCIDO" ? (
            <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Esta factura está vencida. El acceso puede ser suspendido hasta regularizar el pago.
            </div>
          ) : null}
          <ConsumptionTable lines={period.lines} />
          <div className="flex justify-end">
            <Button onClick={onClose} size="sm" type="button" variant="secondary">
              Cerrar
            </Button>
          </div>
        </div>
      ) : null}
    </ModalFrame>
  );
}

function InlineDetail({ period }: { period: BillingPeriod }) {
  if (!period.lines.length) return <p className="text-xs text-muted-foreground">Sin desglose.</p>;
  return <ConsumptionTable lines={period.lines} />;
}

export function BillingPage() {
  const periodOptions = useMemo(() => buildPeriodOptions(), []);
  const [periods, setPeriods] = useState<BillingPeriod[]>(buildPeriods());
  const [priceData, setPriceData] = useState<PriceListData>(buildPriceData());

  const [selectedOption, setSelectedOption] = useState(0);
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [detailPeriodId, setDetailPeriodId] = useState<number | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState("periodo");
  const [selectedPeriodId, setSelectedPeriodId] = useState<number | null>(null);

  const effectiveStart = useCustom ? customStart : periodOptions[selectedOption]?.start;
  const effectiveEnd = useCustom ? customEnd : periodOptions[selectedOption]?.end;

  const matchedPeriod = useMemo(
    () => periods.find((period) => period.periodStart === effectiveStart && period.periodEnd === effectiveEnd),
    [effectiveEnd, effectiveStart, periods],
  );

  const activePeriod = selectedPeriodId ? periods.find((period) => period.id === selectedPeriodId) ?? matchedPeriod : matchedPeriod;
  const detailPeriod = periods.find((period) => period.id === detailPeriodId) ?? null;
  const displayCompanyName = activePeriod?.companyName ?? "Empresa Demo";

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Receipt className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight" data-testid="text-billing-title">
                Facturación
              </h1>
              <p className="text-sm text-muted-foreground">Consumo de procesos y gestión de cobro</p>
            </div>
          </div>
          <Button className="gap-2" data-testid="button-configure-prices" onClick={() => setShowPriceModal(true)} size="sm" type="button" variant="secondary">
            <Settings2 className="h-4 w-4" /> Configurar precios
          </Button>
        </div>

        <div className="inline-flex h-10 items-center rounded-md bg-muted p-1 text-muted-foreground">
          <button
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all ${activeTab === "periodo" ? "bg-background text-foreground shadow-sm" : "hover:bg-background/80 hover:text-foreground"}`}
            data-testid="tab-periodo"
            onClick={() => setActiveTab("periodo")}
            type="button"
          >
            Período actual
          </button>
          <button
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all ${activeTab === "historial" ? "bg-background text-foreground shadow-sm" : "hover:bg-background/80 hover:text-foreground"}`}
            data-testid="tab-historial"
            onClick={() => setActiveTab("historial")}
            type="button"
          >
            Historial
          </button>
        </div>

        {activeTab === "periodo" ? (
          <div className="mt-4 space-y-4">
            <Card>
              <CardContent className="pt-4">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Empresa</Label>
                    <p className="text-sm font-medium" data-testid="text-company-name">
                      {displayCompanyName}
                    </p>
                  </div>

                  <div className="h-8 w-px bg-border" />

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Período</Label>
                    {!useCustom ? (
                      <select
                        className="h-8 w-52 rounded-md border border-input bg-background px-3 text-sm"
                        data-testid="select-period"
                        onChange={(event) => {
                          setSelectedOption(Number(event.target.value));
                          setSelectedPeriodId(null);
                        }}
                        value={String(selectedOption)}
                      >
                        {periodOptions.map((option, index) => (
                          <option key={index} value={String(index)}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Input className="h-8 w-36 text-sm" data-testid="input-period-start" onChange={(event) => setCustomStart(event.target.value)} type="date" value={customStart} />
                        <span className="text-xs text-muted-foreground">–</span>
                        <Input className="h-8 w-36 text-sm" data-testid="input-period-end" onChange={(event) => setCustomEnd(event.target.value)} type="date" value={customEnd} />
                      </div>
                    )}
                  </div>

                    <Button
                      onClick={() => {
                        setUseCustom((current) => !current);
                        setSelectedPeriodId(null);
                      }}
                      size="sm"
                      type="button"
                      variant="ghost"
                    >
                      {useCustom ? "Usar mes predefinido" : "Rango personalizado"}
                    </Button>

                  {!activePeriod ? (
                    <Button
                      className="ml-auto gap-2"
                      data-testid="button-generate-period"
                      disabled={!effectiveStart || !effectiveEnd}
                      onClick={() => {
                        const newLines: BillingLine[] = [
                          {
                            id: Date.now() + 1,
                            billingPeriodId: Date.now(),
                            processKey: "N1B",
                            label: "N1 — Autenticación de Identidad",
                            emitted: 81,
                            completed: 76,
                            unitPriceApplied: String(priceData.prices.N1B ?? 0),
                            amount: String((priceData.prices.N1B ?? 0) * 76),
                          },
                          {
                            id: Date.now() + 2,
                            billingPeriodId: Date.now(),
                            processKey: "ERC_RIESGO",
                            label: "ERC-RIESGO",
                            emitted: 57,
                            completed: 49,
                            unitPriceApplied: String(priceData.prices.ERC_RIESGO ?? 0),
                            amount: String((priceData.prices.ERC_RIESGO ?? 0) * 49),
                          },
                          {
                            id: Date.now() + 3,
                            billingPeriodId: Date.now(),
                            processKey: "DPR",
                            label: "PRUEBA DPR",
                            emitted: 38,
                            completed: 34,
                            unitPriceApplied: String(priceData.prices.DPR ?? 0),
                            amount: String((priceData.prices.DPR ?? 0) * 34),
                          },
                        ];

                        const totalAmount = newLines.reduce((sum, line) => sum + parseFloat(line.amount), 0);
                        const newPeriod: BillingPeriod = {
                          id: Date.now(),
                          clientId: 1,
                          companyName: "Empresa Demo",
                          periodStart: effectiveStart,
                          periodEnd: effectiveEnd,
                          dueDate: "2026-04-30",
                          status: "PENDIENTE",
                          computedStatus: "PENDIENTE",
                          emittedCount: newLines.reduce((sum, line) => sum + line.emitted, 0),
                          completedCount: newLines.reduce((sum, line) => sum + line.completed, 0),
                          totalAmount: String(totalAmount),
                          createdAt: new Date().toISOString(),
                          lines: newLines,
                        };
                        setPeriods((current) => [newPeriod, ...current]);
                        setSelectedPeriodId(newPeriod.id);
                      }}
                      size="sm"
                      type="button"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Generar factura
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>

            {activePeriod ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Card>
                    <CardContent className="pt-4">
                      <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">Total a cobrar</p>
                      <p className="text-3xl font-bold text-primary" data-testid="text-total-amount">
                        {fmtMXN(activePeriod.totalAmount)}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">Estatus</p>
                      <div className="mt-1" data-testid="status-badge">
                        <StatusBadge status={activePeriod.computedStatus} />
                      </div>
                      {activePeriod.status !== "PAGADO" ? (
                        <Button
                          className="mt-2 h-7 text-xs"
                          data-testid="button-mark-paid"
                          onClick={() =>
                            setPeriods((current) =>
                              current.map((period) => (period.id === activePeriod.id ? { ...period, status: "PAGADO", computedStatus: "PAGADO" } : period)),
                            )
                          }
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          Marcar como pagado
                        </Button>
                      ) : null}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">Fecha límite de pago</p>
                      <p className="text-sm font-semibold" data-testid="text-due-date">
                        {fmtDate(activePeriod.dueDate)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">15 días hábiles</p>
                      {activePeriod.computedStatus === "VENCIDO" ? <p className="mt-1 text-xs font-medium text-red-600">⚠ FECHA LÍMITE VENCIDA — desactivación pendiente</p> : null}
                    </CardContent>
                  </Card>
                </div>

                <div className="flex gap-6 text-sm text-muted-foreground">
                  <span>
                    Procesos emitidos: <strong className="text-foreground">{activePeriod.emittedCount}</strong>
                  </span>
                  <span>
                    Procesos completados: <strong className="text-foreground">{activePeriod.completedCount}</strong>
                  </span>
                </div>

                <ConsumptionTable lines={activePeriod.lines} />

                <div className="flex justify-end">
                  <Button
                    className="gap-1 text-xs text-destructive hover:text-destructive"
                    data-testid="button-delete-period"
                    onClick={() => {
                      if (!window.confirm("¿Eliminar este período?")) return;
                      setPeriods((current) => current.filter((period) => period.id !== activePeriod.id));
                      setSelectedPeriodId(null);
                    }}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Eliminar período
                  </Button>
                </div>
              </>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                  <Receipt className="h-10 w-10 text-muted-foreground/40" />
                  <p className="text-sm text-muted-foreground">No existe factura para el período seleccionado.</p>
                  <p className="text-xs text-muted-foreground">Haz clic en "Generar factura" para calcular el consumo.</p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : null}

        {activeTab === "historial" ? (
          <Card className="mt-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Períodos facturados</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {!periods.length ? (
                <div className="py-12 text-center text-sm text-muted-foreground">Sin períodos registrados.</div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="w-8 px-4 py-3 text-left" />
                      <th className="px-4 py-3 text-left">Período</th>
                      <th className="px-4 py-3 text-left">Empresa</th>
                      <th className="px-4 py-3 text-right">Completados</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3 text-left">Estatus</th>
                      <th className="px-4 py-3 text-left">Vence</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periods.flatMap((period) => {
                      const expanded = expandedRows.has(period.id);
                      const rows = [
                        <tr
                          key={period.id}
                          className="cursor-pointer border-t border-border/40 hover:bg-muted/30"
                          data-testid={`row-billing-period-${period.id}`}
                          onClick={() =>
                            setExpandedRows((current) => {
                              const next = new Set(current);
                              expanded ? next.delete(period.id) : next.add(period.id);
                              return next;
                            })
                          }
                        >
                          <td className="px-4 py-3">{expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}</td>
                          <td className="px-4 py-3 text-sm font-medium">
                            {fmtDate(period.periodStart)} – {fmtDate(period.periodEnd)}
                          </td>
                          <td className="px-4 py-3 text-sm">{period.companyName}</td>
                          <td className="px-4 py-3 text-right text-sm tabular-nums">{period.completedCount}</td>
                          <td className="px-4 py-3 text-right text-sm font-semibold tabular-nums">{fmtMXN(period.totalAmount)}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={period.computedStatus} />
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{fmtDate(period.dueDate)}</td>
                          <td className="px-4 py-3 text-right">
                            <Button className="h-7 text-xs" data-testid={`button-view-detail-${period.id}`} onClick={(event) => { event.stopPropagation(); setDetailPeriodId(period.id); }} size="sm" type="button" variant="secondary">
                              Ver detalle
                            </Button>
                          </td>
                        </tr>,
                      ];

                      if (expanded) {
                        rows.push(
                          <tr key={`exp-${period.id}`}>
                            <td className="bg-muted/20 px-8 py-4" colSpan={8}>
                              <InlineDetail period={period} />
                            </td>
                          </tr>,
                        );
                      }

                      return rows;
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        ) : null}
      </div>

      <PriceConfigModal
        onClose={() => setShowPriceModal(false)}
        onSave={(prices) => {
          setPriceData({ ...priceData, prices, validFrom: new Date().toISOString().slice(0, 10) });
          setShowPriceModal(false);
        }}
        open={showPriceModal}
        priceData={priceData}
      />
      <PeriodDetailModal onClose={() => setDetailPeriodId(null)} period={detailPeriod} />
    </PageShell>
  );
}
