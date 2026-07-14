import { useMemo, useState } from "react";
import { Activity, ArrowLeft, Calendar, Clock, Mail, Phone, ShieldCheck, User, UserCog } from "lucide-react";
import { type ModulePermissions, getUserById, rolePresets } from "@/mock/console-data";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { PermissionsChecklist } from "@/features/users/components/permissions-checklist";
import { accountStatusOptions, formatCreatedAt, getStatusMeta, getUserFullName, moduleLabels, normalizeAccountStatus, roleLabels } from "@/features/users/shared";
import { navigate } from "@/hooks/use-pathname";

function DetailRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-border/50 py-3 last:border-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10">
        <Icon className="h-4 w-4 text-primary/70" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value || "—"}</p>
      </div>
    </div>
  );
}

export function UserProfilePage({ params }: { params: Record<string, string> }) {
  const baseUser = useMemo(() => getUserById(Number(params.id)), [params.id]);
  const [user, setUser] = useState(baseUser);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [editRole, setEditRole] = useState<keyof typeof rolePresets>("Operator");
  const [editPermissions, setEditPermissions] = useState<ModulePermissions>({ ...rolePresets.Operator });
  const [selectedStatus, setSelectedStatus] = useState("ACTIVO");

  if (!user) {
    return (
      <PageShell>
        <div className="flex min-h-[320px] items-center justify-center">
          <p className="text-muted-foreground">Usuario no encontrado.</p>
        </div>
      </PageShell>
    );
  }

  const fullName = getUserFullName(user);
  const statusMeta = getStatusMeta(user.status);

  const openEdit = () => {
    setEditRole(user.role as keyof typeof rolePresets);
    setEditPermissions({ ...user.permissions });
    setShowEditModal(true);
  };

  const openStatusEdit = () => {
    setSelectedStatus(normalizeAccountStatus(user.status));
    setShowStatusModal(true);
  };

  return (
    <PageShell>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button className="gap-2 text-muted-foreground" onClick={() => navigate("/users")} size="sm" variant="ghost">
            <ArrowLeft className="h-4 w-4" />
            Usuarios
          </Button>
          <div className="h-5 w-px bg-border" />
          <h1 className="text-base font-semibold text-foreground">{fullName}</h1>
        </div>

        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-1 rounded-xl border bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Información Personal</h2>
              <Badge data-testid="status-badge-profile" tone={statusMeta.tone}>
                {statusMeta.label}
              </Badge>
            </div>

            <DetailRow icon={User} label="Nombre completo" value={fullName} />
            <DetailRow icon={ShieldCheck} label="CURP" value={user.curp} />
            <DetailRow icon={Mail} label="Correo electrónico" value={user.email} />
            <DetailRow icon={Phone} label="Teléfono" value={user.phone} />
            <DetailRow icon={Calendar} label="Fecha de creación" value={formatCreatedAt(user.createdAt)} />
            <DetailRow icon={Clock} label="Último acceso" value={user.lastLoginAt || "Sin acceso registrado"} />
          </div>

          <div className="space-y-4 rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Rol y Permisos</h2>
              <Button className="gap-2" data-testid="button-edit-permissions" onClick={openEdit} size="sm" variant="secondary">
                <UserCog className="h-3.5 w-3.5" />
                Editar
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Badge className="px-3 py-1 text-sm font-medium" tone="neutral">
                {roleLabels[user.role] || user.role}
              </Badge>
            </div>

            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Acceso a Módulos</p>
              <div className="space-y-2">
                {moduleLabels.map(({ key, label }) => {
                  const enabled = user.permissions[key];

                  return (
                    <div
                      key={key}
                      className={`flex items-center gap-2.5 rounded-md p-2 ${enabled ? "bg-green-50" : "bg-muted/40"}`}
                      data-testid={`perm-display-${key}`}
                    >
                      <span className={`text-sm ${enabled ? "font-medium text-foreground" : "line-through text-muted-foreground"}`}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border bg-card p-6 md:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Estado de la Cuenta</h2>
              <Button className="gap-2" data-testid="button-edit-status" onClick={openStatusEdit} size="sm" variant="secondary">
                <Activity className="h-3.5 w-3.5" />
                Editar Estado
              </Button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">Estado:</span>
              <Badge className="px-3 py-1 text-sm font-semibold" data-testid="account-status-display" tone={statusMeta.tone}>
                {statusMeta.label}
              </Badge>
            </div>

            <div className="space-y-1 text-xs text-muted-foreground">
              {(user.status === "ACTIVO" || user.status === "ACTIVE") && (
                <p>El usuario puede iniciar sesión y acceder a la plataforma con normalidad.</p>
              )}
              {(user.status === "INACTIVO" || user.status === "SUSPENDED") && (
                <p>La cuenta está deshabilitada temporalmente. El usuario no puede iniciar sesión.</p>
              )}
              {user.status === "BAJA" && (
                <p>La cuenta está dada de baja permanentemente. El usuario no puede iniciar sesión.</p>
              )}
              {!["ACTIVO", "ACTIVE", "INACTIVO", "SUSPENDED", "BAJA"].includes(user.status) && (
                <p>Estado: {user.status}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ModalFrame
        description={<><span>Actualiza el rol y permisos de módulo de </span><strong>{fullName}</strong></>}
        maxWidthClassName="max-w-md"
        onClose={() => setShowEditModal(false)}
        open={showEditModal}
        title="Editar Permisos"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Rol</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              data-testid="select-edit-role"
              onChange={(event) => {
                const role = event.target.value as keyof typeof rolePresets;
                setEditRole(role);
                setEditPermissions({ ...rolePresets[role] });
              }}
              value={editRole}
            >
              {Object.keys(rolePresets).map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role] || role}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Permisos de Módulo</p>
            <PermissionsChecklist onChange={setEditPermissions} permissions={editPermissions} testIdPrefix="edit-checkbox" />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={() => setShowEditModal(false)} type="button" variant="secondary">Cancelar</Button>
            <Button
              data-testid="button-save-permissions"
              onClick={() => {
                setUser((current) => (current ? { ...current, role: editRole, permissions: editPermissions } : current));
                setShowEditModal(false);
              }}
              type="button"
            >
              Guardar Cambios
            </Button>
          </div>
        </div>
      </ModalFrame>

      <ModalFrame
        description={<><span>Selecciona el nuevo estado para </span><strong>{fullName}</strong>.</>}
        maxWidthClassName="max-w-sm"
        onClose={() => setShowStatusModal(false)}
        open={showStatusModal}
        title="Cambiar Estado del Usuario"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Estado</label>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              data-testid="select-user-status"
              onChange={(event) => setSelectedStatus(event.target.value)}
              value={selectedStatus}
            >
              {accountStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {accountStatusOptions.find((item) => item.value === selectedStatus)?.description}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <Button data-testid="button-cancel-status" onClick={() => setShowStatusModal(false)} type="button" variant="secondary">
              Cancelar
            </Button>
            <Button
              data-testid="button-save-status"
              onClick={() => {
                setUser((current) => (current ? { ...current, status: selectedStatus as typeof current.status } : current));
                setShowStatusModal(false);
              }}
              type="button"
            >
              Guardar
            </Button>
          </div>
        </div>
      </ModalFrame>
    </PageShell>
  );
}
