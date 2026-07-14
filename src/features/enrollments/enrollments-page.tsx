import { useEffect, useMemo, useState } from "react";
import { BarChart2, Calendar, ChevronLeft, ExternalLink, FileText, Search, Settings2, Shield, ShieldCheck, X } from "lucide-react";
import { type EnrollmentRecord, enrollmentsMock } from "@/mock/console-data";
import { evaluadosMock } from "@/features/evaluados/Service/EvaluadosService";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { navigate } from "@/hooks/use-pathname";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { GetAllRequest,  listUser } from "@/interfaces/GetAllRequest.interface";
import { getAllRequests } from "@/api/ApiGetAllRequest";

const dprOptions = [
  "Sin prueba DPR",
  "DPR-Adquisiciones (O)",
  "DPR-Almacenaje (O)",
  "DPR-Autoservicio (O)",
  "DPR-Combustible (O)",
  "DPR-Consumidor (O)",
  "DPR-Cuestionario de Control",
  "DPR-Doméstico (O)",
  "DPR-Funcionario (DX)",
  "DPR-Funcionario(AB)",
  "DPR-Funcionario(C)",
  "DPR-Funcionario(D)",
  "DPR-Funcionario(E)",
  "DPR-Funcionario(F)",
  "DPR-Laboral(O)",
  "DPR-Logístico (O)",
  "DPR-Pericial",
  "DPR-Seguridad (A)",
  "DPR-Financiero (C)",
  "DPR-Seguridad (M)",
  "DPR-Seguridad (O)",
  "DPR-Integridad (O)",
  "DPR-Seguridad (RF)",
  "DPR-Seguridad (T)",
  "DPR-Teleoperador (O)",
];

const ercOptions = ["Socioeconómico", "Psicométrico", "Solvencia", "Autotransporte", "Riesgo"];
const levels = ["N1B", "N2B", "N3B", "N4B", "N5B"];

const statusConfig: Record<string, { label: string; dot: string; pill: string }> = {
  "In Progress": {
    label: "En progreso",
    dot: "bg-blue-400",
    pill: "bg-blue-50 text-blue-700 border-blue-200",
  },
  Completed: {
    label: "Completado",
    dot: "bg-emerald-400",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Draft: {
    label: "Borrador",
    dot: "bg-slate-400",
    pill: "bg-slate-100 text-slate-600 border-slate-200",
  },
  Issued: {
    label: "Emitido",
    dot: "bg-indigo-400",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  Rejected: {
    label: "Rechazado",
    dot: "bg-red-400",
    pill: "bg-red-50 text-red-700 border-red-200",
  },
};

function StatusPill({ status }: { status: string }) {
  const config = statusConfig[status] ?? {
    label: status,
    dot: "bg-slate-400",
    pill: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${config.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

// ─── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-border/40">
      {/* CPV / CURP */}
      <td className="px-4 py-3.5">
        <div className="h-4 w-36 rounded-md bg-slate-200 animate-pulse mb-2" />
        <div className="h-3 w-44 rounded-md bg-slate-200 animate-pulse" />
      </td>

      {/* Procesos asignados — badges */}
      <td className="px-4 py-3.5">
        <div className="flex flex-wrap gap-1.5">
          <div className="h-5 w-12 rounded-full bg-slate-200 animate-pulse" />
          <div className="h-5 w-20 rounded-full bg-slate-200 animate-pulse" />
          <div className="h-5 w-24 rounded-full bg-slate-200 animate-pulse" />
        </div>
      </td>

      {/* Fecha */}
      <td className="px-4 py-3.5">
        <div className="h-4 w-24 rounded-md bg-slate-200 animate-pulse" />
      </td>

      {/* Estado */}
      <td className="px-4 py-3.5">
        <div className="h-6 w-24 rounded-full bg-slate-200 animate-pulse" />
      </td>

      {/* Acciones */}
      <td className="px-4 py-3.5">
        <div className="flex items-center justify-end gap-1">
          <div className="h-8 w-8 rounded-md bg-slate-200 animate-pulse" />
          <div className="h-8 w-8 rounded-md bg-slate-200 animate-pulse" />
        </div>
      </td>
    </tr>
  );
}

type EditState = {
  enrollmentId: number;
  levels: string[];
  ercModules: string[];
  dprType: string;
  note: string;
};

export function EnrollmentsPage() {
  const [rawSearch, setRawSearch] = useState("");
  const [enrollments, setEnrollments] = useState<listUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState<EditState | null>(null);
  const [evaluados, setEvaluados] = useState<any[]>([]);
  const [Limit, setLimit]               = useState(16);
  const [Offset, setOffset]             = useState(0);
    const [size, setSize]         = useState(0);

  const handleBackwards = () => { if (Offset > 0) setOffset(Offset - 1); };
  const handdleForward  = () => {
    if (Offset + 1 < Math.ceil(size / Limit)) setOffset(Offset + 1);
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const response: GetAllRequest = await getAllRequests({ limit: Limit, offset: Offset, size: setSize });
      // console.log(response.listUserRecord);
      setSize(response.total);
      setEnrollments(response.listUserRecord);
      setIsLoading(false);
    };
    fetchData();
  }, [Limit, Offset]);

  const filtered = useMemo(
    () =>
      enrollments.filter((item) => {
        const evaluado = evaluados.find((record) => record.id === item.evaluadoId);
        return (
          item.folio.toLowerCase().includes(rawSearch.toLowerCase()) ||
          item.cpvCode.toLowerCase().includes(rawSearch.toLowerCase()) ||
          item.curp.toLowerCase().includes(rawSearch.toLowerCase()) ||
          evaluado?.fullName.toLowerCase().includes(rawSearch.toLowerCase())
        );
      }),
    [enrollments, rawSearch, evaluados],
  );

  const editingEnrollment = editing
    ? enrollments.find((item) => item.id === editing.enrollmentId) ?? null
    : null;

  return (
    <PageShell>
      <div className="flex flex-col gap-6">
        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Procesos</h1>
            <p className="mt-1 text-muted-foreground">
              Gestionar solicitudes de verificación y controles de nivel de identidad.
            </p>
          </div>
          <Button
            data-testid="new-enrollment-button"
            onClick={() => navigate("/enrollments/new")}
            size="lg"
          >
            Nuevo Proceso
          </Button>
        </div>

        {/* SEARCH */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9 pr-9"
            data-testid="enrollment-search-input"
            onChange={(event) => setRawSearch(event.target.value)}
            placeholder=""
            value={rawSearch}
            autoComplete="off"
          />
          {rawSearch ? (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              data-testid="enrollment-search-clear"
              onClick={() => setRawSearch("")}
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {/* COUNT */}
        {!isLoading && (
          <p className="text-xs text-muted-foreground -mt-2 pl-0.5">
            {filtered.length} proceso{filtered.length !== 1 ? "s" : ""}
          </p>
        )}

        {/* TABLE */}
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {["CPV / CURP", "Procesos asignados", "Creado", "Estado", ""].map((header) => (
                  <th
                    key={header}
                    className={`px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-wide text-muted-foreground ${
                      header === "" ? "text-right" : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                /* ── Skeleton rows ── */
                Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Shield className="h-10 w-10 opacity-20" />
                      {rawSearch ? (
                        <p className="text-sm">
                          Sin resultados para <strong>{rawSearch}</strong>
                        </p>
                      ) : (
                        <p className="text-sm">Sin procesos activos.</p>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((enrollment) => (
                  <tr
                    key={enrollment.id}
                    data-testid={`enrollment-row-${enrollment.id}`}
                    className="border-b border-border/40 transition-colors last:border-0 hover:bg-muted/30"
                  >
                    {/* CPV / CURP */}
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-sm font-semibold tracking-wider text-foreground">
                        {enrollment.cpvCode}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                        {enrollment.curp}
                      </p>
                    </td>

                    {/* Procesos */}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {enrollment.levels?.map((level) => (
                          <span
                            key={level}
                            className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700"
                          >
                            <ShieldCheck className="h-3 w-3" />
                            {level}
                          </span>
                        ))}

                        {enrollment.ercModules?.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                          >
                            <BarChart2 className="h-3 w-3" />
                            ERC-{item}
                          </span>
                        ))}

                        {enrollment.dprType && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[11px] font-medium text-purple-700">
                            <FileText className="h-3 w-3" />
                            {enrollment.dprType}
                          </span>
                        )}

                        {!enrollment.levels?.length &&
                          !enrollment.ercModules?.length &&
                          !enrollment.dprType && (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                      </div>
                    </td>

                    {/* Fecha */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
                        <Calendar className="h-3.5 w-3.5 opacity-60" />
                        {enrollment.createdAt
                          ? new Date(enrollment.createdAt).toLocaleDateString("es-MX", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </div>
                    </td>

                    {/* Estado */}
                    <td className="px-4 py-3.5">
                      <StatusPill status={enrollment.status} />
                    </td>

                    {/* Acciones */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          title="Editar procesos"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                          data-testid={`btn-edit-procesos-${enrollment.id}`}
                          onClick={() =>
                            setEditing({
                              enrollmentId: enrollment.id,
                              levels: [...enrollment.levels],
                              ercModules: [...enrollment.ercModules],
                              dprType: enrollment.dprType || "Sin prueba DPR",
                              note: "",
                            })
                          }
                          size="sm"
                          variant="ghost"
                        >
                          <Settings2 className="h-4 w-4" />
                        </Button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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

      {/* MODAL EDITAR PROCESOS */}
      <ModalFrame
        description={
          editingEnrollment ? (
            <>
              CPV <strong>{editingEnrollment.cpvCode}</strong> ·{" "}
              {evaluados.find((item) => item.id === editingEnrollment.evaluadoId)?.fullName}
            </>
          ) : undefined
        }
        maxWidthClassName="max-w-xl"
        onClose={() => setEditing(null)}
        open={!!editing}
        title="Editar procesos del CPV"
      >
        {editing && editingEnrollment ? (
          <div className="space-y-4">
            {editingEnrollment.status !== "Draft" ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                Este enrollment ya fue <strong>{editingEnrollment.status}</strong>. Solo puedes
                agregar procesos; los ya enviados no se pueden quitar.
              </div>
            ) : null}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Niveles de identidad
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {levels.map((level) => {
                  const locked =
                    editingEnrollment.status !== "Draft" &&
                    editingEnrollment.levels.includes(level);
                  const checked = editing.levels.includes(level);
                  return (
                    <label
                      key={level}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 ${
                        checked ? "border-primary/30 bg-primary/5" : "border-border bg-card"
                      } ${locked ? "opacity-70" : ""}`}
                    >
                      <input
                        checked={checked}
                        data-testid={`switch-level-${level}`}
                        disabled={locked}
                        onChange={(event) =>
                          setEditing((current) =>
                            current
                              ? {
                                  ...current,
                                  levels: event.target.checked
                                    ? [...current.levels, level]
                                    : current.levels.filter((item) => item !== level),
                                }
                              : current,
                          )
                        }
                        type="checkbox"
                      />
                      <span className="text-sm font-medium">{level}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Evaluaciones ERC
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {ercOptions.map((option) => {
                  const locked =
                    editingEnrollment.status !== "Draft" &&
                    editingEnrollment.ercModules.includes(option);
                  const checked = editing.ercModules.includes(option);
                  return (
                    <label
                      key={option}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 ${
                        checked ? "border-blue-200 bg-blue-50/60" : "border-border bg-card"
                      } ${locked ? "opacity-70" : ""}`}
                    >
                      <input
                        checked={checked}
                        data-testid={`switch-erc-${option}`}
                        disabled={locked}
                        onChange={(event) =>
                          setEditing((current) =>
                            current
                              ? {
                                  ...current,
                                  ercModules: event.target.checked
                                    ? [...current.ercModules, option]
                                    : current.ercModules.filter((item) => item !== option),
                                }
                              : current,
                          )
                        }
                        type="checkbox"
                      />
                      <span className="text-xs font-medium">{option}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Prueba DPR
              </h3>
              <select
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                data-testid="select-dpr-type"
                onChange={(event) =>
                  setEditing((current) =>
                    current ? { ...current, dprType: event.target.value } : current,
                  )
                }
                value={editing.dprType}
              >
                {dprOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Motivo del cambio (opcional)
              </Label>
              <Textarea
                className="min-h-20 resize-none rounded-md border-input bg-background px-3 py-2 text-sm"
                data-testid="input-edit-note"
                onChange={(event) =>
                  setEditing((current) =>
                    current ? { ...current, note: event.target.value } : current,
                  )
                }
                placeholder="Describe brevemente el motivo de la modificación..."
                rows={2}
                value={editing.note}
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button
                data-testid="btn-edit-cancel"
                onClick={() => setEditing(null)}
                type="button"
                variant="secondary"
              >
                Cancelar
              </Button>
              <Button
                data-testid="btn-edit-save"
                onClick={() => {
                  setEnrollments((current) =>
                    current.map((item) =>
                      item.id === editing.enrollmentId
                        ? {
                            ...item,
                            levels: editing.levels,
                            ercModules: editing.ercModules,
                            dprType:
                              editing.dprType === "Sin prueba DPR" ? "" : editing.dprType,
                          }
                        : item,
                    ),
                  );
                  setEditing(null);
                }}
                type="button"
              >
                Guardar cambios
              </Button>
            </div>
          </div>
        ) : null}
      </ModalFrame>
    </PageShell>
  );
}
