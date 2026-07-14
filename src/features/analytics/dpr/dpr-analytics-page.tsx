import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Shield, UserCircle } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AnalyticsGlobalFilters,
  AnalyticsHeader,
  AnalyticsSelect,
  CollaboratorPicker,
} from "@/features/analytics/shared/analytics-controls";
import { AnalyticsNav } from "@/features/analytics/shared/analytics-nav";
import {
  dprAnalyticsMock,
  dprBranchMeta,
  type DprBranchKey,
  type DprHighRiskBranch,
} from "@/features/analytics/dpr/mock/dpr.mock";

const generationLabels = {
  B: "Generación B",
  X: "Generación X",
  M: "Generación M",
  Z: "Generación Z",
};

const thresholds: Record<DprBranchKey, Array<[number, string]>> = {
  CRIMEN_ORGANIZADO: [
    [2.0, "Muy Bajo"],
    [4.5, "Bajo"],
    [7.0, "Medio Bajo"],
    [10.0, "Medio Crítico"],
    [12.5, "Medio Alto"],
    [20.0, "Alto"],
  ],
  ROBO_FRAUDE: [
    [2.0, "Muy Bajo"],
    [4.3, "Bajo"],
    [6.0, "Medio Bajo"],
    [8.0, "Medio Crítico"],
    [9.2, "Medio Alto"],
    [15.0, "Alto"],
  ],
  VIDA_LIBERTAD_INTEGRIDAD: [
    [2.0, "Muy Bajo"],
    [4.0, "Bajo"],
    [6.0, "Medio Bajo"],
    [8.0, "Medio Crítico"],
    [9.3, "Medio Alto"],
    [15.0, "Alto"],
  ],
  FUGA_INFO_CIBER: [
    [2.0, "Muy Bajo"],
    [4.0, "Bajo"],
    [6.0, "Medio Bajo"],
    [8.0, "Medio Crítico"],
    [9.2, "Medio Alto"],
    [15.0, "Alto"],
  ],
  DROGAS_ILEGALES: [
    [2.0, "Muy Bajo"],
    [4.0, "Bajo"],
    [8.0, "Medio Bajo"],
    [12.0, "Medio Crítico"],
    [15.0, "Medio Alto"],
    [25.0, "Alto"],
  ],
  BENEFICIOS_ILICITOS_LABORALES: [
    [2.0, "Muy Bajo"],
    [4.5, "Bajo"],
    [7.0, "Medio Bajo"],
    [9.0, "Medio Crítico"],
    [10.3, "Medio Alto"],
    [15.0, "Alto"],
  ],
};

const riskBadgeClass: Record<string, string> = {
  "Muy Bajo": "bg-emerald-50 text-emerald-700",
  Bajo: "bg-emerald-100 text-emerald-700",
  "Medio Bajo": "bg-teal-100 text-teal-700",
  "Medio Crítico": "bg-amber-100 text-amber-700",
  "Medio Alto": "bg-orange-200 text-orange-800",
  Alto: "bg-red-200 text-red-800",
  "Alto Crítico": "bg-red-500 text-white",
};

function getPresetDates(preset: string) {
  const end = new Date();

  if (preset === "Todo") {
    return { start: null, end: null };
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

function resolveRiskLevel(branchKey: DprBranchKey, value: number) {
  for (const [max, level] of thresholds[branchKey]) {
    if (value <= max) {
      return level;
    }
  }

  return "Alto Crítico";
}

function SectionFilters({
  dprType,
  onChangeDprType,
  gender,
  onChangeGender,
  collaborator,
  onChangeCollaborator,
}: {
  dprType: string;
  onChangeDprType: (value: string) => void;
  gender: string;
  onChangeGender: (value: string) => void;
  collaborator: (typeof dprAnalyticsMock.collaborators)[number] | null;
  onChangeCollaborator: (
    value: (typeof dprAnalyticsMock.collaborators)[number] | null,
  ) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <AnalyticsSelect
        label="Tipo prueba DPR"
        value={dprType}
        options={dprAnalyticsMock.dprTypes}
        onChange={onChangeDprType}
      />
      <AnalyticsSelect
        label="Género"
        value={gender}
        options={["Ambos", "Hombre", "Mujer"]}
        onChange={onChangeGender}
        className="min-w-[140px]"
      />
      <div className="flex min-w-[240px] flex-col gap-1">
        <span className="text-xs font-medium text-muted-foreground">
          Colaborador
        </span>
        <CollaboratorPicker
          value={collaborator}
          collaborators={dprAnalyticsMock.collaborators}
          onChange={onChangeCollaborator}
        />
      </div>
    </div>
  );
}

function filterBranches(
  branches: DprHighRiskBranch[],
  dprType: string,
  gender: string,
  collaboratorId: number | null,
) {
  return branches
    .map((branch) => ({
      ...branch,
      collaborators: branch.collaborators.filter((entry) => {
        if (dprType !== "Todos" && entry.dprType !== dprType) return false;
        if (gender !== "Ambos" && entry.gender !== gender) return false;
        if (collaboratorId && entry.id !== collaboratorId) return false;
        return true;
      }),
    }))
    .filter((branch) => branch.collaborators.length > 0);
}

export function DprAnalyticsPage() {
  const [preset, setPreset] = useState("Todo");
  const initialDates = getPresetDates("Todo");
  const [startDate, setStartDate] = useState<string | null>(initialDates.start);
  const [endDate, setEndDate] = useState<string | null>(initialDates.end);
  const [area, setArea] = useState("Todas");
  const [subarea, setSubarea] = useState("Todas");
  const [matrixDprType, setMatrixDprType] = useState("Todos");
  const [matrixGender, setMatrixGender] = useState("Ambos");
  const [matrixCollaborator, setMatrixCollaborator] = useState<
    (typeof dprAnalyticsMock.collaborators)[number] | null
  >(null);
  const [riskDprType, setRiskDprType] = useState("Todos");
  const [riskGender, setRiskGender] = useState("Ambos");
  const [riskCollaborator, setRiskCollaborator] = useState<
    (typeof dprAnalyticsMock.collaborators)[number] | null
  >(null);

  const handlePresetChange = (value: string) => {
    const dates = getPresetDates(value);
    setPreset(value);
    setStartDate(dates.start);
    setEndDate(dates.end);
  };

  const matrixRows = useMemo(() => {
    return dprAnalyticsMock.matrix.generations.filter((entry) => {
      if (matrixDprType !== "Todos" && entry.dprType !== matrixDprType)
        return false;
      if (matrixGender !== "Ambos" && entry.gender !== matrixGender)
        return false;
      if (matrixCollaborator && entry.collaboratorId !== matrixCollaborator.id)
        return false;
      return true;
    });
  }, [matrixCollaborator, matrixDprType, matrixGender]);

  const matrixSummary = useMemo(() => {
    const total = matrixRows.reduce((acc, row) => acc + row.count, 0);
    const weightedAge = matrixRows.reduce((acc, row) => {
      const baseAge =
        row.generation === "B"
          ? 52
          : row.generation === "X"
            ? 43
            : row.generation === "M"
              ? 31
              : 24;
      return acc + baseAge * row.count;
    }, 0);
    const branchValues = matrixRows.flatMap((row) =>
      row.branches.map((branch) => branch.avg),
    );

    return {
      totalDprCompleted: total,
      averageAge: total ? Math.round(weightedAge / total) : 0,
      maxAge: matrixRows.some((row) => row.generation === "B")
        ? 58
        : matrixRows.some((row) => row.generation === "X")
          ? 49
          : 33,
      minAge: matrixRows.some((row) => row.generation === "Z")
        ? 21
        : matrixRows.some((row) => row.generation === "M")
          ? 27
          : 39,
      averageDprScore: branchValues.length
        ? Number(
            (
              branchValues.reduce((acc, value) => acc + value, 0) /
              branchValues.length
            ).toFixed(1),
          )
        : 0,
    };
  }, [matrixRows]);

  const highRiskBranches = useMemo(() => {
    return filterBranches(
      dprAnalyticsMock.highRisk.branches,
      riskDprType,
      riskGender,
      riskCollaborator?.id ?? null,
    );
  }, [riskCollaborator, riskDprType, riskGender]);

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
        startDate={startDate ?? ""}
        onChangeStartDate={setStartDate}
        endDate={endDate ?? ""}
        onChangeEndDate={setEndDate}
        area={area}
        onChangeArea={(value) => {
          setArea(value);
          setSubarea("Todas");
        }}
        subarea={subarea}
        onChangeSubarea={setSubarea}
        areas={dprAnalyticsMock.areas}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-5 w-5 text-primary" />
            Distribución de DPR
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Clasificación del resultado final del proceso DPR.
          </p>
        </CardHeader>
        <CardContent className="grid gap-5 lg:grid-cols-[1fr_240px]">
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dprAnalyticsMock.distribution.categories}
                margin={{ top: 4, right: 20, left: 0, bottom: 4 }}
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
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value: number, _name, payload: any) => [
                    `${value} (${payload?.payload?.percentage ?? 0}%)`,
                    "Colaboradores",
                  ]}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {dprAnalyticsMock.distribution.categories.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg border border-border p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Promedio DPR
              </p>
              <p className="mt-1 text-3xl font-bold">
                {dprAnalyticsMock.distribution.averageScore}
              </p>
            </div>
            {dprAnalyticsMock.distribution.categories.map((entry) => (
              <div
                key={entry.key}
                className="rounded-lg border border-border px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium">{entry.label}</span>
                  <span className="font-semibold">{entry.percentage}%</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {entry.count} colaboradores
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-dpr-generation-matrix">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-primary" />
            Matriz Generacional DPR
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Promedio de exposición por rama de riesgo según generación del
            colaborador evaluado.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <SectionFilters
            dprType={matrixDprType}
            onChangeDprType={setMatrixDprType}
            gender={matrixGender}
            onChangeGender={setMatrixGender}
            collaborator={matrixCollaborator}
            onChangeCollaborator={setMatrixCollaborator}
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border p-4 text-center">
              <p className="text-xs text-muted-foreground">Edad promedio</p>
              <p className="text-3xl font-bold">
                {matrixSummary.averageAge || "—"}
              </p>
              <p className="text-xs text-muted-foreground">años</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-xs text-muted-foreground">Edad máxima</p>
              <p className="text-3xl font-bold">
                {matrixSummary.maxAge || "—"}
              </p>
              <p className="text-xs text-muted-foreground">años</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-xs text-muted-foreground">Edad mínima</p>
              <p className="text-3xl font-bold">
                {matrixSummary.minAge || "—"}
              </p>
              <p className="text-xs text-muted-foreground">años</p>
            </div>
            <div className="rounded-lg border p-4 text-center">
              <p className="text-xs text-muted-foreground">
                Total DPR completados
              </p>
              <p className="text-3xl font-bold">
                {matrixSummary.totalDprCompleted}
              </p>
              <p className="text-xs text-muted-foreground">evaluaciones</p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[880px] border-collapse text-sm">
              <thead>
                <tr className="bg-muted/40">
                  <th className="border-b border-r px-3 py-3 text-left font-semibold">
                    Generación
                  </th>
                  {dprBranchMeta.map((branch) => (
                    <th
                      key={branch.key}
                      className="border-b border-r px-2 py-3 text-center font-semibold last:border-r-0"
                    >
                      <span className="text-[11px] leading-tight">
                        {branch.label}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixRows.map((row, index) => (
                  <tr
                    key={row.generation}
                    className={index % 2 === 0 ? "" : "bg-muted/20"}
                  >
                    <td className="border-b border-r px-3 py-3 align-top">
                      <p className="font-semibold">{row.generation}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {generationLabels[row.generation]}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {row.count} eval.
                      </p>
                    </td>
                    {dprBranchMeta.map((branch) => {
                      const value =
                        row.branches.find((entry) => entry.key === branch.key)
                          ?.avg ?? 0;
                      const riskLevel = resolveRiskLevel(branch.key, value);

                      return (
                        <td
                          key={branch.key}
                          className="border-b border-r px-2 py-3 text-center last:border-r-0"
                        >
                          <div
                            className={`space-y-1 rounded-lg px-2 py-2 ${riskBadgeClass[riskLevel]}`}
                          >
                            <p className="text-base font-bold">
                              {value.toFixed(1)}
                            </p>
                            <p className="text-[10px] font-semibold uppercase tracking-wide">
                              {riskLevel}
                            </p>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Información de personal riesgoso</CardTitle>
          <p className="text-sm text-muted-foreground">
            Casos visibles por rama con los filtros principales del módulo.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <SectionFilters
            dprType={riskDprType}
            onChangeDprType={setRiskDprType}
            gender={riskGender}
            onChangeGender={setRiskGender}
            collaborator={riskCollaborator}
            onChangeCollaborator={setRiskCollaborator}
          />
          <div className="grid gap-4 xl:grid-cols-3">
            {highRiskBranches.map((branch) => (
              <div key={branch.key} className="rounded-lg border border-border">
                <div className="border-b border-border px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{branch.label}</p>
                    <Badge tone="danger">{branch.totalCases} casos</Badge>
                  </div>
                </div>
                <div className="space-y-3 px-4 py-4">
                  {branch.collaborators.map((collaborator) => (
                    <div
                      key={`${branch.key}-${collaborator.id}`}
                      className="rounded-lg bg-muted/20 px-3 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">
                            {collaborator.fullName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {collaborator.dprType}
                          </p>
                        </div>
                        <Badge tone="danger">
                          {collaborator.value.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
