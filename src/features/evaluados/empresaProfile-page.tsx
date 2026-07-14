import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  Eye,
  FileText,
  FolderDown,
  IdCard,
  Mail,
  MapPin,
  MoreVertical,
  Phone,
  Plus,
  Receipt,
  ShieldAlert,
  TrendingUp,
  User,
  AlertCircle,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { navigate } from "@/hooks/use-pathname";
import { getEvaluadoProfileById } from "@/api/ApiGetById";
import {
  GetInfoByID,
  ProcessRecord,
  DprRecord,
} from "@/interfaces/GetEvaludadoProfileBy.interface";
import {
  DetailSection,
  ErcEvaluation,
} from "@/interfaces/RequestEvalueted.interface";
import { useAppState } from "@/app/app-state";
import { useIsMaster } from "@/hooks/use-isMaster";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Area,
} from "recharts";
import { AnalyticsGlobalFilters } from "../analytics/shared/analytics-controls";
import { apiGetAnalythicsBusiness } from "@/api/ApiGetAnalythicsBusiness";
import { GeneralAnalytics } from "@/interfaces/GeneralAnalytics.interface";
import { BuildHistoryItem } from "@/api/ApiGetBuildHistory";

const detailTabs = [
  { value: "general", label: "Resumen Empresarial" },
  { value: "facturacion", label: "Facturación" },
];

const moduleDefs = [
  {
    code: "N1B",
    title: "N1B – Identidad y Social",
    subtitle: "Verificación de identidad y redes sociales",
  },
  {
    code: "N2B",
    title: "N2B – Financiero y Puntaje",
    subtitle: "RFC, NSS, domicilio y documentación",
  },
  {
    code: "N3B",
    title: "N3B – Estado Civil",
    subtitle: "Núcleo familiar, documentación y referencias",
  },
  {
    code: "N4B",
    title: "N4B – Profesional",
    subtitle: "Cédula profesional e historial académico",
  },
  {
    code: "N5B",
    title: "N5B – Empleo",
    subtitle: "Nómina, historial laboral y puestos",
  },
] as const;

const ercDefs = [
  {
    key: "socioeconomico",
    label: "ERC – Socioeconómico",
    subtitle: "Nivel socioeconómico y consistencia",
  },
  {
    key: "psicometrico",
    label: "ERC – Psicométrico",
    subtitle: "Soft skills y perfil predominante",
  },
  {
    key: "solvencia",
    label: "ERC – Solvencia",
    subtitle: "Capacidad de pago y perfil crediticio",
  },
  {
    key: "AutoTransporte",
    label: "ERC – Autotransporte",
    subtitle: "Competencia vial y licencia",
  },
  {
    key: "riesgo",
    label: "ERC – Riesgo",
    subtitle: "Evaluación de riesgo general",
  },
] as const;

const ercTypes = [
  "ERC-Socioeconomico",
  "ERC-Psicometrico",
  "ERC-Solvencia",
  "ERC-Autotransporte",
  "ERC-Riesgo",
];

const ERC_KEY_MAP: Record<string, string> = {
  socioeconomico: "socioeconomico",
  psicometrico: "psicometrico",
  solvencia: "solvencia",
  AutoTransporte: "autotransporte",
  riesgo: "riesgo",
};

function statusTone(status: string) {
  if (
    status.includes("Complet") ||
    status.includes("Vigente") ||
    status.includes("Disponible") ||
    status.includes("Verificado")
  )
    return "success";
  if (
    status.includes("Observ") ||
    status.includes("Flag") ||
    status.includes("No verificado")
  )
    return "danger";
  if (
    status.includes("Pend") ||
    status.includes("Draft") ||
    status.includes("No enviado") ||
    status.includes("proceso")
  )
    return "warning";
  return "neutral";
}

// ─── Skeleton: profile header ─────────────────────────────────────────────────
function SkeletonProfileHeader() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-slate-200 animate-pulse" />
      <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex min-w-0 items-center gap-5">
          {/* Avatar */}
          <div className="h-24 w-24 rounded-full bg-slate-200 animate-pulse shrink-0" />
          <div className="space-y-3">
            {/* Name */}
            <div className="h-8 w-64 rounded-lg bg-slate-200 animate-pulse" />
            {/* Badges row */}
            <div className="flex gap-2">
              <div className="h-6 w-40 rounded-full bg-slate-200 animate-pulse" />
              {/* <div className="h-6 w-32 rounded-full bg-slate-200 animate-pulse" /> */}
            </div>
          </div>
        </div>
        {/* Status badge */}
        <div className="h-9 w-28 rounded-full bg-slate-200 animate-pulse shrink-0" />
      </div>
    </div>
  );
}

// ─── Skeleton: tab bar ────────────────────────────────────────────────────────
function SkeletonTabBar() {
  return (
    <div className="flex w-full border-b border-border gap-6 px-1">
      {[100, 80, 110, 90].map((w, i) => (
        <div
          key={i}
          className="my-3 h-5 rounded-md bg-slate-200 animate-pulse"
          style={{ width: w }}
        />
      ))}
    </div>
  );
}

// ─── Skeleton: analytics global filters bar ───────────────────────────────────
function SkeletonFilters() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="px-4 py-3 space-y-2.5">
        {/* Label "Rango rápido" */}
        <div className="flex items-center gap-2">
          <div className="h-3.5 w-3.5 rounded bg-slate-200 animate-pulse" />
          <div className="h-3 w-24 rounded bg-slate-200 animate-pulse" />
        </div>
        {/* Controls row */}
        <div className="flex flex-wrap items-end gap-4">
          {/* Preset buttons */}
          <div className="flex gap-1.5">
            {[52, 60, 52, 80].map((w, i) => (
              <div
                key={i}
                className="h-[30px] rounded-md bg-slate-200 animate-pulse"
                style={{ width: w }}
              />
            ))}
          </div>
          {/* Fecha Inicio */}
          <div className="flex flex-col gap-1.5">
            <div
              className="h-2.5 rounded bg-slate-200 animate-pulse"
              style={{ width: 72 }}
            />
            <div className="h-[30px] w-32 rounded-md bg-slate-200 animate-pulse" />
          </div>
          {/* Fecha Fin */}
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-14 rounded bg-slate-200 animate-pulse" />
            <div className="h-[30px] w-32 rounded-md bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton: chart ──────────────────────────────────────────────────────────
function SkeletonChart() {
  return (
    <div className="space-y-8">
      {/* Título */}
      <div className="space-y-3">
        <div className="h-10 w-72 rounded-lg bg-slate-200 animate-pulse" />
        <div className="h-5 w-48 rounded-lg bg-slate-200 animate-pulse" />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
          >
            <div className="flex flex-col items-center">
              {/* Icono */}
              <div className="mb-6 h-12 w-12 rounded-2xl bg-slate-200 animate-pulse" />

              {/* Título */}
              <div className="mb-5 h-4 w-32 rounded bg-slate-200 animate-pulse" />

              {/* Número */}
              <div className="h-10 w-20 rounded bg-slate-200 animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Skeleton: general tab ────────────────────────────────────────────────────
function SkeletonGeneralTab() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[0, 1].map((card) => (
        <div
          key={card}
          className="overflow-hidden rounded-xl border border-border bg-card"
        >
          {/* Card header */}
          <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
            <div className="h-4 w-4 rounded bg-slate-200 animate-pulse" />
            <div className="h-4 w-36 rounded bg-slate-200 animate-pulse" />
          </div>
          {/* Rows */}
          <div className="divide-y divide-border/60">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-start gap-3 px-4 py-3">
                <div className="mt-0.5 h-7 w-7 rounded-lg bg-slate-200 animate-pulse shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
                  <div className="h-4 w-40 rounded bg-slate-200 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Skeleton: processes / reports tab ───────────────────────────────────────
function SkeletonProcessesTab() {
  return (
    <div className="flex flex-col gap-6">
      {/* Info bar */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
          <div className="h-4 w-4 rounded bg-slate-200 animate-pulse" />
          <div className="h-4 w-28 rounded bg-slate-200 animate-pulse" />
        </div>
        <div className="flex flex-wrap items-center gap-6 px-4 py-3">
          {[0, 1].map((item) => (
            <div key={item} className="flex items-start gap-3">
              <div className="mt-0.5 h-7 w-7 rounded-lg bg-slate-200 animate-pulse shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3 w-16 rounded bg-slate-200 animate-pulse" />
                <div className="h-4 w-32 rounded bg-slate-200 animate-pulse" />
              </div>
            </div>
          ))}
          <div className="ml-auto h-6 w-24 rounded-full bg-slate-200 animate-pulse" />
        </div>
      </div>

      {/* Module cards */}
      {["Módulos de identidad", "Evaluaciones ERC", "Prueba DPR"].map(
        (section) => (
          <div key={section} className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-1">
              <div className="h-4 w-1 rounded-full bg-slate-200 animate-pulse" />
              <div className="h-4 w-40 rounded bg-slate-200 animate-pulse" />
            </div>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              >
                <div className="flex items-center gap-3 px-5 py-4">
                  <div className="flex-1 space-y-1.5">
                    <div className="h-4 w-48 rounded bg-slate-200 animate-pulse" />
                    <div className="h-3 w-64 rounded bg-slate-200 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="h-6 w-24 rounded-full bg-slate-200 animate-pulse" />
                    <div className="h-7 w-7 rounded-md bg-slate-200 animate-pulse" />
                    <div className="h-4 w-4 rounded bg-slate-200 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ),
      )}
    </div>
  );
}

// ─── Skeleton: full page skeleton (header + tabs + filters + chart) ───────────
function SkeletonProfilePage() {
  return (
    <PageShell>
      <div className="flex flex-col gap-6 pb-12">
        <SkeletonProfileHeader />
        <SkeletonTabBar />
        <div className="flex flex-col gap-4">
          <SkeletonFilters />
          <SkeletonChart />
        </div>
      </div>
    </PageShell>
  );
}

// ─── Existing helpers (unchanged) ────────────────────────────────────────────
function ProfileRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p
          className={`mt-0.5 text-sm font-medium ${!value ? "italic text-muted-foreground" : "text-foreground"}`}
        >
          {value || "No proporcionado"}
        </p>
      </div>
    </div>
  );
}

const handleInfoClick = (cpv: string, reportType: string) => {
  switch (reportType) {
    case "N1B":
      window.open(`https://reportes.midpr.net/N1Beta_Jumio?i=${cpv}`, "_blank");
      break;
    case "N2B":
      window.open(
        `https://reportes.midpr.net/N2BDomicilio_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "N5B":
      window.open(
        `https://reportes.midpr.net/N5BLaboral_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "socioeconomico":
      window.open(
        `https://reportes.midpr.net/SocioEconomicoB_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "psicometrico":
      window.open(
        `https://reportes.midpr.net/PsicometricoReporteB_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "solvencia":
      window.open(
        `https://reportes.midpr.net/ReporteSolvenciaB_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "AutoTransporte":
      window.open(
        `https://reportes.midpr.net/AutoTransporte_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
    case "riesgo":
      window.open(
        `https://reportes.midpr.net/PsicometricoReporteC_Jumio?i=${cpv}`,
        "_blank",
      );
      break;
  }
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function TabBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex w-full overflow-x-auto border-b border-border">
      {detailTabs.map((tab) => (
        <button
          key={tab.value}
          className={`h-12 shrink-0 whitespace-nowrap border-b-2 px-3 text-base ${
            value === tab.value
              ? "border-primary text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => onChange(tab.value)}
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function DetailSections({ sections }: { sections?: DetailSection[] }) {
  if (!sections?.length) {
    return (
      <div className="rounded-lg border border-dashed border-border p-4 text-sm italic text-muted-foreground">
        No disponible
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <div
          key={section.title}
          className="overflow-hidden rounded-lg border border-border/60"
        >
          <div className="border-b border-border/60 bg-muted/40 px-4 py-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              {section.title}
            </p>
          </div>
          <div className="px-4 py-1">
            {section.rows.map((row) => (
              <div
                key={`${section.title}-${row.label}`}
                className="flex items-start justify-between gap-4 border-b border-border/40 py-2 last:border-0"
              >
                <span className="text-sm text-muted-foreground">
                  {row.label}
                </span>
                <span
                  className={[
                    "text-right text-sm font-medium",
                    row.mono ? "font-mono" : "",
                    row.tone === "success" ? "text-emerald-700" : "",
                    row.tone === "warning" ? "text-amber-700" : "",
                    row.tone === "danger" ? "text-rose-700" : "",
                    !row.tone ? "text-foreground" : "",
                  ].join(" ")}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ModuleStatusBadge({ status }: { status: string }) {
  const icon =
    status === "Completado" ? (
      <CheckCircle2 className="h-3 w-3" />
    ) : (
      <Clock className="h-3 w-3" />
    );
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        statusTone(status) === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : statusTone(status) === "danger"
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      {icon}
      {status}
    </span>
  );
}

function CollapsibleCard({
  title,
  subtitle,
  status,
  testId,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  status: string;
  testId: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="overflow-visible rounded-xl border border-border bg-card shadow-sm"
      data-testid={testId}
    >
      <div
        className="flex cursor-pointer items-center gap-3 rounded-xl px-5 py-4 transition-colors hover:bg-muted/30"
        onClick={() => setOpen((current) => !current)}
      >
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {title}
          </p>
          <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
        </div>
        <div
          className="flex shrink-0 items-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <ModuleStatusBadge status={status} />
          {actions}
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((current) => !current);
            }}
          />
        </div>
      </div>
      {open ? (
        <div className="border-t border-border px-5 py-5">{children}</div>
      ) : null}
    </div>
  );
}

function SimpleExportMenu({
  label,
  cpv,
  reportType,
}: {
  label: string;
  cpv: string;
  reportType: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-primary/10 hover:text-primary"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((current) => !current);
        }}
        type="button"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {open ? (
        <div className="absolute right-0 top-8 z-50 w-44 rounded-lg border border-border bg-background p-1 shadow-lg">
          <button
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              handleInfoClick(cpv, reportType);
              setOpen(false);
            }}
            type="button"
          >
            <FileText className="h-4 w-4 text-rose-500" />
            Descargar PDF
          </button>
        </div>
      ) : null}
    </div>
  );
}

function DprGauge({ score }: { score: number | null }) {
  const safeScore = Math.max(0, Math.min(100, score ?? 0));
  const color =
    safeScore >= 85 ? "#16a34a" : safeScore >= 70 ? "#d97706" : "#dc2626";
  const radius = 82;
  const circumference = Math.PI * radius;
  const progress = (safeScore / 100) * circumference;

  return (
    <div className="mx-auto max-w-xs rounded-xl border border-border bg-card p-4 shadow-sm">
      <svg className="w-full" viewBox="0 0 200 130">
        <path
          d="M 18 105 A 82 82 0 0 1 182 105"
          fill="none"
          stroke="#e2e8f0"
          strokeLinecap="round"
          strokeWidth="14"
        />
        <path
          d="M 18 105 A 82 82 0 0 1 182 105"
          fill="none"
          stroke={color}
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          strokeWidth="14"
        />
        <text
          x="100"
          y="82"
          dominantBaseline="middle"
          fill={color}
          fontSize="30"
          fontWeight="700"
          textAnchor="middle"
        >
          {score != null ? `${score}%` : "—"}
        </text>
        <text
          x="18"
          y="124"
          fill="#94a3b8"
          fontSize="11"
          fontWeight="500"
          textAnchor="middle"
        >
          0%
        </text>
        <text
          x="182"
          y="124"
          fill="#94a3b8"
          fontSize="11"
          fontWeight="500"
          textAnchor="middle"
        >
          100%
        </text>
      </svg>
      <span className="mt-2 inline-flex rounded-full border border-border bg-muted px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
        Nivel de Confiabilidad
      </span>
    </div>
  );
}

function ProcessesTab({
  processes,
  profile,
}: {
  processes: ProcessRecord[];
  profile: GetInfoByID;
}) {
  const [selectedProcessId, setSelectedProcessId] = useState(
    processes[0]?.id ? String(processes[0].id) : "",
  );
  const selectedProcess =
    processes.find((process) => String(process.id) === selectedProcessId) ??
    null;
  const dpr: DprRecord | null = selectedProcess?.dpr ?? null;

  const ercByKey = useMemo(() => {
    const lookup: Record<string, ErcEvaluation | null> = {};
    for (const definition of ercDefs) {
      const targetKey = ERC_KEY_MAP[definition.key];
      lookup[definition.key] =
        (selectedProcess?.ercEvaluations.find((evaluation) => {
          const terms = normalize(evaluation.type)
            .split(/[\s\-]+/)
            .filter(Boolean);
          return terms.includes(targetKey);
        }) as ErcEvaluation | undefined) ?? null;
    }
    return lookup;
  }, [selectedProcess]);

  if (processes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 py-14 text-center">
        <Activity className="mb-3 h-10 w-10 opacity-20" />
        <p className="text-sm font-medium text-muted-foreground">
          Sin procesos registrados
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Inicia un enrolamiento para comenzar la verificación.
        </p>
        <Button
          className="mt-4 gap-2"
          onClick={() => navigate("/enrollments/new")}
          size="sm"
        >
          Iniciar enrolamiento
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {selectedProcess ? (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                Proceso activo
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 px-4 py-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Código CPV
                  </p>
                  <p className="font-mono text-sm font-semibold tracking-wider text-foreground">
                    {selectedProcess.cpvCode}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Emitido</p>
                  <p className="text-sm font-medium text-foreground">
                    {selectedProcess.createdAt}
                  </p>
                </div>
              </div>
              <div className="ml-auto">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                    statusTone(selectedProcess.status) === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : statusTone(selectedProcess.status) === "danger"
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : statusTone(selectedProcess.status) === "warning"
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      statusTone(selectedProcess.status) === "success"
                        ? "bg-emerald-400"
                        : statusTone(selectedProcess.status) === "danger"
                          ? "bg-rose-400"
                          : statusTone(selectedProcess.status) === "warning"
                            ? "bg-amber-400"
                            : "bg-slate-400"
                    }`}
                  />
                  {selectedProcess.status}
                </span>
              </div>
            </div>
          </div>

          {/* Módulos de identidad */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-1">
              <div className="h-4 w-1 rounded-full bg-primary" />
              <h4 className="text-sm font-semibold text-foreground">
                Módulos de identidad
              </h4>
            </div>
            {moduleDefs.map((definition) => {
              const module =
                selectedProcess.identityModules.find(
                  (entry) => entry.code === definition.code,
                ) ?? null;
              if (module?.status === null || module?.status === undefined)
                return null;
              return (
                <CollapsibleCard
                  key={definition.code}
                  actions={
                    module ? (
                      <SimpleExportMenu
                        label={`${selectedProcess.cpvCode}-${definition.code}`}
                        cpv={profile.cpv}
                        reportType={definition.code}
                      />
                    ) : null
                  }
                  status={module?.status ?? "No enviado"}
                  subtitle={module?.subtitle ?? definition.subtitle}
                  testId={`accordion-${definition.code}`}
                  title={module?.title ?? definition.title}
                >
                  <DetailSections
                    sections={module?.detailSections?.map((section) => ({
                      ...section,
                      rows: section.rows.map((row) => ({
                        ...row,
                        mono: row.mono ?? false,
                        tone: row.tone ?? null,
                      })),
                    }))}
                  />
                </CollapsibleCard>
              );
            })}
          </div>

          {/* Evaluaciones ERC */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-1">
              <div className="h-4 w-1 rounded-full bg-blue-500" />
              <h4 className="text-sm font-semibold text-foreground">
                Evaluaciones ERC
              </h4>
            </div>
            {ercDefs.map((definition) => {
              const evaluation = ercByKey[definition.key];
              if (
                evaluation?.status === null ||
                evaluation?.status === undefined
              )
                return null;
              return (
                <CollapsibleCard
                  key={definition.key}
                  actions={
                    evaluation ? (
                      <SimpleExportMenu
                        label={`${selectedProcess.cpvCode}-${definition.key}`}
                        cpv={profile.cpv}
                        reportType={definition.key}
                      />
                    ) : null
                  }
                  status={evaluation?.status ?? "No enviado"}
                  subtitle={definition.subtitle}
                  testId={`accordion-erc-${definition.key}`}
                  title={definition.label}
                >
                  <div className="flex flex-col gap-4">
                    {evaluation?.highlights?.length ? (
                      <div className="flex flex-wrap gap-2">
                        {evaluation.highlights.map((highlight: string) => (
                          <span
                            key={highlight}
                            className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700"
                          >
                            {highlight}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <DetailSections sections={evaluation?.detailSections} />
                    {evaluation ? (
                      evaluation.pdfAvailable ? (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          Reporte disponible para exportación desde las acciones
                          de examinar.
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5 shrink-0" />
                          Sin reporte disponible.
                        </div>
                      )
                    ) : null}
                  </div>
                </CollapsibleCard>
              );
            })}
          </div>

          {/* Prueba DPR */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 px-1">
              <div className="h-4 w-1 rounded-full bg-violet-500" />
              <h4 className="text-sm font-semibold text-foreground">
                Prueba DPR
              </h4>
            </div>
            <CollapsibleCard
              actions={
                dpr?.type ? (
                  <SimpleExportMenu
                    label={`${selectedProcess.cpvCode}-DPR`}
                    cpv={profile.cpv}
                    reportType={dpr.type}
                  />
                ) : null
              }
              status={dpr?.type ? dpr.status : "Sin prueba"}
              subtitle="Diagnóstico Personal de Riesgo"
              testId="accordion-dpr"
              title={
                dpr?.type
                  ? `DPR – ${dpr.type.replace("DPR-", "")}`
                  : "DPR – Sin prueba asignada"
              }
            >
              {dpr?.type ? (
                <div className="flex flex-col gap-5">
                  <DprGauge score={dpr.score} />
                  {dpr.branches.length > 0 && (
                    <div className="overflow-hidden rounded-xl border border-border bg-card">
                      <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
                        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          Ramas de evaluación
                        </span>
                      </div>
                      <div className="grid grid-cols-2 divide-x divide-y divide-border/60 sm:grid-cols-4">
                        {dpr.branches.map((branch) => (
                          <div
                            key={branch.key}
                            className="flex flex-col items-center px-4 py-4 text-center"
                          >
                            <p className="text-[11px] text-muted-foreground leading-tight">
                              {branch.label}
                            </p>
                            <p className="mt-2 text-xl font-semibold text-foreground">
                              {branch.percent != null
                                ? `${branch.percent}%`
                                : "—"}
                            </p>
                            <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                              {branch.level}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <DetailSections
                    sections={dpr.detailSections?.map((section) => ({
                      ...section,
                      rows: section.rows.map((row) => ({
                        ...row,
                        mono: row.mono ?? false,
                        tone: row.tone ?? null,
                      })),
                    }))}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0 opacity-40" />
                  No hay resultados disponibles para esta prueba DPR.
                </div>
              )}
            </CollapsibleCard>
          </div>
        </>
      ) : null}
    </div>
  );
}

function ErcTab({
  history,
  onCreate,
}: {
  history: ErcEvaluation[];
  onCreate: (type: string) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [newType, setNewType] = useState(ercTypes[0]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Evaluaciones ERC
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {history.length} proceso{history.length !== 1 ? "s" : ""} encontrado
            {history.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={() => setShowModal(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar evaluación
        </Button>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 py-14 text-center">
          <FileText className="mb-3 h-10 w-10 opacity-20" />
          <p className="text-sm font-medium text-muted-foreground">
            Sin evaluaciones registradas
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Agrega una evaluación ERC para este usuario.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {["Tipo de evaluación", "CPV / Fecha", "Estado"].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
                    >
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr
                  key={`${record.id}-${record.type}`}
                  className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/30"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <p className="text-sm font-medium text-foreground">
                        {record.type}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs font-semibold tracking-wider text-foreground">
                      {record.cpvCode}
                    </p>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Calendar className="h-3 w-3 opacity-60" />
                      {record.createdAt}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                        statusTone(record.status) === "success"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : statusTone(record.status) === "danger"
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : statusTone(record.status) === "warning"
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          statusTone(record.status) === "success"
                            ? "bg-emerald-400"
                            : statusTone(record.status) === "danger"
                              ? "bg-rose-400"
                              : statusTone(record.status) === "warning"
                                ? "bg-amber-400"
                                : "bg-slate-400"
                        }`}
                      />
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ModalFrame
        description="Registra una nueva evaluación ERC para el usuario actual."
        maxWidthClassName="max-w-md"
        onClose={() => setShowModal(false)}
        open={showModal}
        title="Agregar evaluación ERC"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">
              Tipo de evaluación
            </label>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              onChange={(event) => setNewType(event.target.value)}
              value={newType}
            >
              {ercTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 border-t border-border pt-3">
            <Button
              onClick={() => setShowModal(false)}
              type="button"
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button
              onClick={() => {
                onCreate(newType);
                setShowModal(false);
              }}
              type="button"
            >
              Crear evaluación
            </Button>
          </div>
        </div>
      </ModalFrame>
    </div>
  );
}

function DocumentsTab({ processes }: { processes: ProcessRecord[] }) {
  const openImage = (imageBase64: string) => {
    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.body.style.margin = "0";
      newWindow.document.body.style.display = "flex";
      newWindow.document.body.style.justifyContent = "center";
      newWindow.document.body.style.alignItems = "center";
      newWindow.document.body.style.minHeight = "100vh";
      newWindow.document.body.style.background = "#111";
      newWindow.document.body.innerHTML = `<img src="${imageBase64}" alt="preview" style="max-width:100%; max-height:100vh;" />`;
    }
  };

  const [selectedProcessId, setSelectedProcessId] = useState(
    processes[0]?.id ? String(processes[0].id) : "",
  );
  const [previewDocumentId, setPreviewDocumentId] = useState<string | null>(
    null,
  );
  const [documentOverrides, setDocumentOverrides] = useState<
    Record<number, ProcessRecord["documents"]>
  >({});

  const selectedProcess =
    processes.find((process) => String(process.id) === selectedProcessId) ??
    null;
  const documents = selectedProcess
    ? (documentOverrides[selectedProcess.id] ?? selectedProcess.documents ?? [])
    : [];
  const previewDocument =
    documents.find((document) => document.id === previewDocumentId) ?? null;
  const available = (doc: (typeof documents)[number]) =>
    doc.uploadedAt !== "—" && doc.status !== "Pendiente";

  if (!processes.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 py-14 text-center">
        <FolderDown className="mb-3 h-10 w-10 opacity-20" />
        <p className="text-sm font-medium text-muted-foreground">
          Sin procesos CPV activos
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          No hay documentos disponibles para este usuario.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Documentos</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {documents.length} documento{documents.length !== 1 ? "s" : ""} en
            este proceso
          </p>
        </div>
        {processes.length > 1 && (
          <select
            className="h-8 rounded-md border border-input bg-background px-3 text-xs text-foreground"
            onChange={(event) => setSelectedProcessId(event.target.value)}
            value={selectedProcessId}
          >
            {processes.map((process) => (
              <option key={process.id} value={String(process.id)}>
                {process.cpvCode} — {process.status}
              </option>
            ))}
          </select>
        )}
      </div>

      {!selectedProcess ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 py-14 text-center">
          <FolderDown className="mb-3 h-10 w-10 opacity-20" />
          <p className="text-sm text-muted-foreground">
            Selecciona un proceso CPV
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {["#", "Documento", "Estado", ""].map((header) => (
                  <th
                    key={header}
                    className={`px-4 py-2.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground ${
                      header === "#"
                        ? "w-12 text-center"
                        : header === ""
                          ? "text-right"
                          : "text-left"
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documents.map((document, index) => {
                const key = document.id ?? `doc-${index}`;
                const isAvailable = available(document);
                return (
                  <tr
                    key={key}
                    className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-xs font-medium text-muted-foreground">
                        {index + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          {document.title}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                          isAvailable
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-emerald-400" : "bg-slate-400"}`}
                        />
                        {isAvailable ? "Disponible" : "Pendiente"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {isAvailable ? (
                          <Button
                            title="Vista previa"
                            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                            onClick={() => {
                              if (
                                document.id === "005" ||
                                document.id === "006" ||
                                document.id === "007"
                              ) {
                                openImage(document.document || "");
                                return;
                              }
                              setPreviewDocumentId(document.id);
                            }}
                            size="sm"
                            variant="ghost"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        ) : (
                          <label className="cursor-pointer">
                            ...upload input...
                          </label>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ModalFrame
        description={
          previewDocument
            ? `${previewDocument.category} · Subido: ${previewDocument.uploadedAt}`
            : undefined
        }
        maxWidthClassName="max-w-2xl"
        onClose={() => setPreviewDocumentId(null)}
        open={previewDocument !== null}
        title={previewDocument?.title ?? "Documento"}
      >
        {previewDocument ? (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-border bg-muted/30">
              <img
                src={previewDocument.document}
                alt={previewDocument.title}
                className="block max-h-[460px] w-full object-contain"
              />
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/20 px-4 py-2.5">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground truncate">
                  {previewDocument.title}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {previewDocument.category}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Disponible
              </span>
            </div>
            <div className="flex justify-end pt-1">
              <Button
                onClick={() => setPreviewDocumentId(null)}
                size="sm"
                variant="secondary"
              >
                Cerrar
              </Button>
            </div>
          </div>
        ) : null}
      </ModalFrame>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
const fetchData = async (id: string): Promise<GetInfoByID> => {
  const response = await getEvaluadoProfileById(id);
  return response;
};

// ─── Helpers facturación ──────────────────────────────────────────────────────
function fmtMXN(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value);
}
function fmtDate(iso: string) {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

const PROCESS_CATALOG = [
  {
    key: "N1B",
    label: "N1 — Autenticación de identidad",
    category: "Identidad",
  },
  { key: "N2B", label: "N2 — Verificación documental", category: "Identidad" },
  { key: "N3B", label: "N3 — Verificación laboral", category: "Identidad" },
  { key: "N4B", label: "N4 — Verificación patrimonial", category: "Identidad" },
  {
    key: "N5B",
    label: "N5 — Verificación de seguridad",
    category: "Identidad",
  },
  { key: "ERC_SOCIOECONOMICO", label: "ERC — Socioeconómico", category: "ERC" },
  { key: "ERC_PSICOMETRICO", label: "ERC — Psicométrico", category: "ERC" },
  { key: "ERC_SOLVENCIA", label: "ERC — Solvencia", category: "ERC" },
  { key: "ERC_AUTOTRANSPORTE", label: "ERC — Autotransporte", category: "ERC" },
  { key: "ERC_RIESGO", label: "ERC — Riesgo", category: "ERC" },
  { key: "DPR", label: "Prueba DPR", category: "DPR" },
  {
    key: "CREDENCIAL_DIGITAL",
    label: "Tarjeta digital (emitida)",
    category: "Credencialización",
  },
  {
    key: "CREDENCIAL_FISICA",
    label: "Tarjeta física (solicitada)",
    category: "Credencialización",
  },
] as const;

const BILLING_CATEGORIES = ["Identidad", "ERC", "DPR", "Credencialización"];

const MOCK_PRICES: Record<string, number> = {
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
};

type BillingLine = {
  key: string;
  label: string;
  category: string;
  emitted: number;
  completed: number;
  unitPrice: number;
  total: number;
};

type BillingPeriodLocal = {
  id: number;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  status: "PAGADO" | "PENDIENTE" | "VENCIDO";
  lines: BillingLine[];
  totalAmount: number;
  completedCount: number;
  emittedCount: number;
};

function buildMockLines(): BillingLine[] {
  return [
    {
      key: "N1B",
      label: "N1 — Autenticación de identidad",
      category: "Identidad",
      emitted: 81,
      completed: 76,
      unitPrice: 685,
      total: 685 * 76,
    },
    {
      key: "N2B",
      label: "N2 — Verificación documental",
      category: "Identidad",
      emitted: 45,
      completed: 40,
      unitPrice: 712,
      total: 712 * 40,
    },
    {
      key: "ERC_PSICOMETRICO",
      label: "ERC — Psicométrico",
      category: "ERC",
      emitted: 57,
      completed: 49,
      unitPrice: 1137,
      total: 1137 * 49,
    },
    {
      key: "ERC_RIESGO",
      label: "ERC — Riesgo",
      category: "ERC",
      emitted: 38,
      completed: 34,
      unitPrice: 1305,
      total: 1305 * 34,
    },
    {
      key: "DPR",
      label: "Prueba DPR",
      category: "DPR",
      emitted: 30,
      completed: 27,
      unitPrice: 1591,
      total: 1591 * 27,
    },
  ];
}

function buildMockHistory(): BillingPeriodLocal[] {
  return [
    {
      id: 1,
      periodLabel: "Febrero 2026",
      periodStart: "2026-02-01",
      periodEnd: "2026-02-28",
      dueDate: "2026-02-28",
      status: "PAGADO",
      lines: buildMockLines(),
      totalAmount: 218450,
      completedCount: 142,
      emittedCount: 160,
    },
    {
      id: 2,
      periodLabel: "Enero 2026",
      periodStart: "2026-01-01",
      periodEnd: "2026-01-31",
      dueDate: "2026-01-31",
      status: "PAGADO",
      lines: buildMockLines(),
      totalAmount: 156200,
      completedCount: 98,
      emittedCount: 110,
    },
    {
      id: 3,
      periodLabel: "Diciembre 2025",
      periodStart: "2025-12-01",
      periodEnd: "2025-12-31",
      dueDate: "2025-12-31",
      status: "VENCIDO",
      lines: buildMockLines(),
      totalAmount: 98700,
      completedCount: 67,
      emittedCount: 75,
    },
  ];
}

function StatusBillingBadge({ status }: { status: string }) {
  if (status === "PAGADO")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Pagado
      </span>
    );
  if (status === "VENCIDO")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200">
        <AlertCircle className="h-3 w-3" />
        Vencido
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 border border-amber-200">
      <Clock className="h-3 w-3" />
      Pendiente
    </span>
  );
}

function ConsumptionTableLocal({ lines }: { lines: BillingLine[] }) {
  const totalEmitted = lines.reduce((s, l) => s + l.emitted, 0);
  const totalCompleted = lines.reduce((s, l) => s + l.completed, 0);
  const totalAmount = lines.reduce((s, l) => s + l.total, 0);

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-muted/50">
            <th className="w-[44%] px-4 py-3 text-left text-xs font-semibold text-slate-600">
              Proceso
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
              Emitidos
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
              Completados
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
              Precio unit.
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {BILLING_CATEGORIES.map((cat) => {
            const rows = lines.filter((l) => l.category === cat);
            if (!rows.length) return null;
            return [
              <tr key={`cat-${cat}`} className="bg-primary/5">
                <td
                  className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-primary"
                  colSpan={5}
                >
                  {cat}
                </td>
              </tr>,
              ...rows.map((line) => (
                <tr
                  key={line.key}
                  className="border-t border-border/20 hover:bg-muted/20"
                >
                  <td className="py-3 pl-7 pr-4 text-sm text-foreground">
                    {line.label}
                  </td>
                  <td className="px-4 py-3 text-right text-sm tabular-nums">
                    {line.emitted}
                  </td>
                  <td className="px-4 py-3 text-right text-sm tabular-nums">
                    {line.completed}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs text-muted-foreground">
                    {fmtMXN(line.unitPrice)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm tabular-nums">
                    {fmtMXN(line.total)}
                  </td>
                </tr>
              )),
            ];
          })}
          <tr className="border-t-2 border-border bg-muted/40 font-semibold">
            <td className="px-4 py-3 text-sm font-bold">Total</td>
            <td className="px-4 py-3 text-right text-sm tabular-nums font-bold">
              {totalEmitted}
            </td>
            <td className="px-4 py-3 text-right text-sm tabular-nums font-bold">
              {totalCompleted}
            </td>
            <td className="px-4 py-3" />
            <td className="px-4 py-3 text-right text-sm font-bold text-primary">
              {fmtMXN(totalAmount)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function BillingTab({ companyName }: { companyName: string }) {
  const periodOptions = useMemo(() => {
    const opts = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
      const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const end = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
      const label = d.toLocaleDateString("es-MX", {
        month: "long",
        year: "numeric",
      });
      opts.push({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        start,
        end,
      });
    }
    return opts;
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        let history = await BuildHistoryItem({ companyName });
        //  console.log("data",history);
        setHistory(history);
        //setDetailPeriod(history[0]);
      } catch (error) {
        console.error("Error fetching billing history:", error);
      }
    };
    fetchHistory();
  }, []);

  const [selectedPeriodIdx, setSelectedPeriodIdx] = useState(0);
  const [history, setHistory] = useState<BillingPeriodLocal[]>([]);
  const [detailPeriod, setDetailPeriod] = useState<BillingPeriodLocal | null>(
    null,
  );

  const currentLines = history[selectedPeriodIdx]?.lines || [];
  const currentTotal = currentLines.reduce((s, l) => s + l.total, 0);
  const currentEmitted = currentLines.reduce((s, l) => s + l.emitted, 0);
  const currentCompleted = currentLines.reduce((s, l) => s + l.completed, 0);
  const selectedOption = periodOptions[selectedPeriodIdx];

  return (
    <div className="flex flex-col gap-4">
      {/* Filtro de período */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
          <Calendar className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">
            Período de facturación
          </span>
        </div>
        <div className="flex flex-wrap items-end gap-4 px-4 py-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Empresa</span>
            <span className="text-sm font-medium text-foreground">
              {companyName}
            </span>
          </div>
          <div className="h-8 w-px bg-border" />
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Período</span>
            <select
              className="h-8 w-52 rounded-md border border-input bg-background px-3 text-sm"
              value={selectedPeriodIdx}
              onChange={(e) => setSelectedPeriodIdx(Number(e.target.value))}
            >
              {periodOptions.map((opt, i) => (
                <option key={i} value={i}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <Button size="sm" className="gap-2 ml-auto" type="button">
            <Plus className="h-4 w-4" />
            Generar factura
          </Button>
        </div>
      </div>

      {/* Cards resumen */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Total a cobrar",
            value: fmtMXN(currentTotal),
            icon: Receipt,
            color: "text-primary",
            bg: "bg-primary/10",
          },
          {
            label: "Completados",
            value: String(currentCompleted),
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Emitidos",
            value: String(currentEmitted),
            icon: Activity,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Estatus",
            value: "Pendiente",
            icon: Clock,
            color: "text-rose-600",
            bg: "bg-rose-50",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="overflow-hidden rounded-xl border border-border bg-card p-4"
          >
            <div
              className={`mb-3 flex h-8 w-8 items-center justify-center rounded-lg ${stat.bg}`}
            >
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p
              className={`mt-1 text-xl font-semibold ${stat.label === "Total a cobrar" ? "text-primary" : "text-foreground"}`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Desglose */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">
              Desglose de consumo — {selectedOption?.label}
            </span>
          </div>
          <Button
            size="sm"
            variant="secondary"
            type="button"
            className="gap-1.5 text-xs"
          >
            <FolderDown className="h-3.5 w-3.5" />
            Exportar
          </Button>
        </div>
        <div className="p-4">
          <ConsumptionTableLocal lines={currentLines} />
        </div>
      </div>

      {/* Historial */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2.5 border-b border-border bg-muted/40 px-4 py-3">
          <Clock className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">
            Historial de períodos
          </span>
        </div>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-muted/40">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                Período
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                Completados
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                Total
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                Estatus
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600">
                Vence
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((period) => (
              <tr
                key={period.id}
                className="border-t border-border/40 hover:bg-muted/20 transition-colors"
              >
                <td className="px-4 py-3 font-medium">{period.periodLabel}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {period.completedCount}
                </td>
                <td className="px-4 py-3 text-right tabular-nums font-semibold">
                  {fmtMXN(period.totalAmount)}
                </td>
                <td className="px-4 py-3">
                  <StatusBillingBadge status={period.status} />
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {fmtDate(period.dueDate)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="secondary"
                    type="button"
                    className="h-7 text-xs"
                    onClick={() => setDetailPeriod(period)}
                  >
                    Ver detalle
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      <ModalFrame
        open={detailPeriod !== null}
        onClose={() => setDetailPeriod(null)}
        title={`Detalle — ${detailPeriod?.periodLabel ?? ""}`}
        description={`${fmtDate(detailPeriod?.periodStart ?? "")} – ${fmtDate(detailPeriod?.periodEnd ?? "")}`}
        maxWidthClassName="max-w-3xl"
      >
        {detailPeriod ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <StatusBillingBadge status={detailPeriod.status} />
              <span className="text-sm text-muted-foreground">
                Vence: <strong>{fmtDate(detailPeriod.dueDate)}</strong>
              </span>
              <span className="text-sm text-muted-foreground">
                Total:{" "}
                <strong className="text-foreground">
                  {fmtMXN(detailPeriod.totalAmount)}
                </strong>
              </span>
            </div>
            <ConsumptionTableLocal lines={detailPeriod.lines} />
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setDetailPeriod(null)}
                type="button"
              >
                Cerrar
              </Button>
            </div>
          </div>
        ) : null}
      </ModalFrame>
    </div>
  );
}

export function EmpresaProfilePage({
  params,
}: {
  params: Record<string, string>;
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<GetInfoByID | null>(null);
  const [activeTab, setActiveTab] = useState("general");
  const [draftHistory, setDraftHistory] = useState<ErcEvaluation[]>([]);
  const [isActive, setIsActive] = useState(false);

  // ── Hook para saber si el contexto es MASTER (empresas) o AREAS (sucursales) ──
  const { isMaster } = useIsMaster();

  // ── Ruta y etiqueta de regreso según el contexto ───────────────────────────
  const backRoute = "/evaluados";
  const backLabel = isMaster === "AREAS" ? "Sucursales" : "Empresas";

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

  const [preset, setPreset] = useState("Todo");
  const initialDates = getPresetDates("Todo");
  const [startDate, setStartDate] = useState<string | null>(initialDates.start);
  const [endDate, setEndDate] = useState<string | null>(initialDates.end);
  const [area, setArea] = useState("Todas");
  const [subarea, setSubarea] = useState("Todas");
  const [generalAnalyticsMock, setGeneralAnalyticsMock] =
    useState<GeneralAnalytics>([] as unknown as GeneralAnalytics);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(true);

  useEffect(() => {
    // console.log(generalAnalyticsMock);
  }, [generalAnalyticsMock]);

  const handlePresetChange = (value: string) => {
    const dates = getPresetDates(value);
    setPreset(value);
    setStartDate(dates.start);
    setEndDate(dates.end);
  };

  useEffect(() => {
    fetchData(String(params.id))
      .then((data) => setProfile(data))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsAnalyticsLoading(true);
      try {
        if (profile) {
          // console.log({
          //   profile: profile.fullName,
          //   startDate,
          //   endDate,
          // });
          const response = await apiGetAnalythicsBusiness(
            profile.fullName,
            startDate,
            endDate,
          );
          setGeneralAnalyticsMock(response);
        }
      } catch (error) {
        console.error("Error fetching analytics:", error);
      } finally {
        setIsAnalyticsLoading(false);
      }
    };
    fetchAnalytics();
  }, [profile, startDate, endDate]);

  const history = useMemo(
    () => [
      ...draftHistory.map((item) => ({
        ...item,
        pdfAvailable: item.pdfAvailable ?? false,
        detailSections: (item.detailSections ?? []).map((section) => ({
          ...section,
          rows: section.rows.map((row) => ({
            ...row,
            mono: row.mono ?? false,
            tone: row.tone ?? null,
          })),
        })),
      })),
      ...(profile?.cpvHistory.flatMap((process) =>
        process.ercEvaluations.map((item) => ({
          ...item,
          pdfAvailable: item.pdfAvailable ?? false,
          detailSections: (item.detailSections ?? []).map((section) => ({
            ...section,
            rows: section.rows.map((row) => ({
              ...row,
              mono: row.mono ?? false,
              tone: row.tone ?? null,
            })),
          })),
        })),
      ) ?? []),
    ],
    [draftHistory, profile?.cpvHistory],
  );

  // ── Skeleton while loading ─────────────────────────────────────────────────
  if (isLoading) {
    return <SkeletonProfilePage />;
  }

  // ── Not found ─────────────────────────────────────────────────────────────
  if (!profile) {
    return (
      <PageShell>
        <div className="flex flex-col gap-6 pb-12">
          {/* Botón regreso */}
          <button
            onClick={() => navigate(backRoute)}
            type="button"
            className="flex items-center gap-2 w-fit rounded-md border border-border bg-white px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:bg-slate-50 hover:text-foreground transition-all"
          >
            <ChevronLeft className="h-4 w-4" />
            {backLabel}
          </button>

          <div className="flex min-h-[60vh] items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
              <ShieldAlert className="mx-auto h-16 w-16 text-rose-500" />
              <h2 className="mt-6 font-display text-2xl font-bold text-foreground">
                Empresa no encontrada
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                La empresa que estás buscando no existe o fue eliminada.
              </p>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  // ── Profile loaded ────────────────────────────────────────────────────────
  return (
    <PageShell>
      <div className="flex flex-col gap-6 pb-12">
        {/* ── Botón regreso ── */}
        <button
          onClick={() => navigate(backRoute)}
          type="button"
          className="flex items-center gap-2 w-fit rounded-md border border-border bg-white px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:bg-slate-50 hover:text-foreground transition-all"
        >
          <ChevronLeft className="h-4 w-4" />
          {backLabel}
        </button>

        {/* ── Header card ── */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary via-blue-400 to-cyan-400" />

          <div className="p-6 md:p-8">
            {/* Fila identidad + estatus */}
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-center gap-5">
                <div className="relative shrink-0">
                  <div className="absolute inset-0 rounded-full bg-primary/10 blur-xl" />
                  <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-lg ring-1 ring-slate-200">
                    <img
                      src={profile.selfie}
                      alt={profile.fullName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-bold leading-tight tracking-tight text-slate-900 md:text-3xl">
                    {profile.fullName}
                  </h1>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-slate-50 px-2.5 py-1 ring-1 ring-slate-200">
                    <IdCard className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      RFC
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(profile.curp)
                      }
                      className="font-mono text-xs font-medium tracking-wide text-slate-700 transition-colors hover:text-primary"
                      title="Copiar RFC"
                    >
                      {profile.curp}
                    </button>
                  </div>
                </div>
              </div>

              {/* Estatus — siempre con texto, nunca solo el punto */}
              <Badge
                className={`shrink-0 self-start rounded-full border px-3.5 py-1.5 text-xs font-semibold shadow-sm sm:self-center ${
                  profile.status === "Confirmed"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : profile.status === "Flagged"
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : profile.status
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
                tone="neutral"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      profile.status === "Confirmed"
                        ? "bg-emerald-500"
                        : profile.status === "Flagged"
                          ? "bg-rose-500"
                          : profile.status
                            ? "bg-amber-500"
                            : "bg-slate-400"
                    }`}
                  />
                  {profile.status || "Sin estatus"}
                </span>
              </Badge>
            </div>

            {/* Divisor + detalle */}
            <div className="mt-6 grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Dirección fiscal
                </p>
                <div className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>
                    {[
                      profile.representante_calle,
                      profile.representante_colonia,
                      profile.representante_ext,
                      profile.representante_inte,
                      profile.representante_cp,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Contacto del representante
                </p>
                <div className="flex flex-col gap-1.5">
                  <a
                    href={`mailto:${profile.representante_email}`}
                    className="inline-flex items-center gap-2.5 text-sm text-slate-600 transition-colors hover:text-primary"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    {profile.representante_email}
                  </a>
                  <a
                    href={`tel:${profile.representante_tel}`}
                    className="inline-flex items-center gap-2.5 text-sm text-slate-600 transition-colors hover:text-primary"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    {profile.representante_tel}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <TabBar onChange={setActiveTab} value={activeTab} />

        {activeTab === "general" ? (
          <div className="grid gap-4 md:grid-cols-1">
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
              areas={generalAnalyticsMock.areas ?? []}
              DataStat={{
                ...generalAnalyticsMock,
                id: String(profile?.id) || "default",
              }}
              NameCompany={profile?.fullName || "BUSINESS PREY S.A. DE C.V."}
              isLoading={isAnalyticsLoading}
            />
          </div>
        ) : null}

        {activeTab === "processes" ? (
          <ProcessesTab processes={profile.cpvHistory} profile={profile} />
        ) : null}

        {activeTab === "erc" ? (
          <ErcTab
            history={history}
            onCreate={(type) =>
              setDraftHistory((current) => [
                {
                  id: Date.now(),
                  type,
                  status: "Pendiente",
                  cpvCode: profile.cpvHistory[0]?.cpvCode ?? "Sin CPV",
                  createdAt: "Hoy",
                  score: "Pending",
                  summary:
                    "Registro mock generado desde el perfil del usuario.",
                  highlights: ["Pendiente de captura completa"],
                  reportStatus: "Sin reporte",
                  pdfAvailable: false,
                  detailSections: [],
                },
                ...current,
              ])
            }
          />
        ) : null}

        {activeTab === "documents" ? (
          <DocumentsTab
            processes={profile.cpvHistory as unknown as ProcessRecord[]}
          />
        ) : null}
        {activeTab === "facturacion" ? (
          <BillingTab companyName={profile.fullName} />
        ) : null}
      </div>
    </PageShell>
  );
}
