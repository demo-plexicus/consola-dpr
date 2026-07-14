import { useMemo, useState, useEffect } from "react";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Inbox,
  LayoutTemplate,
  MoreVertical,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  ScrollText,
  Trash2,
  XCircle,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { auditLogMock, credentialTemplatesMock, credentialsMock, printOrdersMock } from "@/mock/console-data";
import { evaluadosMock } from "../evaluados/Service/EvaluadosService";

type EligibleEvaluado = {
  id: number;
  fullName: string;
  ninOrCurp: string;
  internalId: string | null;
  status: string;
  n1bCompleted: boolean;
  credentialStatus: "NO_EMITTED" | "ISSUED" | "EXPIRED" | "DRAFT";
};

type CredTemplate = {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
  frontDesignJson: { backgroundColor: string };
  allowedFields: string[];
  securityOptions: {
    qrEnabled: boolean;
    barcodeEnabled: boolean;
    watermarkEnabled: boolean;
    internalFolioEnabled: boolean;
  };
  createdAt: string;
};

type CredInstance = {
  id: number;
  evaluadoId: number;
  templateId: number;
  credentialFolio: string;
  status: "GENERATED" | "DOWNLOADED";
  validFrom: string;
  validTo: string;
  generatedAt: string;
};

type PhysOrder = {
  id: number;
  orderFolio: string;
  templateId: number;
  templateName: string | null;
  status: "CREATED" | "IN_PRODUCTION" | "PRINTED" | "IN_DELIVERY" | "DELIVERED" | "REJECTED" | "REPRINT";
  itemsCount: number;
  createdAt: string;
  items: Array<{ id: number; evaluadoId: number; evaluadoName: string | null; status: "PENDING" | "PRINTED" | "DELIVERED" }>;
};

type AuditLog = {
  id: number;
  action: string;
  entityType: string;
  entityId: number;
  detail: string;
  createdAt: string;
};

const tabs = [
  { value: "colaboradores", label: "Colaboradores" },
  { value: "templates", label: "Plantillas" },
  { value: "fisica", label: "Emisión Física" },
  { value: "auditoria", label: "Auditoría" },
];

const AVAILABLE_FIELDS = [
  { key: "fullName", label: "Nombre completo" },
  { key: "curpOrNin", label: "CURP / NIN" },
  { key: "photo", label: "Fotografía del colaborador" },
  { key: "employeeNumber", label: "N° Empleado" },
  { key: "validFrom", label: "Válida desde" },
  { key: "validTo", label: "Válida hasta" },
  { key: "credentialFolio", label: "Folio" },
];

const PRESET_COLORS = ["#1e3a5f", "#0f4c75", "#1a1a2e", "#2d6a4f", "#6b2737", "#2c3e50", "#3a0ca3", "#7b2d8b"];

const CRED_STATUS_CFG: Record<string, { label: string; className: string }> = {
  NO_EMITTED: { label: "Sin credencial", className: "bg-slate-100 text-slate-600 border-slate-200" },
  ISSUED: { label: "Emitida", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  EXPIRED: { label: "Vencida", className: "bg-red-100 text-red-700 border-red-200" },
  DRAFT: { label: "Borrador", className: "bg-amber-100 text-amber-700 border-amber-200" },
};

const ORDER_STATUS_CFG: Record<PhysOrder["status"], { label: string; className: string }> = {
  CREATED: { label: "Creada", className: "bg-slate-100 text-slate-600 border-slate-200" },
  IN_PRODUCTION: { label: "En producción", className: "bg-blue-100 text-blue-700 border-blue-200" },
  PRINTED: { label: "Impresa", className: "bg-indigo-100 text-indigo-700 border-indigo-200" },
  IN_DELIVERY: { label: "En reparto", className: "bg-amber-100 text-amber-700 border-amber-200" },
  DELIVERED: { label: "Entregada", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  REJECTED: { label: "Rechazada", className: "bg-red-100 text-red-700 border-red-200" },
  REPRINT: { label: "Reimpresión", className: "bg-orange-100 text-orange-700 border-orange-200" },
};

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-MX", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function downloadTextFile(fileName: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function StatusBadge({ label, className }: { label: string; className: string }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${className}`}>{label}</span>;
}

function TabBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const meta: Record<string, { icon: typeof CreditCard; testId: string }> = {
    colaboradores: { icon: CreditCard, testId: "tab-colaboradores" },
    templates: { icon: LayoutTemplate, testId: "tab-templates" },
    fisica: { icon: Package, testId: "tab-fisica" },
    auditoria: { icon: ScrollText, testId: "tab-auditoria" },
  };

  return (
    <div className="inline-flex h-10 rounded-lg bg-muted/50 p-1">
      {tabs.map((tab) => {
        const Icon = meta[tab.value].icon;
        return (
          <button
            key={tab.value}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-all ${value === tab.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:bg-background/80 hover:text-foreground"}`}
            data-testid={meta[tab.value].testId}
            onClick={() => onChange(tab.value)}
            type="button"
          >
            <Icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

function buildEligibleEvaluados(data: any): EligibleEvaluado[] {
  const evaluados = Array.isArray(data) ? data : [];
  return evaluados.map((evaluado: any, index: number) => {
    const credential = credentialsMock.find((item) => item.evaluado === evaluado.fullName);
    const status: EligibleEvaluado["credentialStatus"] = credential
      ? credential.status === "Emitida"
        ? "ISSUED"
        : credential.status === "Revisión"
          ? "DRAFT"
          : "EXPIRED"
      : index === 3
        ? "EXPIRED"
        : "NO_EMITTED";

    return {
      id: evaluado.id,
      fullName: evaluado.fullName,
      ninOrCurp: evaluado.curp,
      internalId: evaluado.internalId,
      status: evaluado.status,
      n1bCompleted: evaluado.processLevels.includes("N1B"),
      credentialStatus: status,
    };
  });
}

function buildTemplates(): CredTemplate[] {
  return credentialTemplatesMock.map((template, index) => ({
    id: template.id,
    name: template.name,
    description: template.description,
    isActive: template.status === "Activa",
    frontDesignJson: { backgroundColor: template.color },
    allowedFields: index === 0 ? ["fullName", "curpOrNin", "photo", "validTo", "credentialFolio"] : ["fullName", "curpOrNin", "validFrom", "validTo"],
    securityOptions: {
      qrEnabled: true,
      barcodeEnabled: index !== 2,
      watermarkEnabled: index === 2,
      internalFolioEnabled: true,
    },
    createdAt: `2026-03-${String(10 + index).padStart(2, "0")}T10:00:00.000Z`,
  }));
}

function buildCredentialInstances(templates: CredTemplate[]): CredInstance[] {
  const mockEvaluados = buildEligibleEvaluados(evaluadosMock);
  return credentialsMock.map((credential, index) => {
    const evaluado = mockEvaluados.find((item) => item.fullName === credential.evaluado);
    const template = templates.find((item) => item.name === credential.template) ?? templates[0];
    return {
      id: credential.id,
      evaluadoId: evaluado?.id ?? 0,
      templateId: template?.id ?? templates[0].id,
      credentialFolio: credential.folio,
      status: index === 0 ? "DOWNLOADED" : "GENERATED",
      validFrom: `2026-03-${String(1 + index).padStart(2, "0")}`,
      validTo: credential.validTo,
      generatedAt: `2026-03-${String(3 + index).padStart(2, "0")}T09:00:00.000Z`,
    };
  });
}

function buildOrders(): PhysOrder[] {
  const mockEvaluados = buildEligibleEvaluados(Array.isArray(evaluadosMock) ? evaluadosMock : []);
  return printOrdersMock.map((order, index) => ({
    id: order.id,
    orderFolio: order.folio,
    templateId: credentialTemplatesMock.find((template) => template.name === order.template)?.id ?? 501,
    templateName: order.template,
    status: order.status === "En producción" ? "IN_PRODUCTION" : "DELIVERED",
    itemsCount: order.items,
    createdAt: `2026-03-${String(6 + index).padStart(2, "0")}T11:30:00.000Z`,
    items: mockEvaluados.slice(index * 2, index * 2 + Math.min(4, order.items)).map((evaluado: EligibleEvaluado, itemIndex: number) => ({
      id: order.id * 10 + itemIndex,
      evaluadoId: evaluado.id,
      evaluadoName: evaluado.fullName,
      status: order.status === "Entregada" ? "DELIVERED" : itemIndex < 2 ? "PRINTED" : "PENDING",
    })),
  }));
}

function buildAuditLogs(): AuditLog[] {
  return auditLogMock.map((log) => ({
    id: log.id,
    action:
      log.action === "Plantilla actualizada"
        ? "TEMPLATE_UPDATED"
        : log.action === "Orden física generada"
          ? "PHYSICAL_ORDER_CREATED"
          : "CREDENTIAL_GENERATED",
    entityType: log.entity,
    entityId: log.id,
    detail: `${log.action} · ${log.author}`,
    createdAt: log.timestamp.includes("Hoy") ? "2026-03-19T09:12:00.000Z" : "2026-03-18T18:15:00.000Z",
  }));
}

function GenerateCredentialModal({
  open,
  onClose,
  evaluadoIds,
  evaluadoNames,
  templates,
  onGenerate,
}: {
  open: boolean;
  onClose: () => void;
  evaluadoIds: number[];
  evaluadoNames: string[];
  templates: CredTemplate[];
  onGenerate: (payload: { evaluadoIds: number[]; templateId: number; validFrom: string; validTo: string }) => void;
}) {
  const [templateId, setTemplateId] = useState("");
  const [validFrom, setValidFrom] = useState(new Date().toISOString().slice(0, 10));
  const [validTo, setValidTo] = useState(new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10));

  return (
    <ModalFrame
      description={evaluadoIds.length === 1 ? evaluadoNames[0] : `${evaluadoIds.length} colaboradores seleccionados`}
      maxWidthClassName="max-w-md"
      onClose={onClose}
      open={open}
      title={`Generar Credencial${evaluadoIds.length > 1 ? "es" : ""}`}
    >
      <div className="space-y-4 py-2">
        <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
          {evaluadoIds.length === 1 ? evaluadoNames[0] : `${evaluadoIds.length} colaboradores seleccionados`}
        </div>
        <div className="space-y-1.5">
          <Label>Plantilla</Label>
          <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" data-testid="select-template" onChange={(event) => setTemplateId(event.target.value)} value={templateId}>
            <option value="">Seleccionar plantilla...</option>
            {templates.filter((template) => template.isActive).map((template) => (
              <option key={template.id} value={String(template.id)}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Válida desde</Label>
            <Input data-testid="input-valid-from" onChange={(event) => setValidFrom(event.target.value)} type="date" value={validFrom} />
          </div>
          <div className="space-y-1.5">
            <Label>Válida hasta</Label>
            <Input data-testid="input-valid-to" onChange={(event) => setValidTo(event.target.value)} type="date" value={validTo} />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancelar
          </Button>
          <Button
            data-testid="btn-confirm-generate"
            disabled={!templateId}
            onClick={() => onGenerate({ evaluadoIds, templateId: Number(templateId), validFrom, validTo })}
            type="button"
          >
            Generar
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

function TemplateModal({
  open,
  onClose,
  editing,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  editing: CredTemplate | null;
  onSave: (template: Omit<CredTemplate, "id" | "createdAt"> & { id?: number }) => void;
}) {
  const isEdit = !!editing;
  const [name, setName] = useState(editing?.name ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [bgColor, setBgColor] = useState(editing?.frontDesignJson.backgroundColor ?? "#1e3a5f");
  const [fields, setFields] = useState<string[]>(editing?.allowedFields ?? ["fullName", "curpOrNin", "validTo"]);
  const [qrEnabled, setQrEnabled] = useState(editing?.securityOptions.qrEnabled ?? false);
  const [barcodeEnabled, setBarcodeEnabled] = useState(editing?.securityOptions.barcodeEnabled ?? false);
  const [watermarkEnabled, setWatermarkEnabled] = useState(editing?.securityOptions.watermarkEnabled ?? false);
  const [folioEnabled, setFolioEnabled] = useState(editing?.securityOptions.internalFolioEnabled ?? true);
  const [isActive, setIsActive] = useState(editing?.isActive ?? true);

  const toggleField = (key: string) => setFields((current) => (current.includes(key) ? current.filter((item) => item !== key) : [...current, key]));

  return (
    <ModalFrame maxWidthClassName="max-w-lg" onClose={onClose} open={open} title={isEdit ? "Editar plantilla" : "Nueva plantilla"}>
      <div className="space-y-5 py-2">
        <div className="space-y-1.5">
          <Label>Nombre *</Label>
          <Input data-testid="input-template-name" onChange={(event) => setName(event.target.value)} placeholder="Ej. Credencial Estándar" value={name} />
        </div>
        <div className="space-y-1.5">
          <Label>Descripción</Label>
          <Textarea onChange={(event) => setDescription(event.target.value)} placeholder="Descripción opcional…" rows={2} value={description} />
        </div>
        <div className="space-y-2">
          <Label>Color de fondo</Label>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                aria-label={color}
                className={`h-8 w-8 rounded-md border-2 transition-all ${bgColor === color ? "scale-110 border-primary" : "border-transparent"}`}
                onClick={() => setBgColor(color)}
                style={{ backgroundColor: color }}
                type="button"
              />
            ))}
            <input className="h-8 w-8 cursor-pointer rounded-md border border-border" onChange={(event) => setBgColor(event.target.value)} title="Color personalizado" type="color" value={bgColor} />
          </div>
          <div className="flex h-12 items-center justify-center rounded-lg text-sm font-semibold text-white shadow-inner" style={{ backgroundColor: bgColor }}>
            Vista previa — {name || "Nombre de la plantilla"}
          </div>
        </div>
        <div className="space-y-2">
          <Label>Campos a mostrar</Label>
          <div className="grid grid-cols-2 gap-2">
            {AVAILABLE_FIELDS.map((field) => (
              <label key={field.key} className="flex cursor-pointer items-center gap-2 text-sm">
                <input checked={fields.includes(field.key)} data-testid={`chk-field-${field.key}`} onChange={() => toggleField(field.key)} type="checkbox" />
                {field.label}
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <Label>Opciones de seguridad</Label>
          {[
            { key: "qr", label: "Código QR", value: qrEnabled, set: setQrEnabled },
            { key: "barcode", label: "Código de barras", value: barcodeEnabled, set: setBarcodeEnabled },
            { key: "watermark", label: "Marca de agua", value: watermarkEnabled, set: setWatermarkEnabled },
            { key: "folio", label: "Folio interno", value: folioEnabled, set: setFolioEnabled },
          ].map((option) => (
            <div key={option.key} className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2">
              <span className="text-sm">{option.label}</span>
              <input checked={option.value} data-testid={`switch-${option.key}`} onChange={(event) => option.set(event.target.checked)} type="checkbox" />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2">
          <span className="text-sm font-medium">Plantilla activa</span>
          <input checked={isActive} data-testid="switch-is-active" onChange={(event) => setIsActive(event.target.checked)} type="checkbox" />
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancelar
          </Button>
          <Button
            data-testid="btn-save-template"
            disabled={!name.trim()}
            onClick={() =>
              onSave({
                id: editing?.id,
                name: name.trim(),
                description: description.trim() || null,
                isActive,
                frontDesignJson: { backgroundColor: bgColor },
                allowedFields: fields,
                securityOptions: {
                  qrEnabled,
                  barcodeEnabled,
                  watermarkEnabled,
                  internalFolioEnabled: folioEnabled,
                },
              })
            }
            type="button"
          >
            Guardar
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

function NewOrderModal({
  open,
  onClose,
  templates,
  evaluados,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  templates: CredTemplate[];
  evaluados: EligibleEvaluado[];
  onCreate: (payload: { templateId: number; evaluadoIds: number[]; recipientName: string; address: string; notes: string }) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [templateId, setTemplateId] = useState("");
  const [selectedEvaluadoIds, setSelectedEvaluadoIds] = useState<number[]>([]);
  const [recipientName, setRecipientName] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const toggleEvaluado = (id: number) => setSelectedEvaluadoIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <ModalFrame maxWidthClassName="max-w-lg" onClose={onClose} open={open} title={`Nueva Orden de Emisión Física — Paso ${step}/3`}>
      {step === 1 ? (
        <div className="space-y-4 py-2">
          <Label>Plantilla de credencial *</Label>
          <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" data-testid="select-order-template" onChange={(event) => setTemplateId(event.target.value)} value={templateId}>
            <option value="">Seleccionar plantilla…</option>
            {templates.filter((template) => template.isActive).map((template) => (
              <option key={template.id} value={String(template.id)}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-3 py-2">
          <Label>Seleccionar colaboradores ({selectedEvaluadoIds.length} seleccionados)</Label>
          <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
            {evaluados.map((evaluado) => (
              <label key={evaluado.id} className="flex cursor-pointer items-center gap-3 border-b border-border/40 px-3 py-2 hover:bg-muted/30 last:border-0">
                <input checked={selectedEvaluadoIds.includes(evaluado.id)} onChange={() => toggleEvaluado(evaluado.id)} type="checkbox" />
                <div>
                  <p className="text-sm font-medium">{evaluado.fullName}</p>
                  <p className="text-xs text-muted-foreground">{evaluado.ninOrCurp}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">Información de entrega (opcional)</p>
          <div className="space-y-1.5">
            <Label>Destinatario</Label>
            <Input onChange={(event) => setRecipientName(event.target.value)} placeholder="Nombre del receptor" value={recipientName} />
          </div>
          <div className="space-y-1.5">
            <Label>Dirección</Label>
            <Input onChange={(event) => setAddress(event.target.value)} placeholder="Dirección de entrega" value={address} />
          </div>
          <div className="space-y-1.5">
            <Label>Notas</Label>
            <Textarea onChange={(event) => setNotes(event.target.value)} placeholder="Notas adicionales…" rows={2} value={notes} />
          </div>
          <div className="rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-sm">
            <span className="font-medium">{selectedEvaluadoIds.length}</span> colaboradores · Plantilla:{" "}
            <span className="font-medium">{templates.find((template) => template.id === Number(templateId))?.name}</span>
          </div>
        </div>
      ) : null}

      <div className="flex justify-end gap-2">
        {step > 1 ? (
          <Button onClick={() => setStep((current) => (current - 1) as 1 | 2 | 3)} type="button" variant="secondary">
            Atrás
          </Button>
        ) : null}
        <Button onClick={onClose} type="button" variant="secondary">
          Cancelar
        </Button>
        {step < 3 ? (
          <Button
            data-testid="btn-next-step"
            disabled={(step === 1 && !templateId) || (step === 2 && !selectedEvaluadoIds.length)}
            onClick={() => setStep((current) => (current + 1) as 1 | 2 | 3)}
            type="button"
          >
            Siguiente
          </Button>
        ) : (
          <Button
            data-testid="btn-confirm-order"
            onClick={() => onCreate({ templateId: Number(templateId), evaluadoIds: selectedEvaluadoIds, recipientName, address, notes })}
            type="button"
          >
            Crear orden
          </Button>
        )}
      </div>
    </ModalFrame>
  );
}

export function CredentialingPage() {
  const [activeTab, setActiveTab] = useState("colaboradores");

  const [templates, setTemplates] = useState<CredTemplate[]>(buildTemplates());
  const [eligibleEvaluados] = useState<EligibleEvaluado[]>(buildEligibleEvaluados(evaluadosMock));
  const [credentialInstances, setCredentialInstances] = useState<CredInstance[]>(() => buildCredentialInstances(buildTemplates()));
  const [orders, setOrders] = useState<PhysOrder[]>(buildOrders());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(buildAuditLogs());

  const [search, setSearch] = useState("");
  const [filterCredStatus, setFilterCredStatus] = useState("all");
  const [filterN1B, setFilterN1B] = useState("all");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [generateFor, setGenerateFor] = useState<number[]>([]);
  const [historyFor, setHistoryFor] = useState<EligibleEvaluado | null>(null);
  const [openEvaluadoMenuId, setOpenEvaluadoMenuId] = useState<number | null>(null);

  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<CredTemplate | null>(null);
  const [deleteTemplate, setDeleteTemplate] = useState<CredTemplate | null>(null);

  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [openOrderMenuId, setOpenOrderMenuId] = useState<number | null>(null);

  const filteredEvaluados = useMemo(
    () =>
      eligibleEvaluados.filter((evaluado) => {
        const matchSearch =
          !search ||
          evaluado.fullName.toLowerCase().includes(search.toLowerCase()) ||
          evaluado.ninOrCurp.toLowerCase().includes(search.toLowerCase());
        const matchCred = filterCredStatus === "all" || evaluado.credentialStatus === filterCredStatus;
        const matchN1B = filterN1B === "all" || (filterN1B === "yes" ? evaluado.n1bCompleted : !evaluado.n1bCompleted);
        return matchSearch && matchCred && matchN1B;
      }),
    [eligibleEvaluados, filterCredStatus, filterN1B, search],
  );

  const generateNames = eligibleEvaluados.filter((evaluado) => generateFor.includes(evaluado.id)).map((evaluado) => evaluado.fullName);

  const historyInstances = useMemo(
    () => credentialInstances.filter((instance) => instance.evaluadoId === historyFor?.id),
    [credentialInstances, historyFor],
  );

  const toggleSelect = (id: number) => setSelectedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const toggleAll = () => setSelectedIds((current) => (current.length === filteredEvaluados.length ? [] : filteredEvaluados.map((evaluado) => evaluado.id)));

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
            <CreditCard className="h-6 w-6 text-primary" />
            Credencialización
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Gestión de credenciales digitales y físicas</p>
        </div>

        <TabBar onChange={setActiveTab} value={activeTab} />

        {activeTab === "colaboradores" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="min-w-48 flex-1">
                <Input className="h-9" data-testid="input-search-evaluados" onChange={(event) => setSearch(event.target.value)} placeholder="" value={search} />
              </div>
              <select className="h-9 w-48 rounded-md border border-input bg-background px-3 text-sm" data-testid="filter-cred-status" onChange={(event) => setFilterCredStatus(event.target.value)} value={filterCredStatus}>
                <option value="all">Todas las credenciales</option>
                <option value="NO_EMITTED">Sin credencial</option>
                <option value="ISSUED">Emitida</option>
                <option value="EXPIRED">Vencida</option>
              </select>
              <select className="h-9 w-44 rounded-md border border-input bg-background px-3 text-sm" data-testid="filter-n1b" onChange={(event) => setFilterN1B(event.target.value)} value={filterN1B}>
                <option value="all">Todos</option>
                <option value="yes">N1B completado</option>
                <option value="no">N1B pendiente</option>
              </select>
              {selectedIds.length > 0 ? (
                <Button className="h-9 gap-1.5" data-testid="btn-bulk-generate" onClick={() => setGenerateFor(selectedIds)} size="sm" type="button">
                  <Download className="h-3.5 w-3.5" />
                  Generar masiva ({selectedIds.length})
                </Button>
              ) : null}
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/30">
                    <th className="w-10 px-4 py-3 text-left">
                      <input checked={selectedIds.length === filteredEvaluados.length && filteredEvaluados.length > 0} data-testid="chk-select-all" onChange={toggleAll} type="checkbox" />
                    </th>
                    <th className="px-4 py-3 text-left">Nombre</th>
                    <th className="px-4 py-3 text-left">CURP / NIN</th>
                    <th className="px-4 py-3 text-left">N° Empleado</th>
                    <th className="px-4 py-3 text-left">N1B</th>
                    <th className="px-4 py-3 text-left">Credencial</th>
                    <th className="w-10 px-4 py-3 text-left" />
                  </tr>
                </thead>
                <tbody>
                  {!filteredEvaluados.length ? (
                    <tr>
                      <td className="py-12 text-center text-sm text-muted-foreground" colSpan={7}>
                        <Inbox className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                        No se encontraron colaboradores
                      </td>
                    </tr>
                  ) : (
                    filteredEvaluados.map((evaluado) => (
                      <tr key={evaluado.id} className="border-t border-border/40" data-testid={`row-evaluado-${evaluado.id}`}>
                        <td className="px-4 py-3">
                          <input checked={selectedIds.includes(evaluado.id)} data-testid={`chk-select-${evaluado.id}`} onChange={() => toggleSelect(evaluado.id)} type="checkbox" />
                        </td>
                        <td className="px-4 py-3 text-sm font-medium">{evaluado.fullName}</td>
                        <td className="px-4 py-3 font-mono text-sm text-muted-foreground">{evaluado.ninOrCurp}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{evaluado.internalId ?? "—"}</td>
                        <td className="px-4 py-3">
                          {evaluado.n1bCompleted ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Completado
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                              <RefreshCw className="h-3.5 w-3.5" />
                              Pendiente
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge {...CRED_STATUS_CFG[evaluado.credentialStatus]} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="relative flex justify-end">
                            <button
                              aria-label="Acciones"
                              className="rounded border border-border p-1.5 transition-colors hover:bg-muted"
                              data-testid={`menu-evaluado-${evaluado.id}`}
                              onClick={() => setOpenEvaluadoMenuId((current) => (current === evaluado.id ? null : evaluado.id))}
                              type="button"
                            >
                              <MoreVertical className="h-4 w-4 text-muted-foreground" />
                            </button>
                            {openEvaluadoMenuId === evaluado.id ? (
                              <div className="absolute right-0 top-9 z-10 w-48 rounded-lg border border-border bg-background p-1 shadow-lg">
                                <button
                                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  data-testid={`action-generate-${evaluado.id}`}
                                  onClick={() => {
                                    setGenerateFor([evaluado.id]);
                                    setOpenEvaluadoMenuId(null);
                                  }}
                                  type="button"
                                >
                                  <CreditCard className="h-4 w-4 text-primary" />
                                  Generar credencial
                                </button>
                                <button
                                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                  data-testid={`action-history-${evaluado.id}`}
                                  onClick={() => {
                                    setHistoryFor(evaluado);
                                    setOpenEvaluadoMenuId(null);
                                  }}
                                  type="button"
                                >
                                  <ScrollText className="h-4 w-4 text-muted-foreground" />
                                  Ver historial
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTab === "templates" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {templates.length} plantilla{templates.length !== 1 ? "s" : ""} disponible{templates.length !== 1 ? "s" : ""}
              </p>
              <Button
                className="gap-1.5"
                data-testid="btn-new-template"
                onClick={() => {
                  setEditingTemplate(null);
                  setTemplateModalOpen(true);
                }}
                size="sm"
                type="button"
              >
                <Plus className="h-3.5 w-3.5" />
                Nueva plantilla
              </Button>
            </div>

            {!templates.length ? (
              <div className="rounded-xl border border-dashed border-border py-16 text-center">
                <LayoutTemplate className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="mb-1 text-sm font-medium text-muted-foreground">Sin plantillas</p>
                <p className="mb-4 text-xs text-muted-foreground">Crea tu primera plantilla de credencial</p>
                <Button data-testid="btn-first-template" onClick={() => setTemplateModalOpen(true)} size="sm" type="button">
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Crear plantilla
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {templates.map((template) => (
                  <div key={template.id} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm" data-testid={`card-template-${template.id}`}>
                    <div className="flex h-24 flex-col justify-between p-4" style={{ backgroundColor: template.frontDesignJson.backgroundColor }}>
                      <div className="flex items-start justify-between">
                        <span className="text-[10px] font-semibold text-white/80">CREDENCIAL DE IDENTIFICACIÓN</span>
                        {template.isActive ? (
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Activa</span>
                        ) : (
                          <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/50">Inactiva</span>
                        )}
                      </div>
                      <div>
                        <div className="mb-1 h-2 w-3/4 rounded bg-white/30" />
                        <div className="h-1.5 w-1/2 rounded bg-white/20" />
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="mb-0.5 text-sm font-semibold text-foreground">{template.name}</p>
                      {template.description ? <p className="mb-2 line-clamp-2 text-xs text-muted-foreground">{template.description}</p> : null}
                      <div className="mb-3 flex flex-wrap gap-1">
                        {template.securityOptions.qrEnabled ? <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">QR</span> : null}
                        {template.securityOptions.barcodeEnabled ? <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">Barcode</span> : null}
                        {template.securityOptions.watermarkEnabled ? <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">Marca de agua</span> : null}
                        {template.securityOptions.internalFolioEnabled ? <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] text-primary">Folio</span> : null}
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{template.allowedFields.length} campos</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          className="h-7 flex-1 gap-1 text-xs"
                          data-testid={`btn-edit-template-${template.id}`}
                          onClick={() => {
                            setEditingTemplate(template);
                            setTemplateModalOpen(true);
                          }}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          <Pencil className="h-3 w-3" />
                          Editar
                        </Button>
                        <button
                          className="rounded border border-border p-1.5 transition-colors hover:bg-muted"
                          data-testid={`btn-dup-template-${template.id}`}
                          onClick={() =>
                            setTemplates((current) => [
                              ...current,
                              {
                                ...template,
                                id: Date.now(),
                                name: `${template.name} (copia)`,
                                isActive: false,
                              },
                            ])
                          }
                          title="Duplicar"
                          type="button"
                        >
                          <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button
                          className="rounded border border-border p-1.5 transition-colors hover:border-destructive/30 hover:bg-destructive/10"
                          data-testid={`btn-del-template-${template.id}`}
                          onClick={() => setDeleteTemplate(template)}
                          title="Eliminar"
                          type="button"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeTab === "fisica" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {orders.length} orden{orders.length !== 1 ? "es" : ""}
              </p>
              <Button className="gap-1.5" data-testid="btn-new-order" onClick={() => setNewOrderOpen(true)} size="sm" type="button">
                <Plus className="h-3.5 w-3.5" />
                Nueva orden
              </Button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/30">
                    <th className="px-4 py-3 text-left">Folio</th>
                    <th className="px-4 py-3 text-left">Plantilla</th>
                    <th className="px-4 py-3 text-left">Colaboradores</th>
                    <th className="px-4 py-3 text-left">Estado</th>
                    <th className="px-4 py-3 text-left">Creada</th>
                    <th className="w-10 px-4 py-3 text-left" />
                  </tr>
                </thead>
                <tbody>
                  {!orders.length ? (
                    <tr>
                      <td className="py-12 text-center text-sm text-muted-foreground" colSpan={6}>
                        <Package className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                        Sin órdenes de emisión
                      </td>
                    </tr>
                  ) : (
                    orders.flatMap((order) => {
                      const rows = [
                        <tr
                          key={order.id}
                          className="cursor-pointer border-t border-border/40"
                          data-testid={`row-order-${order.id}`}
                          onClick={() => setExpandedOrderId((current) => (current === order.id ? null : order.id))}
                        >
                          <td className="px-4 py-3 font-mono text-sm font-medium">{order.orderFolio}</td>
                          <td className="px-4 py-3 text-sm">{order.templateName ?? "—"}</td>
                          <td className="px-4 py-3 text-sm">{order.itemsCount}</td>
                          <td className="px-4 py-3">
                            <StatusBadge {...ORDER_STATUS_CFG[order.status]} />
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{fmtDate(order.createdAt)}</td>
                          <td className="px-4 py-3">
                            <div className="relative flex justify-end">
                              <button
                                className="rounded border border-border p-1.5 transition-colors hover:bg-muted"
                                data-testid={`menu-order-${order.id}`}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setOpenOrderMenuId((current) => (current === order.id ? null : order.id));
                                }}
                                type="button"
                              >
                                <MoreVertical className="h-4 w-4 text-muted-foreground" />
                              </button>
                              {openOrderMenuId === order.id ? (
                                <div className="absolute right-0 top-9 z-10 w-48 rounded-lg border border-border bg-background p-1 shadow-lg">
                                  {(Object.keys(ORDER_STATUS_CFG) as PhysOrder["status"][])
                                    .filter((status) => status !== order.status)
                                    .map((status) => (
                                      <button
                                        key={status}
                                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                                        data-testid={`status-${order.id}-${status}`}
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          setOrders((current) => current.map((item) => (item.id === order.id ? { ...item, status } : item)));
                                          setAuditLogs((current) => [
                                            {
                                              id: Date.now(),
                                              action: "PHYSICAL_ORDER_STATUS_CHANGED",
                                              entityType: "Impresión",
                                              entityId: order.id,
                                              detail: `Orden ${order.orderFolio} → ${ORDER_STATUS_CFG[status].label}`,
                                              createdAt: new Date().toISOString(),
                                            },
                                            ...current,
                                          ]);
                                          setOpenOrderMenuId(null);
                                        }}
                                        type="button"
                                      >
                                        <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
                                        {ORDER_STATUS_CFG[status].label}
                                      </button>
                                    ))}
                                </div>
                              ) : null}
                            </div>
                          </td>
                        </tr>,
                      ];

                      if (expandedOrderId === order.id) {
                        rows.push(
                          <tr key={`expanded-${order.id}`}>
                            <td className="bg-muted/20 px-6 py-3" colSpan={6}>
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Colaboradores en esta orden</p>
                              <div className="space-y-1">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between text-sm">
                                    <span>{item.evaluadoName ?? `ID ${item.evaluadoId}`}</span>
                                    <StatusBadge
                                      className={
                                        item.status === "DELIVERED"
                                          ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                          : item.status === "PRINTED"
                                            ? "bg-blue-100 text-blue-700 border-blue-200"
                                            : "bg-slate-100 text-slate-600 border-slate-200"
                                      }
                                      label={item.status === "DELIVERED" ? "Entregado" : item.status === "PRINTED" ? "Impreso" : "Pendiente"}
                                    />
                                  </div>
                                ))}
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
        ) : null}

        {activeTab === "auditoria" ? (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30">
                  <th className="px-4 py-3 text-left">Fecha</th>
                  <th className="px-4 py-3 text-left">Acción</th>
                  <th className="px-4 py-3 text-left">Entidad</th>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {!auditLogs.length ? (
                  <tr>
                    <td className="py-12 text-center text-sm text-muted-foreground" colSpan={5}>
                      <ScrollText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                      Sin procesos de auditoría
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="border-t border-border/40" data-testid={`row-audit-${log.id}`}>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">{fmtDate(log.createdAt)}</td>
                      <td className="px-4 py-3 text-sm font-medium">{log.action}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{log.entityType}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{log.entityId}</td>
                      <td className="max-w-xs truncate px-4 py-3 text-xs text-muted-foreground">{log.detail}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {generateFor.length > 0 ? (
        <GenerateCredentialModal
          evaluadoIds={generateFor}
          evaluadoNames={generateNames}
          onClose={() => setGenerateFor([])}
          onGenerate={({ evaluadoIds, templateId, validFrom, validTo }) => {
            const template = templates.find((item) => item.id === templateId);
            const newInstances = evaluadoIds.map((evaluadoId, index) => ({
              id: Date.now() + index,
              evaluadoId,
              templateId,
              credentialFolio: `CRD-2026-${String(credentialInstances.length + index + 1).padStart(3, "0")}`,
              status: "GENERATED" as const,
              validFrom,
              validTo,
              generatedAt: new Date().toISOString(),
            }));

            setCredentialInstances((current) => [...newInstances, ...current]);
            setAuditLogs((current) => [
              {
                id: Date.now(),
                action: "CREDENTIAL_GENERATED",
                entityType: template?.name ?? "Credencial",
                entityId: newInstances[0]?.id ?? 0,
                detail: `${evaluadoIds.length} credencial(es) generada(s)`,
                createdAt: new Date().toISOString(),
              },
              ...current,
            ]);
            setGenerateFor([]);
          }}
          open={true}
          templates={templates}
        />
      ) : null}

      {historyFor ? (
        <ModalFrame maxWidthClassName="max-w-lg" onClose={() => setHistoryFor(null)} open={true} title={`Historial de credenciales — ${historyFor.fullName}`}>
          <div className="space-y-2 py-2">
            {!historyInstances.length ? (
              <div className="py-8 text-center text-sm text-muted-foreground">Sin credenciales emitidas</div>
            ) : (
              historyInstances.map((instance) => (
                <div key={instance.id} className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3">
                  <div>
                    <p className="font-mono text-sm font-medium">{instance.credentialFolio}</p>
                    <p className="text-xs text-muted-foreground">
                      Generada: {fmtDate(instance.generatedAt)} · Vence: {fmtDate(instance.validTo)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      className={instance.status === "DOWNLOADED" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-blue-100 text-blue-700 border-blue-200"}
                      label={instance.status === "DOWNLOADED" ? "Descargada" : "Generada"}
                    />
                    <Button
                      className="h-7 gap-1 text-xs"
                      data-testid={`btn-dl-cred-${instance.id}`}
                      onClick={() => {
                        setCredentialInstances((current) =>
                          current.map((item) => (item.id === instance.id ? { ...item, status: "DOWNLOADED" } : item)),
                        );
                        setAuditLogs((current) => [
                          {
                            id: Date.now(),
                            action: "CREDENTIAL_DOWNLOADED",
                            entityType: "Credencial",
                            entityId: instance.id,
                            detail: `Descarga de ${instance.credentialFolio}`,
                            createdAt: new Date().toISOString(),
                          },
                          ...current,
                        ]);
                        downloadTextFile(`${instance.credentialFolio}.pdf.txt`, `${instance.credentialFolio}\nVálida hasta: ${instance.validTo}`);
                      }}
                      size="sm"
                      type="button"
                      variant="secondary"
                    >
                      <Download className="h-3 w-3" />
                      PDF
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </ModalFrame>
      ) : null}

      {templateModalOpen ? (
        <TemplateModal
          editing={editingTemplate}
          onClose={() => {
            setTemplateModalOpen(false);
            setEditingTemplate(null);
          }}
          onSave={(template) => {
            if (template.id) {
              setTemplates((current) =>
                current.map((item) =>
                  item.id === template.id
                    ? {
                        ...item,
                        ...template,
                        description: template.description,
                        isActive: template.isActive,
                        frontDesignJson: template.frontDesignJson,
                        allowedFields: template.allowedFields,
                        securityOptions: template.securityOptions,
                      }
                    : item,
                ),
              );
            } else {
              setTemplates((current) => [
                ...current,
                {
                  id: Date.now(),
                  createdAt: new Date().toISOString(),
                  ...template,
                },
              ]);
            }
            setTemplateModalOpen(false);
            setEditingTemplate(null);
          }}
          open={true}
        />
      ) : null}

      {deleteTemplate ? (
        <ModalFrame onClose={() => setDeleteTemplate(null)} open={true} title="Eliminar plantilla">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              ¿Confirmas la eliminación de <strong>{deleteTemplate.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setDeleteTemplate(null)} type="button" variant="secondary">
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  setTemplates((current) => current.filter((item) => item.id !== deleteTemplate.id));
                  setDeleteTemplate(null);
                }}
                type="button"
                variant="destructive"
              >
                Eliminar
              </Button>
            </div>
          </div>
        </ModalFrame>
      ) : null}

      {newOrderOpen ? (
        <NewOrderModal
          evaluados={eligibleEvaluados}
          onClose={() => setNewOrderOpen(false)}
          onCreate={({ templateId, evaluadoIds }) => {
            const template = templates.find((item) => item.id === templateId);
            const nextOrder: PhysOrder = {
              id: Date.now(),
              orderFolio: `ORD-IMP-${String(orders.length + 2403)}`,
              templateId,
              templateName: template?.name ?? null,
              status: "CREATED",
              itemsCount: evaluadoIds.length,
              createdAt: new Date().toISOString(),
              items: evaluadoIds.map((evaluadoId, index) => ({
                id: Date.now() + index,
                evaluadoId,
                evaluadoName: eligibleEvaluados.find((item) => item.id === evaluadoId)?.fullName ?? null,
                status: "PENDING",
              })),
            };
            setOrders((current) => [nextOrder, ...current]);
            setAuditLogs((current) => [
              {
                id: Date.now(),
                action: "PHYSICAL_ORDER_CREATED",
                entityType: "Impresión",
                entityId: nextOrder.id,
                detail: `${nextOrder.itemsCount} colaborador(es) en la orden`,
                createdAt: new Date().toISOString(),
              },
              ...current,
            ]);
            setNewOrderOpen(false);
          }}
          open={true}
          templates={templates}
        />
      ) : null}
    </PageShell>
  );
}
