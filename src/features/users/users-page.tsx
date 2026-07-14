import { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  MoreVertical,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import {
  type ModulePermissions,
  type PlatformUser,
  rolePresets,
  usersMock,
} from "@/mock/console-data";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { navigate } from "@/hooks/use-pathname";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { PermissionsChecklist } from "@/features/users/components/permissions-checklist";
import {
  allRoles,
  allStatuses,
  getStatusMeta,
  getUserFullName,
  moduleLabels,
  roleLabels,
} from "@/features/users/shared";
import { UserInvites } from "@/interfaces/GetAllUserInvites.interface";
import { getAllUsersInvite } from "@/api/ApiGetAllUsersInvite";
import { sendInvite } from "@/api/ApiSendInvite";

// ─── Types ────────────────────────────────────────────────────────────────────

type InviteFormState = {
  email: string;
  firstName: string;
  lastName: string;
  maternalLastName: string;
  curp: string;
  phone: string;
  role: keyof typeof rolePresets;
  permissions: ModulePermissions;
};

const emptyInviteForm = (): InviteFormState => ({
  email: "",
  firstName: "",
  lastName: "",
  maternalLastName: "",
  curp: "",
  phone: "",
  role: "Operator",
  permissions: { ...rolePresets.Operator },
});

// ─── Role color map ───────────────────────────────────────────────────────────

const roleColorMap: Record<string, { bg: string; text: string; dot: string }> = {
  Admin:      { bg: "bg-blue-50",   text: "text-blue-700",  dot: "bg-blue-500"  },
  Supervisor: { bg: "bg-amber-50",  text: "text-amber-700", dot: "bg-amber-500" },
  Operator:   { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" },
};

const getRoleColor = (role: string) =>
  roleColorMap[role] ?? { bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400" };

// ─── Avatar with initials ─────────────────────────────────────────────────────

const avatarPalette = [
  "#7c3aed",
  "#0284c7",
  "#059669",
  "#e11d48",
  "#d97706",
  "#0d9488",
  "#4338ca",
  "#db2777",
];

function UserAvatar({ name, id }: { name: string; id: number }) {
    const initials = name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

    const safeIndex = name
    .split("")
    .reduce((acc, c) => acc + c.charCodeAt(0), 0) % avatarPalette.length;
    const bg = avatarPalette[safeIndex] ?? "#7c3aed";

    return (
      <span
        style={{ backgroundColor: bg }}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
      >
        {initials}
      </span>
    );
  }

// ─── Status pill ──────────────────────────────────────────────────────────────

const statusStyles: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  ACTIVO:    { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", label: "Activo"    },
  INACTIVO:  { bg: "bg-rose-50",    text: "text-rose-700",    dot: "bg-rose-500",    label: "Inactivo"  },
  SUSPENDED: { bg: "bg-amber-50",   text: "text-amber-700",   dot: "bg-amber-500",   label: "Suspendido"},
  PENDING:   { bg: "bg-sky-50",     text: "text-sky-700",     dot: "bg-sky-400",     label: "Pendiente" },
};

function StatusPill({ status }: { status: string }) {
  const s = statusStyles[status] ?? {
    bg: "bg-slate-100", text: "text-slate-600", dot: "bg-slate-400",
    label: status,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

// ─── Row actions dropdown ─────────────────────────────────────────────────────

function ActionsMenu({
  user,
  onProfile,
  onPermissions,
  onUpin,
  onToggleStatus,
}: {
  user: UserInvites;
  onProfile: () => void;
  onPermissions: () => void;
  onUpin: () => void;
  onToggleStatus: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isSuspended = user.status === "SUSPENDED" || user.status === "INACTIVO";

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        menuRef.current?.contains(e.target as Node)
      ) return;
      setOpen(false);
    }
    function closeOnScroll() { setOpen(false); }
    document.addEventListener("mousedown", close);
    document.addEventListener("scroll", closeOnScroll, true);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [open]);

  const handleToggle = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + window.scrollY + 4,
      left: rect.right + window.scrollX - 192,
    });
    setOpen((v) => !v);
  };

  const items = [
    {
      icon: <UserCog className="h-3.5 w-3.5" />,
      label: "Ver perfil",
      testId: `button-profile-${user.id}`,
      onClick: onProfile,
      className: "",
    },
    {
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
      label: "Editar permisos",
      testId: `button-permissions-${user.id}`,
      onClick: onPermissions,
      className: "",
    },
    {
      icon: <KeyRound className="h-3.5 w-3.5" />,
      label: "Gestionar UPIN",
      testId: `button-upin-${user.id}`,
      onClick: onUpin,
      className: "",
    },
    {
      icon: isSuspended ? <RefreshCw className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />,
      label: isSuspended ? "Reactivar usuario" : "Suspender usuario",
      testId: isSuspended ? `button-reactivate-${user.id}` : `button-suspend-${user.id}`,
      onClick: onToggleStatus,
      className: isSuspended
        ? "text-emerald-700 hover:bg-emerald-50"
        : "text-rose-600 hover:bg-rose-50",
    },
  ];

  const menu = open
    ? ReactDOM.createPortal(
        <div
          ref={menuRef}
          style={{ position: "absolute", top: coords.top, left: coords.left, zIndex: 9999 }}
          className="w-48 rounded-lg border border-border bg-background py-1 shadow-xl"
        >
          {items.map((item) => (
            <button
              key={item.testId}
              data-testid={item.testId}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm transition-colors hover:bg-muted ${item.className}`}
              onClick={() => {
                item.onClick();
                setOpen(false);
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        ref={triggerRef}
        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        onClick={handleToggle}
        aria-label="Acciones"
      >
        <MoreVertical className="h-4 w-4" />
      </button>
      {menu}
    </>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            {["Usuario", "Rol", "Estado", "Contacto", "Último acceso", ""].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }).map((_, i) => (
            <tr
              key={i}
              className={`border-b border-border/50 last:border-0 ${i % 2 ? "bg-muted/10" : ""}`}
            >
              {/* Usuario */}
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                    <div className="h-2.5 w-40 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              </td>
              {/* Rol */}
              <td className="px-4 py-3">
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              </td>
              {/* Estado */}
              <td className="px-4 py-3">
                <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
              </td>
              {/* Contacto */}
              <td className="px-4 py-3">
                <div className="space-y-1.5">
                  <div className="h-3 w-28 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                </div>
              </td>
              {/* Último acceso */}
              <td className="px-4 py-3">
                <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              </td>
              {/* Acciones */}
              <td className="px-4 py-3">
                <div className="h-8 w-8 animate-pulse rounded-md bg-muted" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function UsersPage() {
  const [users, setUsers] = useState<UserInvites[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRole, setFilterRole] = useState("all");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteResult, setInviteResult] = useState<{ inviteLink: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteForm, setInviteForm] = useState<InviteFormState>(emptyInviteForm);
  const [inviteError, setInviteError] = useState("");
  const [editTarget, setEditTarget] = useState<UserInvites | null>(null);
  const [editRole, setEditRole] = useState<keyof typeof rolePresets>("Operator");
  const [editPermissions, setEditPermissions] = useState<ModulePermissions>({ ...rolePresets.Operator });
  const [upinTarget, setUpinTarget] = useState<UserInvites | null>(null);
  const [upinValue, setUpinValue] = useState("");
  const [showUpinValue, setShowUpinValue] = useState(false);
  const [inviteToken, setInviteToken] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsersInvite(sessionStorage.getItem("consoleUserId") || "");
        setUsers(res);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const fullName = getUserFullName(user).toLowerCase();
        const q = search.toLowerCase();
        const matchesSearch =
          fullName.includes(q) ||
          user.curp.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q) ||
          user.phone.toLowerCase().includes(q);
        const matchesStatus = filterStatus === "all" || user.status === filterStatus;
        const matchesRole = filterRole === "all" || user.role === filterRole;
        return matchesSearch && matchesStatus && matchesRole;
      }),
    [filterRole, filterStatus, search, users],
  );

  // ── Invite handlers ──

  const handleInviteClose = () => {
    setShowInviteModal(false);
    setInviteResult(null);
    setCopied(false);
    setInviteError("");
    setInviteForm(emptyInviteForm());
  };

  const handleSubmit = async (payload: InviteFormState) => {
    try {
      const response = await sendInvite(payload);
      if (response?.status === 409) {
        setInviteError("El usuario ya ha sido invitado previamente. Verifica su correo o CURP.");
        return false;
      }
      if (response?.status === 500) {
        setInviteError("Error del servidor al crear la invitación. Intenta nuevamente más tarde.");
        return false;
      }
      setInviteToken(response?.inviteToken || null);
      return true;
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : "Error desconocido");
      return false;
    }
  };

  const handleInviteSubmit = async () => {
    if (
      !inviteForm.email.trim() ||
      !inviteForm.firstName.trim() ||
      !inviteForm.lastName.trim() ||
      !inviteForm.maternalLastName.trim() ||
      inviteForm.curp.trim().length !== 18 ||
      inviteForm.phone.trim().length < 10
    ) {
      setInviteError("Completa todos los campos requeridos.");
      return;
    }
    const success = await handleSubmit({ ...inviteForm });
    if (!success) return;
    setInviteError("");
    const inviteLink = `https://usuario.midpr.net/onboarding/${inviteToken}`;
    setInviteResult({ inviteLink });
  };

  // ── Edit / UPIN handlers ──

  const openEditModal = (user: UserInvites) => {
    setEditTarget(user);
    setEditRole(user.role as keyof typeof rolePresets);
    setEditPermissions({ ...user.permissions });
  };

  const savePermissions = () => {
    if (!editTarget) return;
    setUsers((cur) =>
      cur.map((u) =>
        u.id === editTarget.id ? { ...u, role: editRole, permissions: editPermissions } : u,
      ),
    );
    setEditTarget(null);
  };

  const saveUpin = () => {
    if (!upinTarget || upinValue.length !== 6) return;
    setUsers((cur) =>
      cur.map((u) => (u.id === upinTarget.id ? { ...u, upin: upinValue } : u)),
    );
    setUpinTarget(null);
    setUpinValue("");
    setShowUpinValue(false);
  };

const toggleStatus = (userId: number, currentStatus: string) => {
  const isSuspended = currentStatus === "SUSPENDED" || currentStatus === "INACTIVO";
  setUsers((cur) =>
    cur.map((u) =>
      u.id === userId ? { ...u, status: isSuspended ? "ACTIVO" : "INACTIVO" } : u,
    ),
  );
};

  // ── Render ──

  return (
    <PageShell>
      <div className="space-y-5">

        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Usuarios</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Gestiona el equipo, roles y permisos de acceso
            </p>
          </div>
          <Button
            className="gap-2"
            data-testid="button-invite-user"
            onClick={() => setShowInviteModal(true)}
          >
            <UserPlus className="h-4 w-4" />
            Invitar usuario
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              data-testid="input-search-users"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre…"
              value={search}
              autoComplete="off"
            />
          </div>

          <select
            className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            data-testid="filter-status"
            onChange={(e) => setFilterStatus(e.target.value)}
            value={filterStatus}
          >
            <option value="all">Todos los estados</option>
            {allStatuses.map((s) => (
              <option key={s} value={s}>
                {statusStyles[s]?.label ?? s}
              </option>
            ))}
          </select>

          <select
            className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            data-testid="filter-role"
            onChange={(e) => setFilterRole(e.target.value)}
            value={filterRole}
          >
            <option value="all">Todos los roles</option>
            {allRoles.map((r) => (
              <option key={r} value={r}>
                {roleLabels[r]}
              </option>
            ))}
          </select>
        </div>

        {/* Summary strip (only when loaded and has data) */}
        {!loading && users.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Mostrando{" "}
            <span className="font-medium text-foreground">{filteredUsers.length}</span> de{" "}
            <span className="font-medium text-foreground">{users.length}</span> usuarios
          </p>
        )}

        {/* Table or skeleton or empty */}
        {loading ? (
          <TableSkeleton />
        ) : filteredUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-20 text-center">
            <Users className="mb-4 h-10 w-10 text-muted-foreground opacity-30" />
            <p className="text-sm font-medium text-foreground">Sin usuarios encontrados</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ajusta los filtros o invita un nuevo usuario.
            </p>
            <Button
              className="mt-4 gap-2"
              size="sm"
              variant="secondary"
              onClick={() => setShowInviteModal(true)}
            >
              <UserPlus className="h-4 w-4" />
              Invitar usuario
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Usuario
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Rol
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Estado
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Contacto
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Último acceso
                  </th>
                  <th className="px-4 py-3 w-10" />
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => {
                  const roleColor = getRoleColor(user.role);
                  const fullName = getUserFullName(user);

                  return (
                    <tr
                      key={user.id}
                      data-testid={`row-user-${user.id}`}
                      className={`border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30 ${
                        index % 2 ? "bg-muted/[0.04]" : ""
                      }`}
                    >
                      {/* Usuario: avatar + nombre + CURP */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={fullName} id={user.id} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{fullName}</p>
                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                              {user.curp}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Rol */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${roleColor.bg} ${roleColor.text}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${roleColor.dot}`} />
                          {roleLabels[user.role] ?? user.role}
                        </span>
                      </td>

                      {/* Estado */}
                      <td className="px-4 py-3">
                        <StatusPill status={user.status} />
                      </td>

                      {/* Contacto */}
                      <td className="px-4 py-3">
                        <p className="text-sm text-foreground">{user.email}</p>
                        <p className="text-xs text-muted-foreground">{user.phone}</p>
                      </td>

                      {/* Último acceso */}
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {user.lastLoginAt ? (
                          <span>{user.lastLoginAt}</span>
                        ) : (
                          <span className="italic opacity-50">Sin registro</span>
                        )}
                      </td>

                      {/* Acciones */}
                      <td className="px-3 py-3">
                        <ActionsMenu
                          user={user}
                          onProfile={() => navigate(`/users/${user.id}`)}
                          onPermissions={() => openEditModal(user)}
                          onUpin={() => {
                            setUpinTarget(user);
                            setUpinValue("");
                            setShowUpinValue(false);
                          }}
                          onToggleStatus={() => toggleStatus(user.id, user.status)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Invite modal ── */}
      <ModalFrame
        description="Completa los datos del nuevo usuario. Se generará un enlace seguro con validez de 48 horas."
        maxWidthClassName="max-w-2xl"
        onClose={handleInviteClose}
        open={showInviteModal}
        title="Invitar usuario"
      >
        {inviteResult ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
              <p className="text-sm font-medium text-green-800">Invitación creada exitosamente</p>
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Enlace de incorporación</Label>
              <div className="flex gap-2">
                <Input
                  className="font-mono text-xs text-muted-foreground"
                  data-testid="text-invite-link"
                  readOnly
                  value={inviteResult.inviteLink}
                />
                <Button
                  data-testid="button-copy-link"
                  onClick={() => {
                    navigator.clipboard.writeText(inviteResult.inviteLink);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2500);
                  }}
                  size="icon"
                  variant="secondary"
                >
                  {copied ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Comparte este enlace con el usuario. Expira en 48 horas.
              </p>
            </div>
            <div className="flex justify-end">
              <Button
                data-testid="button-invite-another"
                onClick={() => {
                  setInviteResult(null);
                  setCopied(false);
                }}
              >
                Invitar otro usuario
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nombre(s)</Label>
                <Input
                  autoComplete="given-name"
                  data-testid="input-firstName"
                  onChange={(e) =>
                    setInviteForm((c) => ({ ...c, firstName: e.target.value }))
                  }
                  placeholder="Juan Carlos"
                  value={inviteForm.firstName}
                />
              </div>
              <div className="space-y-2">
                <Label>Apellido Paterno</Label>
                <Input
                  autoComplete="family-name"
                  data-testid="input-lastName"
                  onChange={(e) =>
                    setInviteForm((c) => ({ ...c, lastName: e.target.value }))
                  }
                  placeholder="García"
                  value={inviteForm.lastName}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Apellido Materno</Label>
              <Input
                autoComplete="additional-name"
                data-testid="input-maternalLastName"
                onChange={(e) =>
                  setInviteForm((c) => ({ ...c, maternalLastName: e.target.value }))
                }
                placeholder="López"
                value={inviteForm.maternalLastName}
              />
            </div>

            <div className="space-y-2">
              <Label>Correo Electrónico</Label>
              <Input
                autoComplete="email"
                data-testid="input-email"
                onChange={(e) =>
                  setInviteForm((c) => ({ ...c, email: e.target.value }))
                }
                placeholder="usuario@empresa.com"
                type="email"
                value={inviteForm.email}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>CURP</Label>
                <Input
                  autoComplete="off"
                  data-testid="input-curp"
                  maxLength={18}
                  onChange={(e) =>
                    setInviteForm((c) => ({ ...c, curp: e.target.value.toUpperCase() }))
                  }
                  placeholder="GACJ900101HMCXXX00"
                  value={inviteForm.curp}
                />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input
                  autoComplete="tel"
                  data-testid="input-phone"
                  onChange={(e) =>
                    setInviteForm((c) => ({ ...c, phone: e.target.value }))
                  }
                  placeholder="+52 55 1234 5678"
                  type="tel"
                  value={inviteForm.phone}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Rol</Label>
              <select
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                data-testid="select-role"
                onChange={(e) => {
                  const role = e.target.value as keyof typeof rolePresets;
                  setInviteForm((c) => ({ ...c, role, permissions: { ...rolePresets[role] } }));
                }}
                value={inviteForm.role}
              >
                {allRoles.map((r) => (
                  <option key={r} value={r}>
                    {roleLabels[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Permisos de acceso a módulos
              </p>
              <p className="text-xs text-muted-foreground">
                El rol pre-configura los permisos. Puedes ajustarlos manualmente.
              </p>
              <PermissionsChecklist
                onChange={(permissions) =>
                  setInviteForm((c) => ({ ...c, permissions }))
                }
                permissions={inviteForm.permissions}
              />
            </div>

            {inviteError ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {inviteError}
              </div>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <Button onClick={handleInviteClose} type="button" variant="secondary">
                Cancelar
              </Button>
              <Button data-testid="button-submit-invite" onClick={handleInviteSubmit} type="button">
                Crear invitación
              </Button>
            </div>
          </div>
        )}
      </ModalFrame>

      {/* ── Edit permissions modal ── */}
      <ModalFrame
        description={
          editTarget ? (
            <>
              Actualiza el rol y permisos de módulo de{" "}
              <strong>{getUserFullName(editTarget)}</strong>.
            </>
          ) : undefined
        }
        maxWidthClassName="max-w-md"
        onClose={() => setEditTarget(null)}
        open={!!editTarget}
        title="Editar permisos"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Rol</Label>
            <select
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
              data-testid="select-edit-role"
              onChange={(e) => {
                const role = e.target.value as keyof typeof rolePresets;
                setEditRole(role);
                setEditPermissions({ ...rolePresets[role] });
              }}
              value={editRole}
            >
              {allRoles.map((r) => (
                <option key={r} value={r}>
                  {roleLabels[r]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Permisos de módulo
            </p>
            <PermissionsChecklist
              onChange={setEditPermissions}
              permissions={editPermissions}
              testIdPrefix="edit-checkbox"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button onClick={() => setEditTarget(null)} type="button" variant="secondary">
              Cancelar
            </Button>
            <Button
              data-testid="button-save-permissions"
              onClick={savePermissions}
              type="button"
            >
              Guardar cambios
            </Button>
          </div>
        </div>
      </ModalFrame>

      {/* ── UPIN modal ── */}
      <ModalFrame
        description={
          upinTarget ? (
            <>
              Asigna o cambia el UPIN de{" "}
              <strong>{getUserFullName(upinTarget)}</strong>. El usuario lo usará junto
              a su CURP para iniciar sesión.
            </>
          ) : undefined
        }
        maxWidthClassName="max-w-sm"
        onClose={() => {
          setUpinTarget(null);
          setUpinValue("");
          setShowUpinValue(false);
        }}
        open={!!upinTarget}
        title="Gestionar UPIN"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Nuevo UPIN (6 dígitos)</Label>
            <div className="relative">
              <Input
                className="pr-10 font-mono tracking-widest"
                data-testid="input-upin-manage"
                inputMode="numeric"
                maxLength={6}
                onChange={(e) =>
                  setUpinValue(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="••••••"
                type={showUpinValue ? "text" : "password"}
                value={upinValue}
              />
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setShowUpinValue((v) => !v)}
                tabIndex={-1}
                type="button"
              >
                {showUpinValue ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">{upinValue.length}/6 dígitos</p>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <Button
              onClick={() => {
                setUpinTarget(null);
                setUpinValue("");
                setShowUpinValue(false);
              }}
              type="button"
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button
              data-testid="button-save-upin"
              disabled={upinValue.length !== 6}
              onClick={saveUpin}
              type="button"
            >
              Guardar UPIN
            </Button>
          </div>
        </div>
      </ModalFrame>
    </PageShell>
  );
}
