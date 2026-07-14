import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Layers,
  MapPin,
  Pencil,
  Plus,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs } from "@/components/ui/tabs";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { getAreasFetch } from "../evaluados/Service/EvaluadosService";
import { getAllTemplates } from "@/api/ApiGetAllTemplates";
import { AllTemplates } from "@/interfaces/AllTemplates.interface";
import { GetAllCats } from "@/api/ApiGetAllCats";
import { Dpr, Erc } from "@/interfaces/GetAllCats.interface";
import { editTemplate } from "@/api/ApiEditTemplate";
import { useIsMaster } from "@/hooks/use-isMaster";
import { NewTemplate } from "@/api/ApiNewTemplate";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { getEmpresas } from "@/api/ApiGetEmpresas";
import { getAreasByName } from "@/api/ApiGetAreasByName";
import { useAppState } from "@/app/app-state";

const DEFAULT_ERC: Record<string, boolean> = {
  socioeconomico: false,
  psicometrico: false,
  solvencia: false,
  autotransporte: false,
  riesgo: false,
};

// ─── Validación de precios ────────────────────────────────────────────────────
const MAX_PRICE = 50000;
// ─── Validación de organización con permiso para crear plantillas ────────────
const MASTER_ORGANIZATIONS = ["BUSINESS PREY"];

function isPriceInvalid(value: string | undefined | null): boolean {
  if (!value || value.trim() === "") return false;
  const num = Number(value);
  if (Number.isNaN(num)) return false;
  return num > MAX_PRICE;
}

function hasInvalidPrices(prices: Record<string, string>): boolean {
  return Object.values(prices).some((value) => isPriceInvalid(value));
}

type TemplateFormState = {
  name: string;
  description: string;
  levels: Record<string, boolean>;
  levelPrices: Record<string, string>;
  erc: Record<string, boolean>;
  dprType: string | null;
};

type AreaRow = {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  subareas: Array<{ id: number; name: string; isActive: boolean }>;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getEnabledLevels(template: AllTemplates, levels: Dpr[]) {
  return levels.filter((level) => {
    const levelPrefix = level.name.split(" ")[0].toLowerCase();
    return (
      level.enabled &&
      template.levels?.some(
        (templateLevel) =>
          templateLevel.trim().toLowerCase() ===
          level.name.trim().toLowerCase(),
      )
    );
  });
}

function getEnabledErc(template: AllTemplates, ercOptions: Erc[]) {
  return ercOptions
    .filter((option) => template.ercModules?.includes(option.name))
    .map((option) => option.name);
}

function createTemplateForm(
  levels: Dpr[],
  ercOptions: Erc[],
  template?: AllTemplates,
): TemplateFormState {
  const levelsMap = Object.fromEntries(
    levels.map((level) => {
      const levelPrefix = level.name.split(" ")[0].toLowerCase();
      const isChecked = template
        ? (template.levels?.some(
          (templateLevel) =>
            templateLevel.trim().toLowerCase() ===
            level.name.trim().toLowerCase(),
        ) ?? false)
        : false;
      return [level.name, isChecked];
    }),
  );

  const levelPricesMap = Object.fromEntries([
    ...levels.map((level) => [level.name, template?.price?.[level.name] ?? ""]),
    ...ercOptions.map((option) => [
      option.name,
      template?.price?.[option.name] ?? "",
    ]),
  ]);

  return {
    name: template?.name ?? "",
    description: template?.description ?? "",
    levels: levelsMap,
    levelPrices: levelPricesMap,
    erc: Object.fromEntries(
      ercOptions.map((option) => [
        option.id,
        template
          ? template.ercModules.includes(option.name)
          : (DEFAULT_ERC[option.id] ?? false),
      ]),
    ),
    dprType: template?.dprType || null,
  };
}

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function ToggleSwitch({
  id,
  checked,
  onChange,
  disabled = false,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label: string;
  description?: string;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors ${disabled
        ? "border-border bg-slate-50 opacity-60 cursor-not-allowed"
        : "border-border bg-white hover:bg-slate-50/60 cursor-pointer"
        }`}
      onClick={() => !disabled && onChange(!checked)}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground leading-none">
          {label}
        </span>
        {description && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>
      {/* pill toggle */}
      <div
        aria-checked={checked}
        aria-disabled={disabled}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${checked ? "bg-primary" : "bg-slate-200"
          } ${disabled ? "pointer-events-none" : ""}`}
        role="switch"
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ${checked ? "translate-x-4" : "translate-x-0"
            }`}
        />
      </div>
      {/* hidden real input for a11y */}
      <input
        checked={checked}
        className="sr-only"
        disabled={disabled}
        id={id}
        onChange={(e) => !disabled && onChange(e.target.checked)}
        type="checkbox"
      />
    </div>
  );
}

// ─── Skeleton: template cards ─────────────────────────────────────────────────
function SkeletonTemplateCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="h-1.5 w-full bg-slate-200 animate-pulse" />
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <div className="h-5 w-2/3 rounded-md bg-slate-200 animate-pulse" />
            <div className="h-3.5 w-full rounded bg-slate-200 animate-pulse" />
            <div className="h-3.5 w-3/4 rounded bg-slate-200 animate-pulse" />
          </div>
          <div className="h-7 w-7 rounded-md bg-slate-200 animate-pulse shrink-0 mt-0.5" />
        </div>
        <div className="pt-1 space-y-2">
          <div className="h-3 w-20 rounded bg-slate-200 animate-pulse" />
          <div className="flex flex-wrap gap-2">
            <div className="h-5 w-14 rounded-full bg-slate-200 animate-pulse" />
            <div className="h-5 w-20 rounded-full bg-slate-200 animate-pulse" />
            <div className="h-5 w-16 rounded-full bg-slate-200 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton: areas table rows ───────────────────────────────────────────────
function SkeletonAreaRow() {
  return (
    <tr className="border-t border-border/40">
      <td className="pl-3 pr-0 py-4 w-10">
        <div className="h-6 w-6 rounded bg-slate-200 animate-pulse" />
      </td>
      <td className="px-4 py-4">
        <div className="space-y-1.5">
          <div className="h-4 w-36 rounded bg-slate-200 animate-pulse" />
          <div className="h-3 w-24 rounded bg-slate-200 animate-pulse" />
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="h-5 w-16 rounded-full bg-slate-200 animate-pulse" />
      </td>
      <td className="px-4 py-4">
        <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
      </td>
      <td className="px-4 py-4 text-right">
        <div className="ml-auto h-7 w-7 rounded-md bg-slate-200 animate-pulse" />
      </td>
    </tr>
  );
}

// ─── ProcesosForm ─────────────────────────────────────────────────────────────
function ProcesosForm({
  form,
  onChange,
  dprOptions,
  levels,
  ercOptions,
}: {
  form: TemplateFormState;
  onChange: (next: TemplateFormState) => void;
  dprOptions: Dpr[];
  levels: Dpr[];
  ercOptions: Erc[];
}) {
  return (
    <div className="space-y-4 border-t border-border pt-4">
      <Label className="block text-base font-semibold">Procesos</Label>

      <div className="space-y-2 rounded-lg border border-border bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Niveles de Identidad
        </p>
        {levels.map((level) => {
          const priceValue = form.levelPrices?.[level.name] ?? "";
          const priceError = isPriceInvalid(priceValue);
          return (
            <div key={level.id} className="space-y-1">
              <div className="flex items-center gap-2">
                {/* Toggle ocupa la mayor parte */}
                <div className="flex-1">
                  <ToggleSwitch
                    id={`lv-${level.name}`}
                    checked={form.levels[level.name] ?? false}
                    onChange={(val) =>
                      onChange({
                        ...form,
                        levels: { ...form.levels, [level.name]: val },
                      })
                    }
                    label={level.name}
                  />
                </div>

                {/* Input de precio al costado */}
                <div className="relative w-28 shrink-0">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={MAX_PRICE}
                    placeholder="0.00"
                    value={priceValue}
                    onChange={(e) =>
                      onChange({
                        ...form,
                        levelPrices: {
                          ...form.levelPrices,
                          [level.name]: e.target.value,
                        },
                      })
                    }
                    aria-invalid={priceError}
                    data-testid={`input-price-${level.name}`}
                    className={`h-10 w-full rounded-md border bg-white pl-6 pr-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${priceError
                      ? "border-destructive focus:ring-destructive"
                      : "border-input focus:ring-ring"
                      }`}
                  />
                </div>
              </div>
              {priceError && (
                <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-destructive">
                  <AlertCircle className="h-3 w-3" />
                  El precio máximo permitido es $50,000
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          ERC Evaluations
        </p>
        {ercOptions.map((option) => {
          const priceValue = form.levelPrices?.[option.name] ?? "";
          const priceError = isPriceInvalid(priceValue);
          return (
            <div key={option.id} className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <ToggleSwitch
                    id={`erc-${option.id}`}
                    checked={form.erc[option.id] ?? false}
                    onChange={(val) =>
                      onChange({
                        ...form,
                        erc: { ...form.erc, [option.id]: val },
                      })
                    }
                    label={option.name}
                  />
                </div>

                {/* Input de precio al costado */}
                <div className="relative w-28 shrink-0">
                  <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    $
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={MAX_PRICE}
                    placeholder="0.00"
                    value={priceValue}
                    onChange={(e) =>
                      onChange({
                        ...form,
                        levelPrices: {
                          ...form.levelPrices,
                          [option.name]: e.target.value,
                        },
                      })
                    }
                    aria-invalid={priceError}
                    data-testid={`input-price-${option.name}`}
                    className={`h-10 w-full rounded-md border bg-white pl-6 pr-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 ${priceError
                      ? "border-destructive focus:ring-destructive"
                      : "border-input focus:ring-ring"
                      }`}
                  />
                </div>
              </div>
              {priceError && (
                <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-destructive">
                  <AlertCircle className="h-3 w-3" />
                  El precio máximo permitido es $50,000
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-lg border border-border bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Pruebas DPR
        </p>
        <select
          className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-foreground"
          data-testid="template-dpr-select"
          onChange={(event) =>
            onChange({
              ...form,
              dprType:
                event.target.value === "none" ? null : event.target.value,
            })
          }
          value={form.dprType ?? "none"}
        >
          <option value="none">Sin DPR (ninguna)</option>
          {dprOptions.map((option) => (
            <option key={option.id} value={option.name}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// ─── TemplateModal ────────────────────────────────────────────────────────────
function TemplateModal({
  open,
  title,
  description,
  form,
  onChange,
  onClose,
  onSave,
  submitLabel,
  dprOptions,
  levels,
  ercOptions,
  isSaving,
}: {
  open: boolean;
  title: string;
  description: string;
  form: TemplateFormState;
  onChange: (next: TemplateFormState) => void;
  onClose: () => void;
  onSave: () => void;
  submitLabel: string;
  dprOptions: Dpr[];
  levels: Dpr[];
  ercOptions: Erc[];
  isSaving: boolean;
}) {
  const priceError = hasInvalidPrices(form.levelPrices);
  const disableSave = isSaving || priceError;

  const [selectedArea, setSelectedArea] = useState("");
  const [areasLoading, setAreasLoading] = useState(true);
  const [empresasCatalog, setEmpresasCatalog] = useState<any[]>([]);
  const [sucursalesCatalog, setSucursalesCatalog] = useState("");
  const [selectedSubarea, setSelectedSubarea] = useState("");
  const [areasCatalog, setAreasCatalog] = useState<any[]>([]);

  useEffect(() => {
    const fetchAreas = async () => {
      setAreasLoading(true);
      try {
        // const areas = await getAreasFetch();

        const empresas = await getEmpresas();
        // console.log(empresas);

        setEmpresasCatalog(empresas);
      } catch (error) {
        console.error("Error fetching areas:", error);
      } finally {
        setAreasLoading(false);
      }
    };
    fetchAreas();
  }, []);


  useEffect(() => {
    try {
      const fetchAreas = async () => {
        const areas = await getAreasByName(selectedArea);
        // console.log(areas);
        setAreasCatalog(areas);
      };
      fetchAreas();
    } catch (error) {
      console.error("Error fetching areas:", error);
    }
  }, [selectedArea]);

  return (
    <ModalFrame
      description={description}
      maxWidthClassName="max-w-[720px]"
      onClose={onClose}
      open={open}
      title={title}
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="template-name">Nombre de la plantilla</Label>
          <Input
            id="template-name"
            data-testid="input-template-name"
            onChange={(event) =>
              onChange({ ...form, name: event.target.value })
            }
            placeholder="e.g. Executive Package"
            value={form.name}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="template-description">Descripción</Label>
          <Input
            id="template-description"
            data-testid="input-template-description"
            onChange={(event) =>
              onChange({ ...form, description: event.target.value })
            }
            placeholder="Descripción breve del caso de uso"
            value={form.description}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="template-description">Empresa</Label>
          <SearchableSelect
            data-testid="select-area"
            options={[
              ...new Set(
                empresasCatalog.map((empresa) => empresa.nombreArea),
              ),
            ].map((nombreArea) => ({
              value: nombreArea,
              label: nombreArea,
            }))}
            value={selectedArea}
            onChange={(value) => {
              setSelectedArea(value);
              setSelectedSubarea("");
            }}
            placeholder="Selecciona una empresa..."
            searchPlaceholder="Buscar empresa..."
            emptyMessage="No se encontraron empresas"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="template-description">Sucursales</Label>
          <SearchableSelect
            data-testid="select-sucursal"
            options={areasCatalog.map((area) => ({
              value: area.nombreArea,
              label: area.nombreArea,
            }))}
            value={sucursalesCatalog}
            onChange={(value) => {
              setSucursalesCatalog(value);
            }}
            placeholder="Selecciona una sucursal..."
            searchPlaceholder="Buscar sucursal..."
          />
        </div>
        <ProcesosForm
          form={form}
          onChange={onChange}
          dprOptions={dprOptions}
          levels={levels}
          ercOptions={ercOptions}
        />

        {priceError && (
          <p className="flex items-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            Hay precios que superan el máximo de $50,000. Corrígelos antes de
            guardar.
          </p>
        )}

        <Button
          className="mt-4 w-full"
          data-testid="button-save-template"
          disabled={disableSave}
          onClick={onSave}
          title={
            priceError
              ? "Corrige los precios que superan el máximo permitido"
              : undefined
          }
          type="button"
        >
          {isSaving ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </ModalFrame>
  );
}

// ─── AreaModal (rediseñado) ───────────────────────────────────────────────────
function AreaModal({
  open,
  title,
  description,
  areaName,
  isActive,
  onAreaNameChange,
  onActiveChange,
  onClose,
  onSave,
  isEdit,
}: {
  open: boolean;
  title: string;
  description: string;
  areaName: string;
  isActive: boolean;
  onAreaNameChange: (v: string) => void;
  onActiveChange: (v: boolean) => void;
  onClose: () => void;
  onSave: () => void;
  isEdit: boolean;
}) {
  // const canSave = areaName.trim().length > 0;
  const canSave = false;

  return (
    <ModalFrame
      description={description}
      maxWidthClassName="max-w-[440px]"
      onClose={onClose}
      open={open}
      title={title}
    >
      <div className="space-y-5">
        {/* Campo nombre */}
        <div className="space-y-1.5">
          <Label htmlFor="area-name" className="text-sm font-medium">
            Nombre del área{" "}
            <span className="text-destructive" aria-hidden>
              *
            </span>
          </Label>
          <Input
            id="area-name"
            autoFocus
            data-testid="input-area-name"
            onChange={(e) => onAreaNameChange(e.target.value)}
            placeholder="ej. CDMX Norte"
            value={areaName}
          />
          {areaName.trim().length === 0 && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3" />
              El nombre es requerido para guardar
            </p>
          )}
        </div>

        {/* Toggle de estatus */}
        <ToggleSwitch
          id="area-active"
          checked={isActive}
          onChange={onActiveChange}
          label="Área activa"
          description={
            isActive
              ? "Visible y disponible para asignaciones"
              : "Oculta y no disponible para asignaciones"
          }
          disabled
        />

        {/* Aviso modo edición */}
        {isEdit && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>
              Los cambios afectarán a todos los colaboradores asignados a esta
              área.
            </span>
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3 pt-1">
          <Button
            onClick={onClose}
            type="button"
            variant="secondary"
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            data-testid="button-save-area"
            onClick={onSave}
            type="button"
            className="flex-1"
            disabled={!canSave}
            title={!canSave ? "Ingresa un nombre para continuar" : undefined}
          >
            {isEdit ? "Guardar cambios" : "Crear área"}
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

// ─── SubareaModal ─────────────────────────────────────────────────────────────
function SubareaModal({
  open,
  areaName,
  subareaName,
  isActive,
  onSubareaNameChange,
  onActiveChange,
  onClose,
  onSave,
  isEdit,
}: {
  open: boolean;
  areaName: string;
  subareaName: string;
  isActive: boolean;
  isEdit: boolean;
  onSubareaNameChange: (v: string) => void;
  onActiveChange: (v: boolean) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  // const canSave = subareaName.trim().length > 0;
  const canSave = false;

  return (
    <ModalFrame
      description={
        isEdit
          ? "Modifica el nombre o estado de la subárea."
          : `Agrega una nueva subárea para ${areaName}.`
      }
      maxWidthClassName="max-w-md"
      onClose={onClose}
      open={open}
      title={isEdit ? "Editar Subárea" : "Nueva Subárea"}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="subarea-name">Nombre</Label>
          <Input
            id="subarea-name"
            autoFocus
            data-testid="input-subarea-name"
            onChange={(e) => onSubareaNameChange(e.target.value)}
            placeholder="Ej. Finanzas"
            value={subareaName}
          />
          {subareaName.trim().length === 0 && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <AlertCircle className="h-3 w-3" />
              El nombre es requerido para guardar
            </p>
          )}
        </div>

        <ToggleSwitch
          id="subarea-active"
          checked={isActive}
          onChange={onActiveChange}
          label="Subárea activa"
          description={
            isActive ? "Disponible para asignaciones" : "No disponible"
          }
          disabled
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancelar
          </Button>
          <Button
            data-testid="button-subarea-save"
            onClick={onSave}
            type="button"
            disabled={!canSave}
          >
            {isEdit ? "Guardar cambios" : "Crear subárea"}
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export function TemplatesPage() {
  const [dprOptions, setDprOptions] = useState<Dpr[]>([]);
  const [levels, setLevels] = useState<Dpr[]>([]);
  const [ercOptions, setErcOptions] = useState<Erc[]>([]);
  const [tab, setTab] = useState("procesos");
  const [templates, setTemplates] = useState<AllTemplates[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [isLoadingCats, setIsLoadingCats] = useState(true);
  const [areasCatalog, setAreasCatalog] = useState<any[]>([]);
  useEffect(() => {
    const fetchAreas = async () => {
      const areas = await getAreasFetch();
      //console.log("aqui", areas);
      setAreasCatalog(areas);
    };
    fetchAreas();
  }, []);

  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  useEffect(() => {
    if (areasCatalog.length === 0) return;
    setAreas(
      areasCatalog.map((area, index) => ({
        id: area.idArea,
        name: area.nombreArea,
        isActive: true,
        createdAt: new Date(2026, 1, 10 + index).toISOString(),
        subareas:
          area.subareas?.map((sub: string, subIndex: number) => ({
            id: subIndex + 1,
            name: sub,
            isActive: true,
          })) ?? [],
      })),
    );
  }, [areasCatalog]);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(
    null,
  );
  const [templateForm, setTemplateForm] = useState<TemplateFormState>(
    createTemplateForm([], []),
  );

  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingAreaId, setEditingAreaId] = useState<number | null>(null);
  const [areaName, setAreaName] = useState("");
  const [areaActive, setAreaActive] = useState(true);
  const [expandedAreaId, setExpandedAreaId] = useState<number | null>(null);

  const [subareaModalOpen, setSubareaModalOpen] = useState(false);
  const [subareaAreaId, setSubareaAreaId] = useState<number | null>(null);
  const [editingSubareaId, setEditingSubareaId] = useState<number | null>(null);
  const [subareaName, setSubareaName] = useState("");
  const [subareaActive, setSubareaActive] = useState(true);

  const editingTemplate = useMemo(
    () => templates.find((t) => t.id === editingTemplateId) ?? null,
    [templates, editingTemplateId],
  );

  const currentArea = areas.find((area) => area.id === editingAreaId) ?? null;
  const currentSubareaArea =
    areas.find((area) => area.id === subareaAreaId) ?? null;

  useEffect(() => {
    setIsLoadingTemplates(true);
    getAllTemplates()
      .then(setTemplates)
      .finally(() => setIsLoadingTemplates(false));
  }, []);

  useEffect(() => {
    setIsLoadingCats(true);
    const fetchCats = async () => {
      const response = await GetAllCats();
      if (response && response.code === "000") {
        setDprOptions(response.dpr);
        setLevels(response.ide);
        setErcOptions(response.erc);
      } else {
        console.error(
          "Error fetching CATs:",
          response?.message || "Unknown error",
        );
      }
      setIsLoadingCats(false);
    };
    fetchCats();
  }, []);

  const isLoading = isLoadingTemplates || isLoadingCats;

  const openCreateTemplate = () => {
    if (!isUserMaster) return;
    setTemplateForm(createTemplateForm(levels, ercOptions));
    setCreateOpen(true);
  };

  const openEditTemplate = (template: AllTemplates) => {
    if (!isUserMaster) return;
    setEditingTemplateId(template.id);
    setTemplateForm(createTemplateForm(levels, ercOptions, template));
  };

  const saveTemplate = async () => {
    if (isSavingTemplate) return;

    // Solo Master puede crear/editar plantillas
    if (!isUserMaster) {
      toast.error("No tienes permisos para crear plantillas.");
      return;
    }

    // Guard adicional: no permitir guardar si hay precios fuera de rango
    if (hasInvalidPrices(templateForm.levelPrices)) {
      toast.error(
        "Hay precios que superan el máximo permitido de $50,000. Corrígelos antes de guardar.",
      );
      return;
    }

    setIsSavingTemplate(true);

    const nextTemplate: AllTemplates = {
      price: Object.fromEntries(
        Object.entries(templateForm.levelPrices).filter(
          ([_, value]) => value.trim() !== "",
        ),
      ),
      id: editingTemplate ? editingTemplate.id : Date.now().toString(),
      name: templateForm.name.trim() || "Nuevo template",
      description: templateForm.description.trim() || "Sin descripción.",
      levels: levels
        .filter((level) => templateForm.levels[level.name])
        .map((level) => level.name),
      ercModules: ercOptions
        .filter((option) => templateForm.erc[option.id])
        .map((option) => option.name),
      dprType: templateForm.dprType ?? "",
      linkedAreas: editingTemplate?.linkedAreas ?? [],
      status: editingTemplate?.status ?? "Borrador",
      version: editingTemplate?.version ?? "v1.0",
      updatedAt: new Intl.DateTimeFormat("es-MX", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    };

    try {
      const response = editingTemplate
        ? await editTemplate(nextTemplate)
        : await NewTemplate(nextTemplate);

      if (
        response &&
        typeof response === "object" &&
        "code" in response &&
        response.code !== "000"
      ) {
        throw new Error(
          (response as any).message || "No se pudo guardar la plantilla.",
        );
      }

      setTemplates((current) =>
        editingTemplate
          ? current.map((t) => (t.id === editingTemplate.id ? nextTemplate : t))
          : [nextTemplate, ...current],
      );

      toast.success(
        editingTemplate
          ? "Plantilla actualizada correctamente."
          : "Plantilla creada correctamente.",
        { onClose: () => setIsSavingTemplate(false) },
      );

      setCreateOpen(false);
      setEditingTemplateId(null);
      setTemplateForm(createTemplateForm(levels, ercOptions));
    } catch (error) {
      console.error("Error al guardar la plantilla:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al guardar la plantilla.",
        { onClose: () => setIsSavingTemplate(false) },
      );
    }
  };

  const openCreateArea = () => {
    setEditingAreaId(null);
    setAreaName("");
    setAreaActive(true);
    setAreaModalOpen(true);
  };

  const openEditArea = (area: AreaRow) => {
    setEditingAreaId(area.id);
    setAreaName(area.name);
    setAreaActive(area.isActive);
    setAreaModalOpen(true);
  };

  const saveArea = () => {
    if (!areaName.trim()) return;
    if (currentArea) {
      setAreas((current) =>
        current.map((area) =>
          area.id === currentArea.id
            ? { ...area, name: areaName.trim(), isActive: areaActive }
            : area,
        ),
      );
    } else {
      setAreas((current) => [
        ...current,
        {
          id: Date.now(),
          name: areaName.trim(),
          isActive: areaActive,
          createdAt: new Date().toISOString(),
          subareas: [],
        },
      ]);
    }
    setAreaModalOpen(false);
    setEditingAreaId(null);
    setAreaName("");
    setAreaActive(true);
  };

  const openCreateSubarea = (areaId: number) => {
    setSubareaAreaId(areaId);
    setEditingSubareaId(null);
    setSubareaName("");
    setSubareaActive(true);
    setSubareaModalOpen(true);
  };

  const openEditSubarea = (areaId: number, subareaId: number) => {
    const area = areas.find((item) => item.id === areaId);
    const subarea = area?.subareas.find((item) => item.id === subareaId);
    if (!area || !subarea) return;
    setSubareaAreaId(areaId);
    setEditingSubareaId(subareaId);
    setSubareaName(subarea.name);
    setSubareaActive(subarea.isActive);
    setSubareaModalOpen(true);
  };

  const saveSubarea = () => {
    if (!subareaAreaId || !subareaName.trim()) return;
    setAreas((current) =>
      current.map((area) => {
        if (area.id !== subareaAreaId) return area;
        if (editingSubareaId) {
          return {
            ...area,
            subareas: area.subareas.map((sub) =>
              sub.id === editingSubareaId
                ? { ...sub, name: subareaName.trim(), isActive: subareaActive }
                : sub,
            ),
          };
        }
        return {
          ...area,
          subareas: [
            ...area.subareas,
            {
              id: Date.now(),
              name: subareaName.trim(),
              isActive: subareaActive,
            },
          ],
        };
      }),
    );
    setSubareaModalOpen(false);
    setSubareaAreaId(null);
    setEditingSubareaId(null);
    setSubareaName("");
    setSubareaActive(true);
  };

  const { isMaster } = useIsMaster();
  const { session } = useAppState();
  const isUserMaster = MASTER_ORGANIZATIONS.includes(
    session.organization?.trim().toUpperCase(),
  );

  const title =
    isMaster === "MASTER" ? "Plantillas y áreas" : "Plantillas de procesos";

  //  useEffect(() => {
  //   console.log(isMaster);
  //  }, [isMaster]);

  const tabs = [
    { value: "procesos", label: "Plantilla de procesos" },
    {
      value: "areas",
      label:
        isMaster === "MASTER"
          ? "Empresas"
          : isMaster === "AREAS"
            ? "Sucursales"
            : "Áreas",
    },
  ];

  return (
    <PageShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Plantilla
          </h1>
          <p className="mt-1 text-muted-foreground">
            {isMaster === "MASTER"
              ? "Gestiona las plantillas de procesos y las empresas para asignar a los colaboradores."
              : isMaster === "AREAS"
                ? "Gestiona las plantillas de procesos y las sucursales para asignar a los colaboradores."
                : "Gestiona las plantillas de procesos y las áreas para asignar a los colaboradores."}
          </p>
        </div>

        <Tabs items={tabs} onChange={setTab} value={tab} />

        {/* ── Procesos tab ───────────────────────────────────────────────── */}
        {tab === "procesos" ? (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  Plantilla de procesos
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Paquetes preconfigurados de niveles de identidad para altas
                  rápidas
                </p>
              </div>
              <Button
                className="shadow-md transition-all hover:shadow-lg"
                data-testid="button-create-template"
                disabled={isLoading || isSavingTemplate || !isUserMaster}
                onClick={openCreateTemplate}
                size="lg"
                type="button"
                title={
                  !isUserMaster
                    ? "Solo organizaciones autorizadas pueden crear plantillas"
                    : undefined
                }
              >
                <Plus className="mr-2 h-4 w-4" />
                Crear Plantilla
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonTemplateCard key={i} />
                ))
              ) : templates.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center">
                  <FileText className="mb-3 h-12 w-12 text-slate-200" />
                  <p className="font-medium text-foreground">
                    Sin plantillas configuradas
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Crea tu primera plantilla para agilizar las altas.
                  </p>
                </div>
              ) : (
                templates.map((template) => {
                  const enabledLevels = getEnabledLevels(template, levels);
                  const enabledErc = getEnabledErc(template, ercOptions);
                  return (
                    <Card
                      key={template.id}
                      className="group overflow-hidden border-border/60 shadow-sm transition-all"
                      data-testid={`card-template-${template.id}`}
                    >
                      <div className="h-1.5 w-full bg-slate-200 transition-colors group-hover:bg-primary" />
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-start justify-between gap-2 font-display text-xl">
                          <span
                            data-testid={`text-template-name-${template.id}`}
                          >
                            {template.name}
                          </span>
                          <button
                            aria-label="Editar plantilla"
                            className={`rounded-md p-1.5 shrink-0 transition-colors ${isSavingTemplate || !isUserMaster
                              ? "text-slate-300 cursor-not-allowed"
                              : "text-slate-400 hover:bg-primary/10 hover:text-primary cursor-pointer"
                              }`}
                            data-testid={`button-edit-template-${template.id}`}
                            disabled={isSavingTemplate || !isUserMaster}
                            onClick={() => openEditTemplate(template)}
                            title={
                              !isUserMaster
                                ? "Solo organizaciones autorizadas pueden editar plantillas"
                                : isSavingTemplate
                                  ? "Espera a que se cierre la notificación para editar"
                                  : undefined
                            }
                            type="button"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                        </CardTitle>
                        <CardDescription>
                          {template.description || "Sin descripción."}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {enabledLevels.length === 0 &&
                          enabledErc.length === 0 ? (
                          <span className="text-xs italic text-muted-foreground">
                            Sin procesos configurados
                          </span>
                        ) : (
                          <div className="space-y-2">
                            {enabledLevels.length > 0 && (
                              <div>
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  Niveles
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {enabledLevels.map((level) => (
                                    <Badge
                                      key={level.id}
                                      className="bg-primary/10 text-xs text-primary"
                                    >
                                      {level.name}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                            {enabledErc.length > 0 && (
                              <div>
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                  ERC
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {enabledErc.map((label) => (
                                    <Badge
                                      key={label}
                                      className="bg-indigo-100 text-xs text-indigo-700"
                                      tone="neutral"
                                    >
                                      {label}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* ── Áreas tab ────────────────────────────────────────────────── */
          <div className="flex flex-col gap-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
                  <MapPin className="h-5 w-5 text-primary" />
                  {isMaster === "MASTER"
                    ? "Empresas"
                    : isMaster === "AREAS"
                      ? "Sucursales"
                      : "Áreas"}
                </h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {isMaster === "MASTER"
                    ? "Gestiona las empresas para asignar a los colaboradores."
                    : isMaster === "AREAS"
                      ? "Gestiona las sucursales para asignar a los colaboradores."
                      : "Gestiona las áreas para asignar a los colaboradores."}
                </p>
              </div>
              <Button
                className="shadow-md transition-all hover:shadow-lg"
                data-testid="button-add-area"
                onClick={openCreateArea}
                type="button"
              >
                <Plus className="mr-2 h-4 w-4" />
                {isMaster === "MASTER"
                  ? "Agregar Empresa"
                  : isMaster === "AREAS"
                    ? "Agregar Sucursal"
                    : "Agregar Área"}
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 bg-slate-50/80">
                    {/* expand col */}
                    <th className="w-10" />
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {isMaster === "MASTER"
                        ? "Nombre de la Empresa"
                        : isMaster === "AREAS"
                          ? "Nombre de la Sucursal"
                          : "Nombre del Área"}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Estatus
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Fecha de creación
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {isLoading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <SkeletonAreaRow key={i} />
                    ))
                  ) : areas.length === 0 ? (
                    <tr>
                      <td className="px-4 py-16 text-center" colSpan={5}>
                        <div className="flex flex-col items-center gap-3">
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                            <MapPin className="h-7 w-7 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">
                              Sin áreas configuradas
                            </p>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                              Agrega tu primera área para comenzar.
                            </p>
                          </div>
                          <Button
                            onClick={openCreateArea}
                            size="sm"
                            type="button"
                            variant="secondary"
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" />
                            Agregar Área
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    areas.flatMap((area) => {
                      const isExpanded = expandedAreaId === area.id;
                      const rows = [
                        <tr
                          key={area.id}
                          className={`group transition-colors ${isExpanded ? "bg-slate-50" : "hover:bg-slate-50/70"
                            }`}
                          data-testid={`row-area-${area.id}`}
                        >
                          {/* expand toggle */}
                          <td className="w-10 pl-3 pr-0 py-4">
                            <button
                              aria-label={
                                isExpanded
                                  ? "Colapsar subáreas"
                                  : "Ver subáreas"
                              }
                              className={`flex h-6 w-6 items-center justify-center rounded-md transition-colors ${isExpanded
                                ? "bg-primary/10 text-primary"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                                }`}
                              data-testid={`button-expand-area-${area.id}`}
                              onClick={() =>
                                setExpandedAreaId((current) =>
                                  current === area.id ? null : area.id,
                                )
                              }
                              type="button"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </td>

                          {/* name + subareas count */}
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col gap-0.5">
                              <span
                                className="font-semibold text-foreground"
                                data-testid={`text-area-name-${area.id}`}
                              >
                                {area.name}
                              </span>
                              {/* <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Layers className="h-3 w-3" />
                                {area.subareas.length === 0
                                  ? "Sin subáreas"
                                  : `${area.subareas.length} ${area.subareas.length === 1 ? "subárea" : "subáreas"}`}
                              </span> */}
                            </div>
                          </td>

                          {/* status */}
                          <td className="px-4 py-3.5">
                            {area.isActive ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Activa
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                Inactiva
                              </span>
                            )}
                          </td>

                          {/* date */}
                          <td className="px-4 py-3.5 text-sm text-muted-foreground">
                            {formatDate(area.createdAt)}
                          </td>

                          {/* actions */}
                          <td className="px-4 py-3.5 text-right">
                            <button
                              aria-label="Editar área"
                              className="inline-flex items-center gap-1.5 rounded-md border border-transparent px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-all hover:border-border hover:bg-white hover:text-foreground hover:shadow-sm"
                              data-testid={`button-edit-area-${area.id}`}
                              onClick={() => openEditArea(area)}
                              type="button"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Editar
                            </button>
                          </td>
                        </tr>,
                      ];

                      if (isExpanded) {
                        rows.push(
                          <tr
                            key={`${area.id}-subareas`}
                            className="bg-slate-50/80"
                          >
                            <td colSpan={5} className="px-0 py-0">
                              {/* inner panel */}
                              <div className="mx-4 mb-3 mt-1 rounded-lg border border-violet-100 bg-white shadow-sm">
                                {/* panel header */}
                                <div className="flex items-center justify-between border-b border-violet-100 px-4 py-2.5">
                                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600">
                                    <Layers className="h-3.5 w-3.5" />
                                    Subáreas de {area.name}
                                  </span>
                                  <button
                                    className="inline-flex items-center gap-1 rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-100"
                                    data-testid={`button-add-subarea-${area.id}`}
                                    onClick={() => openCreateSubarea(area.id)}
                                    type="button"
                                  >
                                    <Plus className="h-3 w-3" />
                                    Agregar
                                  </button>
                                </div>

                                {/* panel body */}
                                <div className="p-3">
                                  {area.subareas.length === 0 ? (
                                    <p className="py-2 text-center text-sm italic text-muted-foreground">
                                      Sin subáreas — agrega la primera.
                                    </p>
                                  ) : (
                                    <div className="flex flex-wrap gap-2">
                                      {area.subareas.map((subarea) => (
                                        <div
                                          key={subarea.id}
                                          className={`group/sub flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors ${subarea.isActive
                                            ? "border-violet-200 bg-violet-50/60 hover:bg-violet-50"
                                            : "border-slate-200 bg-slate-50 opacity-60"
                                            }`}
                                          data-testid={`badge-subarea-row-${subarea.id}`}
                                        >
                                          <span className="font-medium text-slate-700">
                                            {subarea.name}
                                          </span>
                                          {!subarea.isActive && (
                                            <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                                              Inactiva
                                            </span>
                                          )}
                                          <button
                                            aria-label="Editar subárea"
                                            className="ml-0.5 rounded p-0.5 text-slate-300 transition-colors hover:text-violet-600 group-hover/sub:text-slate-400"
                                            data-testid={`button-edit-subarea-${subarea.id}`}
                                            onClick={() =>
                                              openEditSubarea(
                                                area.id,
                                                subarea.id,
                                              )
                                            }
                                            type="button"
                                          >
                                            <Pencil className="h-3 w-3" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>,
                        );
                      }

                      return rows;
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <TemplateModal
        description={
          editingTemplate
            ? "Actualizar el nombre, descripción y procesos de esta plantilla."
            : "Define un nuevo template seleccionando los procesos que incluye."
        }
        form={templateForm}
        onChange={setTemplateForm}
        onClose={() => {
          setCreateOpen(false);
          setEditingTemplateId(null);
        }}
        onSave={saveTemplate}
        open={createOpen || !!editingTemplate}
        submitLabel={editingTemplate ? "Guardar Cambios" : "Guardar Plantilla"}
        title={editingTemplate ? "Editar Plantilla" : "Nueva Plantilla"}
        dprOptions={dprOptions}
        levels={levels}
        ercOptions={ercOptions}
        isSaving={isSavingTemplate}
      />

      <AreaModal
        areaName={areaName}
        description={
          currentArea
            ? "Modifica el nombre o estatus del área."
            : "Define una nueva área para asignación de colaboradores."
        }
        isActive={areaActive}
        isEdit={!!currentArea}
        onActiveChange={setAreaActive}
        onAreaNameChange={setAreaName}
        onClose={() => {
          setAreaModalOpen(false);
          setEditingAreaId(null);
        }}
        onSave={saveArea}
        open={areaModalOpen}
        title={currentArea ? "Editar Área" : "Agregar Área"}
      />

      <SubareaModal
        areaName={currentSubareaArea?.name ?? ""}
        isActive={subareaActive}
        isEdit={!!editingSubareaId}
        onActiveChange={setSubareaActive}
        onClose={() => {
          setSubareaModalOpen(false);
          setSubareaAreaId(null);
          setEditingSubareaId(null);
        }}
        onSave={saveSubarea}
        onSubareaNameChange={setSubareaName}
        open={subareaModalOpen}
        subareaName={subareaName}
      />
    </PageShell>
  );
}
