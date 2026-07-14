import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  FileDown,
  Grid2X2,
  List,
  MapPin,
  Search,
  Upload,
  Users,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs } from "@/components/ui/tabs";
import { getAreasFetch, evaluadosMock } from "./Service/EvaluadosService";
import { type EvaluadoRecord } from "@/mock/console-data";
import { navigate } from "@/hooks/use-pathname";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { useIsMaster } from "@/hooks/use-isMaster";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getStatusClass(status: string) {
  if (status === "Confirmed") return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (status === "Pending")   return "bg-amber-100 text-amber-800 border-amber-200";
  if (status === "Flagged")   return "bg-rose-100 text-rose-800 border-rose-200";
  return "bg-slate-100 text-slate-800 border-slate-200";
}

// ─── AreaCombobox ─────────────────────────────────────────────────────────────
interface AreaOption {
  idArea: string;
  nombreArea: string;
  subareas?: string[];
}

interface EvaluadosPageProps {
  params?: Record<string, string>;
}

interface AreaComboboxProps {
  areas: AreaOption[];
  value: string;
  onChange: (value: string) => void;
}

function AreaCombobox({ areas, value, onChange }: AreaComboboxProps) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef  = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allOptions: AreaOption[] = [
    { idArea: "all", nombreArea: "Todas" },
    ...areas,
  ];

  const filtered = allOptions.filter((a) =>
    a.nombreArea.toLowerCase().includes(query.toLowerCase()),
  );

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Auto-focus search input when dropdown opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  // Close on Escape
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if ((e.key === "Enter" || e.key === " ") && !open) {
      e.preventDefault();
      setOpen(true);
    }
  };

  const selectedLabel =
    allOptions.find((a) => a.nombreArea === value)?.nombreArea ?? "Todas";

  const handleSelect = (nombreArea: string) => {
    onChange(nombreArea);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative w-[220px]">
      {/* ── Trigger button ── */}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        data-testid="trigger-area-filter"
        className="flex items-center gap-1.5 h-9 w-full px-3 rounded-md border border-input bg-white text-sm text-foreground
                   hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 transition-colors"
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        {/* min-w-0 + truncate keep long names inside the button */}
        <span className="flex-1 min-w-0 truncate text-left">{selectedLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* ── Dropdown ── */}
      {open && (
        <div
          role="listbox"
          aria-label="Seleccionar área"
          className="absolute top-[calc(100%+4px)] left-0 w-full z-50 rounded-xl border border-border bg-white shadow-lg overflow-hidden"
        >
          {/* Internal search */}
          <div className="p-2 border-b border-border/50">
            <div className="relative">
              <Search
                className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar empresa…"
                aria-label="Buscar empresa"
                autoComplete="off"
                className="w-full h-7 pl-7 pr-2 text-xs rounded-md border border-input bg-slate-50
                           focus:outline-none focus:ring-1 focus:ring-ring placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Options list */}
          <ul className="max-h-56 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <li className="py-5 text-center text-xs text-muted-foreground select-none">
                Sin resultados
              </li>
            ) : (
              filtered.map((area) => {
                const isSelected = area.nombreArea === value ||
                  (area.nombreArea === "Todas" && value === "Todas");
                return (
                  <li
                    key={area.idArea}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(area.nombreArea)}
                    title={area.nombreArea}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm cursor-pointer select-none transition-colors
                      ${isSelected
                        ? "bg-indigo-50 text-indigo-700"
                        : "hover:bg-slate-50 text-foreground"
                      }`}
                  >
                    {/* truncate + title attr give full name on hover */}
                    <span className="flex-1 min-w-0 truncate">{area.nombreArea}</span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="h-1 w-full bg-slate-200 animate-pulse" />
      <div className="flex flex-col items-center px-5 pb-5 pt-7">
        <div className="mb-5 h-28 w-28 rounded-3xl bg-slate-200 animate-pulse" />
        <div className="w-full space-y-3">
          <div className="flex flex-col items-center gap-2">
            <div className="h-5 w-3/4 rounded-md bg-slate-200 animate-pulse" />
            <div className="h-5 w-1/2 rounded-md bg-slate-200 animate-pulse" />
            <div className="h-3 w-1/4 rounded-md bg-slate-200 animate-pulse" />
          </div>
          <div className="rounded-xl bg-slate-100 px-3 py-3 space-y-2">
            <div className="h-2.5 w-1/4 mx-auto rounded bg-slate-200 animate-pulse" />
            <div className="h-4 w-3/4 mx-auto rounded bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-2 px-4 pb-4">
        <div className="h-5 w-20 rounded-full bg-slate-200 animate-pulse" />
        <div className="h-5 w-24 rounded-full bg-slate-200 animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-slate-200 animate-pulse" />
      </div>
      <div className="mt-auto border-t border-border/60 bg-slate-50/60 px-4 py-3">
        <div className="h-8 w-full rounded-md bg-slate-200 animate-pulse" />
      </div>
    </div>
  );
}

// ─── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  const widths = ["70%", "90%", "55%", "50%", "30%", "65%", "45%"];
  return (
    <tr className="border-t border-border/40">
      {widths.map((w, i) => (
        <td key={i} className="px-4 py-4">
          <div className="h-4 rounded-md bg-slate-200 animate-pulse" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

// ─── Evaluado card ────────────────────────────────────────────────────────────
function EvaluadoCard({
  evaluado,
  isMaster,
  trueDecodedName,
  decodedName,
}: {
  evaluado: EvaluadoRecord;
  isMaster: string;
  trueDecodedName?: boolean;
  decodedName?: string;
}) {
  
  const cardTitle =
    isMaster === "MASTER" ? "RFC" : isMaster === "AREAS" ? "" : "CURP";

  let route =
    isMaster === "MASTER" || isMaster === "AREAS" || isMaster === "SENIOR"
      ? `/empresas/${evaluado.cpv}`
      : `/evaluados/${evaluado.cpv}`;

  if (trueDecodedName && decodedName) {
    route = `/evaluados/${evaluado.cpv}?from=${encodeURIComponent(decodedName)}`;
  }

  return (
    <div
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
      data-testid={`card-evaluado-${evaluado.id}`}
    >
      <div className="h-1 w-full bg-gradient-to-r from-primary/60 to-primary transition-all group-hover:from-primary group-hover:to-primary/70" />

      <div className="flex flex-col items-center px-5 pb-5 pt-7">
        <div className="relative mb-5">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-sm">
            <img
              src={evaluado.selfie}
              alt={evaluado.fullName}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="w-full space-y-3 text-center">
          <div className="space-y-1">
            <p
              className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight text-slate-900"
              data-testid={`text-card-name-${evaluado.id}`}
            >
              {evaluado.fullName}
            </p>
            {evaluado.country && (
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                {evaluado.country}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 px-3 py-2">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              {cardTitle}
            </p>
            <p className="mt-1 break-all font-mono text-sm text-slate-700">
              {evaluado.curp}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 px-4 pb-4">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${getStatusClass(evaluado.status)}`}
          data-testid={`badge-status-card-${evaluado.id}`}
        >
          {evaluado.status}
        </span>
        {evaluado.area && (
          <span
            className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700"
            data-testid={`badge-area-card-${evaluado.id}`}
          >
            <MapPin className="h-2.5 w-2.5" />
            {evaluado.area}
          </span>
        )}
        {evaluado.subarea && (
          <span
            className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700"
            data-testid={`badge-subarea-card-${evaluado.id}`}
          >
            {evaluado.subarea}
          </span>
        )}
      </div>

      <div className="mt-auto border-t border-border/60 bg-slate-50/60 px-4 py-3">
        <Button
          className="w-full"
          data-testid={`button-examinar-${evaluado.cpv}`}
          onClick={() => navigate(route)}
          size="sm"
          variant="secondary"
        >
          Examinar
        </Button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function EvaluadosPage({params}: EvaluadosPageProps) {
  const [evaluados, setEvaluados]       = useState<EvaluadoRecord[]>([]);
  const [search, setSearch]             = useState("");
  const [Limit, setLimit]               = useState(16);
  const [Offset, setOffset]             = useState(0);
  const [isLoading, setIsLoading]       = useState(true);
  const [areaFilter, setAreaFilter]     = useState("Todas");
  const [subareaFilter, setSubareaFilter] = useState("Todas");
  const [viewMode, setViewMode]         = useState<"lista" | "tarjetas">("tarjetas");
  const [open, setOpen]                 = useState(false);
  const [createTab, setCreateTab]       = useState("single");
  const [importing, setImporting]       = useState(false);
  const [areasCatalog, setAreasCatalog] = useState<AreaOption[]>([]);

  
  const { isMaster, isMasterLoading }   = useIsMaster();



  const name = params?.name;
  const decodedName = name ? decodeURIComponent(name) : undefined;
  const trueDecodedName = !!decodedName;


  //console.log(decodedName);



  const [importSummary, setImportSummary] = useState<{
    total: number;
    created: number;
    updated: number;
    failed: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);
  const [file, setFile]         = useState<File | null>(null);
  const [size, setSize]         = useState(0);
  const [formData, setFormData] = useState({
    fullName: "",
    ninOrCurp: "",
    country: "MX",
    email: "",
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Fetch areas catalog
  useEffect(() => {
    const fetchAreas = async () => {
      const areas = await getAreasFetch();
      setAreasCatalog(areas);
    };
    fetchAreas();
  }, []);

  // Fetch evaluados on pagination change
useEffect(() => {
  const fetchData = async () => {
    // Esperar a que isMaster esté resuelto
    if (isMasterLoading) return;

    setIsLoading(true);
    if (decodedName) {
      //setDecodedName(true); // Guardar el nombre decodificado en el estado
      const data = await evaluadosMock({ limit: Limit, offset: Offset, size: setSize, business: decodedName });
      setEvaluados(data);
    } else {
      const data = await evaluadosMock({ limit: Limit, offset: Offset, size: setSize });
      setEvaluados(data);
    }
    setIsLoading(false);
  };
  fetchData();
}, [Limit, Offset, decodedName, isMasterLoading]);


// Search-driven fetch
useEffect(() => {
  if (filtered.length === 0 && search.length > 0) {
    setIsLoading(true);
    const fetchSearch = async () => {
      const data = await evaluadosMock({ 
        limit: 1, offset: 0, size: setSize, search,
        business: decodedName  // 👈 agregar
      });
      setEvaluados(data);
      setIsLoading(false);
    };
    fetchSearch();
  }
  if (search.length === 0) {
    setIsLoading(true);
    const fetchData = async () => {
      const data = await evaluadosMock({ 
        limit: Limit, offset: Offset, size: setSize,
        business: decodedName  // 👈 agregar
      });
      setEvaluados(data);
      setIsLoading(false);
    };
    fetchData();
  }
}, [search]);

  const handleBackwards = () => { if (Offset > 0) setOffset(Offset - 1); };
  const handdleForward  = () => {
    if (Offset + 1 < Math.ceil(size / Limit)) setOffset(Offset + 1);
  };

 const selectedArea    = areasCatalog.find((item) => item.nombreArea === areaFilter);
  const subareaOptions  = selectedArea ? ["Todas"] : ["Todas"];

  const areaComboOptions = useMemo(() => {
    if (isMaster === "MASTER" || isMaster === "AREAS") {
      const uniqueNames = Array.from(
        new Set(evaluados.map((e) => e.fullName).filter(Boolean)),
      );
      return uniqueNames.map((name) => ({
        idArea: name,
        nombreArea: name,
      }));
    }
    return areasCatalog;
  }, [isMaster, evaluados, areasCatalog]);

const filtered = useMemo(
  () =>
    evaluados.filter((evaluado) => {
      const matchesSearch =
        evaluado.fullName.toLowerCase().includes(search.toLowerCase()) ||
        evaluado.curp.toLowerCase().includes(search.toLowerCase()) ||
        evaluado.internalId.toLowerCase().includes(search.toLowerCase()) ||
        evaluado.cpv.toLowerCase().includes(search.toLowerCase());

      // Para MASTER/AREAS el "área" es el propio fullName del registro
      const matchesArea =
        areaFilter === "Todas" ||
        (isMaster === "MASTER" || isMaster === "AREAS"
          ? evaluado.fullName === areaFilter
          : evaluado.area === areaFilter);

      const matchesSubarea =
        subareaFilter === "Todas" || evaluado.subarea === subareaFilter;

      return matchesSearch && matchesArea && matchesSubarea;
    }),
  [areaFilter, evaluados, search, subareaFilter, isMaster], // 👈 agrega isMaster a deps
);

  const handleCreate = () => {
    if (!formData.fullName.trim() || !formData.ninOrCurp.trim()) return;

    const newEvaluado: EvaluadoRecord = {
      avatarUrl: "",
      selfie: "",
      id: Date.now(),
      fullName: formData.fullName.trim(),
      curp: formData.ninOrCurp.trim().toUpperCase(),
      internalId: `EV-${Date.now().toString().slice(-4)}`,
      country: formData.country,
      email: formData.email.trim(),
      phone: "—",
      area: selectedArea?.nombreArea ?? "Operación",
      subarea: selectedArea?.subareas?.[0] ?? "Logística",
      status: "Pending",
      processLevels: [],
      ercModules: [],
      dprType: "Sin asignar",
      lastActivity: "Ahora",
      riskLevel: "Bajo",
      documents: [],
      cpv: "—",
    };

    setEvaluados((current) => [newEvaluado, ...current]);
    setFormData({ fullName: "", ninOrCurp: "", country: "MX", email: "" });
    setOpen(false);
  };

  const handleBulkImport = () => {
    if (!file) return;
    setImporting(true);
    setTimeout(() => {
      setImportSummary({
        total: 12,
        created: 9,
        updated: 2,
        failed: 1,
        errors: [{ row: 8, message: "CURP duplicado en el archivo." }],
      });
      setImporting(false);
    }, 400);
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Nombre Completo,CURP,Celular,Correo\n";
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "evaluados_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const title = decodedName
    ? decodedName                          // ← nombre de la empresa específica
    : isMaster === "MASTER"
    ? "Empresas"
    : isMaster === "AREAS"
    ? "Sucursales"
    : isMaster === "SENIOR"
    ? "Empresas"
    : isMaster === "STANDALONE"
    ? "Usuarios Evaluados"
    : "Evaluados";

  const description = decodedName
    ? `Evaluados registrados en ${decodedName}.`
    : isMaster === "MASTER"
    ? "Administra las empresas, puedes implementar filtros de búsqueda."
    : isMaster === "AREAS"
    ? "Administra las sucursales, puedes implementar filtros de búsqueda."
    : isMaster === "SENIOR"
    ? "Administra las empresas, puedes implementar filtros de búsqueda."
    : isMaster === "STANDALONE"
    ? "Administra los usuarios evaluados, puedes implementar filtros de búsqueda."
    : "Administra los evaluados, puedes implementar filtros de búsqueda.";



  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <PageShell>
      <div className="flex flex-col gap-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
          {isMasterLoading ? (
            <div className="space-y-2">
              <div className="h-9 w-56 rounded-lg bg-slate-200 animate-pulse" />
              <div className="h-4 w-80 rounded bg-slate-200 animate-pulse" />
            </div>
            ) : decodedName ? (
              <div className="flex flex-col">

                {/* Botón regreso */}
                <button
                  onClick={() => navigate("/evaluados")}
                  type="button"
                  disabled={isLoading}
                  className="flex items-center gap-2 w-fit rounded-md border border-border bg-white px-3.5 py-1.5 text-sm font-medium text-muted-foreground hover:bg-slate-50 hover:text-foreground transition-all mb-3 disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {isMaster === "AREAS" ? "Sucursales" : "Empresas"}
                </button>

                {/* Título */}
                <h1 className="font-display text-2xl font-bold text-foreground leading-tight">
                  {title}
                </h1>

                {/* Subtítulo */}
               

              </div>
            ) : (
            <>
              <h1 className="font-display text-3xl font-bold text-foreground">{title}</h1>
              <p className="mt-1 text-muted-foreground">{description}</p>
            </>
          )}
          </div>
        </div>

        {/* Card container */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">

          {/* ── Toolbar ── */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border bg-slate-50/50 p-4">

            {/* Global search */}
            <div className="relative min-w-[200px] max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="bg-white pl-9"
                data-testid="input-evaluados-search"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre…"
                value={search}
              />
            </div>

            {/* ── Area combobox (replaces native <select>) ── */}
            <AreaCombobox
              areas={areaComboOptions}
              value={areaFilter}
              onChange={(val) => {
                setAreaFilter(val);
                setSubareaFilter("Todas");
              }}
            />

            {/* View-mode toggle */}
            <div className="ml-auto flex items-center gap-0.5 rounded-lg border border-border/50 bg-slate-100 p-0.5">
              <button
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all
                  ${viewMode === "lista"
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"}`}
                data-testid="toggle-view-lista"
                onClick={() => setViewMode("lista")}
                type="button"
              >
                <List className="h-4 w-4" />
                <span className="hidden sm:inline">Lista</span>
              </button>
              <button
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all
                  ${viewMode === "tarjetas"
                    ? "bg-white text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"}`}
                data-testid="toggle-view-tarjetas"
                onClick={() => setViewMode("tarjetas")}
                type="button"
              >
                <Grid2X2 className="h-4 w-4" />
                <span className="hidden sm:inline">Tarjetas</span>
              </button>
            </div>
          </div>

          {/* ── List view ── */}
          {viewMode === "lista" ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80">
                    {(isMaster === "MASTER"
                      ? ["Nombre", "ID", "Proceso"]
                      : decodedName
                      ? ["Nombre", "ID / CURP", "Área", "Contacto"]
                      : ["Nombre", "ID / CURP", "Área", "Subárea", "País", "Contacto", "Estatus"]
                    ).map((header, i) => (
                      <th key={i} className="px-4 py-3 text-left font-semibold text-slate-600">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>

                {isLoading ? (
                  <tbody>
                    {Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)}
                  </tbody>
                ) : (
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td className="px-4 py-12 text-center text-muted-foreground" colSpan={7}>
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Users className="h-12 w-12 text-slate-200" />
                            <p className="font-medium">No hay usuarios para mostrar</p>
                            <p className="text-sm">
                              Ajusta los filtros o verifica los criterios de búsqueda.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((evaluado) => (

                        
                        <tr
                          key={evaluado.id}
                          className="cursor-pointer border-t border-border/40 transition-colors hover:bg-slate-50"
                        >
                          <td className="px-4 py-4 font-medium text-foreground">
                            <button
                              className="text-left text-primary hover:underline"
                              onClick={() => {
                                const base = isMaster === "MASTER" || isMaster === "AREAS"
                                  ? `/empresas/${evaluado.cpv}`
                                  : `/evaluados/${evaluado.cpv}`;
                                const route = trueDecodedName
                                  ? `${base}?from=${encodeURIComponent(decodedName ?? "")}`
                                  : base;
                                navigate(route);
                              }}
                              type="button"
                            >
                              {evaluado.fullName}
                            </button>
                          </td>
                          <td className="px-4 py-4 font-mono text-sm text-muted-foreground">
                            {evaluado.curp}
                          </td>
                          <td className="px-4 py-4 text-sm" data-testid={`evaluado-area-${evaluado.id}`}>
                            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-normal">
                              <MapPin className="h-3 w-3" />
                              {evaluado.area}
                            </span>
                          </td>
                          {/* Celdas condicionales */}
                          {isMaster !== "MASTER" && (
                            <>
                              {!decodedName && (
                                <td className="px-4 py-4 text-sm" data-testid={`evaluado-subarea-${evaluado.id}`}>
                                  <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-normal text-violet-700">
                                    {evaluado.subarea}
                                  </span>
                                </td>
                              )}
                              {!decodedName && (
                                <td className="px-4 py-4">{evaluado.country}</td>
                              )}
                              <td className="px-4 py-4 text-sm text-muted-foreground">
                                {evaluado.email || evaluado.phone || "—"}
                              </td>
                              {!decodedName && (
                                <td className="px-4 py-4">
                                  <Badge className={getStatusClass(evaluado.status)} tone="neutral">
                                    {evaluado.status}
                                  </Badge>
                                </td>
                              )}
                            </>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                )}
              </table>
            </div>

          ) : (
            /* ── Card / Tarjetas view ── */
            <div className="p-4">
              {isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Users className="mb-3 h-14 w-14 text-slate-200" />
                  <p className="font-medium">No hay usuarios para mostrar</p>
                  <p className="text-sm">Ajusta los filtros o verifica los criterios de búsqueda.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
               {filtered.map((evaluado) => (
                  <EvaluadoCard
                    key={evaluado.id}
                    evaluado={evaluado}
                    isMaster={isMaster}
                    trueDecodedName={trueDecodedName}
                    decodedName={decodedName}
                  />
                ))}
                </div>
              )}
            </div>
          )}

          {/* ── Pagination ── */}
          <div className="flex flex-col items-end gap-3 border-t border-border/40 px-10 py-4">
            <section className="flex items-center gap-3 rounded-lg border bg-primary-50 px-4 py-2 text-sm text-blue-700">
              <ChevronLeft
                className="h-5 w-5 cursor-pointer rounded-full transition-all hover:scale-75 hover:bg-blue-400/20 hover:text-blue-500"
                onClick={handleBackwards}
              />
              <span className="text-base text-muted-foreground">
                {Offset + 1} de {Math.ceil(size / Limit)}
              </span>
              <ChevronLeft
                className="h-5 w-5 rotate-180 cursor-pointer rounded-full transition-all hover:scale-75 hover:bg-blue-400/20 hover:text-blue-500"
                onClick={handdleForward}
              />
            </section>
          </div>
        </div>
      </div>

      {/* ── Modal ── */}
      <ModalFrame
        maxWidthClassName="max-w-[560px]"
        onClose={() => {
          setOpen(false);
          setImportSummary(null);
          setFile(null);
          setCreateTab("single");
        }}
        open={open}
        title="Registrar usuario"
      >
        <Tabs
          items={[
            { value: "single", label: "Agregar usuario" },
            { value: "bulk",   label: "Carga de usuarios" },
          ]}
          onChange={setCreateTab}
          value={createTab}
        />

        {createTab === "single" ? (
          <div className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="evaluado-name">Nombre Completo</Label>
              <Input
                id="evaluado-name"
                onChange={(e) =>
                  setFormData((c) => ({ ...c, fullName: e.target.value }))
                }
                placeholder="e.g. Juan Pérez"
                value={formData.fullName}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evaluado-curp">Identificación nacional (CURP/NIN)</Label>
              <Input
                id="evaluado-curp"
                onChange={(e) =>
                  setFormData((c) => ({ ...c, ninOrCurp: e.target.value.toUpperCase() }))
                }
                placeholder="e.g. ABCD123456"
                value={formData.ninOrCurp}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evaluado-email">Email</Label>
              <Input
                id="evaluado-email"
                onChange={(e) =>
                  setFormData((c) => ({ ...c, email: e.target.value }))
                }
                placeholder="juan@example.com"
                type="email"
                value={formData.email}
              />
            </div>
            <Button className="mt-4 w-full" onClick={handleCreate} type="button">
              Guardar
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {!importSummary ? (
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-slate-50/50 p-8">
                <Upload className="mb-4 h-10 w-10 text-slate-400" />
                <p className="text-center text-sm font-medium text-slate-600">
                  Carga tu archivo CSV o Excel
                </p>
                <p className="mb-6 mt-1 text-center text-xs text-slate-400">
                  El archivo debe incluir: Nombre Completo, CURP, Celular, Correo
                </p>
                <input
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  ref={fileInputRef}
                  type="file"
                />
                <div className="flex w-full flex-col gap-3">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    variant="secondary"
                  >
                    {file ? file.name : "Seleccionar archivo"}
                  </Button>
                  <Button disabled={!file || importing} onClick={handleBulkImport} type="button">
                    {importing ? "Importando…" : "Iniciar importación"}
                  </Button>
                  <Button
                    className="text-primary"
                    onClick={downloadTemplate}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <FileDown className="mr-2 h-4 w-4" />
                    Descargar plantilla (CSV)
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg border border-border bg-slate-50 p-3">
                    <div className="text-xs text-muted-foreground">Total de filas</div>
                    <div className="text-xl font-bold">{importSummary.total}</div>
                  </div>
                  <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-emerald-700">
                    <div className="text-xs text-emerald-600">Creados</div>
                    <div className="text-xl font-bold">{importSummary.created}</div>
                  </div>
                  <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-blue-700">
                    <div className="text-xs text-blue-600">Actualizados</div>
                    <div className="text-xl font-bold">{importSummary.updated}</div>
                  </div>
                  <div className="rounded-lg border border-rose-100 bg-rose-50 p-3 text-rose-700">
                    <div className="text-xs text-rose-600">Fallidos</div>
                    <div className="text-xl font-bold">{importSummary.failed}</div>
                  </div>
                </div>

                {importSummary.errors.length > 0 && (
                  <div className="max-h-[200px] space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                    <p className="flex items-center text-sm font-semibold text-rose-600">
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Errores de importación
                    </p>
                    {importSummary.errors.map((error, i) => (
                      <div
                        key={`${error.row}-${i}`}
                        className="border-b border-border/50 pb-1 text-xs text-slate-500"
                      >
                        Fila {error.row}: {error.message}
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={() => setImportSummary(null)}
                  type="button"
                  variant="secondary"
                >
                  Importar otro archivo
                </Button>
              </div>
            )}
          </div>
        )}
      </ModalFrame>
    </PageShell>
  );
}
