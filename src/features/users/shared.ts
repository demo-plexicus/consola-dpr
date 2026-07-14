import type { PlatformUser } from "@/mock/console-data";
import { rolePresets } from "@/mock/console-data";

export const moduleLabels: Array<{ key: keyof typeof rolePresets.Admin; label: string }> = [
  { key: "dashboard", label: "Panel Estadistico" },
  { key: "evaluados", label: "Evaluados" },
  { key: "enrollment", label: "Enrollments" },
  { key: "templates", label: "Templates" },
  { key: "reclutamientoInteligente", label: "Reclutamiento Inteligente11" },
  { key: "credencializacion", label: "Credencialización" },
  { key: "facturacion", label: "Facturación" },
  { key: "analitica", label: "Analítica" },
  { key: "usuarios", label: "Usuarios" },
];

export const roleLabels: Record<string, string> = {
  Admin: "Administrador",
  Operator: "Operador",
  Inspector: "Inspector",
};

export const allStatuses = [
  "ACTIVE",
  "ACTIVO",
  "INVITED",
  "IDENTITY_VERIFIED",
  "PENDING_IDENTITY_VERIFICATION",
  "SUSPENDED",
  "INACTIVO",
  "BAJA",
] as const;

export const allRoles = ["Admin", "Operator", "Inspector"] as const;

export const accountStatusOptions = [
  { value: "ACTIVO", label: "Activo", description: "El usuario puede iniciar sesión y usar la plataforma." },
  { value: "INACTIVO", label: "Inactivo", description: "La cuenta está deshabilitada temporalmente." },
  { value: "BAJA", label: "Baja", description: "La cuenta está desactivada permanentemente." },
] as const;

export function getUserFullName(user: Pick<PlatformUser, "fullName" | "firstName" | "lastName" | "maternalLastName" | "email">) {
  const splitName = [user.firstName, user.lastName, user.maternalLastName].filter(Boolean).join(" ").trim();
  return splitName || user.fullName || user.email;
}

export function getStatusMeta(status: string) {
  const statusMap: Record<string, { label: string; tone: "success" | "warning" | "danger" | "brand" | "neutral" }> = {
    ACTIVE: { label: "Activo", tone: "success" },
    ACTIVO: { label: "Activo", tone: "success" },
    INVITED: { label: "Invitado", tone: "warning" },
    IDENTITY_VERIFIED: { label: "Identidad Verificada", tone: "brand" },
    PENDING_IDENTITY_VERIFICATION: { label: "Verificación Pendiente", tone: "warning" },
    SUSPENDED: { label: "Suspendido", tone: "danger" },
    INACTIVO: { label: "Inactivo", tone: "neutral" },
    BAJA: { label: "Baja", tone: "danger" },
  };

  return statusMap[status] ?? { label: status, tone: "neutral" as const };
}

export function normalizeAccountStatus(status: string) {
  if (status === "ACTIVE" || status === "ACTIVO") return "ACTIVO";
  if (status === "SUSPENDED" || status === "INACTIVO") return "INACTIVO";
  if (status === "BAJA") return "BAJA";
  return "ACTIVO";
}

export function formatCreatedAt(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
}
