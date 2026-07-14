import { LoginPerson } from "@/components/shared/types/LoginPerson.type";
import { apiLoginPerson } from "@/api/ApiLoginPerson";
import { ProcessRecord } from "@/interfaces/GetEvaludadoProfileBy.interface";

export type ModulePermissions = {
  dashboard: boolean;
  evaluados: boolean;
  enrollment: boolean;
  templates: boolean;
  reclutamientoInteligente: boolean;
  credencializacion: boolean;
  facturacion: boolean;
  analitica: boolean;
  usuarios: boolean;
};

export type PlatformUser = {
  id: number;
  fullName: string;
  firstName?: string;
  lastName?: string;
  maternalLastName?: string;
  email: string;
  role: string;
  status:
    | "ACTIVE"
    | "ACTIVO"
    | "INVITED"
    | "IDENTITY_VERIFIED"
    | "PENDING_IDENTITY_VERIFICATION"
    | "SUSPENDED"
    | "INACTIVO"
    | "BAJA";
  curp: string;
  upin: string;
  phone: string;
  lastLoginAt: string;
  createdAt?: string;
  organization: string;
  permissions: ModulePermissions;
};

export type EvaluadoRecord = {
  id: number;
  fullName: string;
  cpv:string;
  curp: string;
  internalId: string;
  country: string;
  email: string;
  phone: string;
  area: string;
  subarea: string;
  status: "Confirmed" | "Pending" | "Flagged";
  processLevels: string[];
  ercModules: string[];
  dprType: string;
  lastActivity: string;
  riskLevel: "Bajo" | "Medio" | "Alto";
  documents: Array<{ label: string; status: "Vigente" | "Pendiente" | "Observado" }>;
  avatarUrl: string;
  selfie: string;
};

// export type DetailSectionRecord = {
//   title: string;
//   rows: Array<{
//     label: string;
//     value: string;
//     tone?: "neutral" | "success" | "warning" | "danger";
//     mono?: boolean;
//   }>;
// };

// export type IdentityModuleRecord = {
//   code: string;
//   title: string;
//   subtitle: string;
//   status: "Completado" | "En proceso" | "Pendiente" | "Observado";
//   updatedAt: string;
//   indicators: Array<{ label: string; value: string }>;
//   detailSections?: DetailSectionRecord[];
// };

// export type ErcEvaluationRecord = {
//   id: number;
//   type: string;
//   status: "Completado" | "En proceso" | "Pendiente";
//   cpvCode: string;
//   createdAt: string;
//   score: string;
//   summary: string;
//   highlights: string[];
//   reportStatus: "PDF disponible" | "Pendiente" | "Sin reporte";
//   detailSections?: DetailSectionRecord[];
//   pdfAvailable?: boolean;
// };

// export type DprRecord = {
//   type: string | null;
//   status: "No enviado" | "Pendiente" | "Completado";
//   score: number | null;
//   branches: Array<{
//     key: string;
//     label: string;
//     percent: number | null;
//     level: "Muy bajo" | "Bajo" | "Medio bajo" | "Medio crítico" | "Medio alto" | "Alto" | "Alto crítico";
//   }>;
//   detailSections?: DetailSectionRecord[];
// };

// export type ProcessRecord = {
//   id: number;
//   cpvCode: string;
//   status: "Completed" | "In Progress" | "Issued" | "Draft";
//   createdAt: string;
//   area: string;
//   subarea: string;
//   templateName: string;
//   levels: string[];
//   ercModules: string[];
//   dprType: string | null;
//   identityModules: IdentityModuleRecord[];
//   ercEvaluations: ErcEvaluationRecord[];
//   dpr: DprRecord;
//   documents: Array<{ id: string; title: string; category: string; status: "Vigente" | "Pendiente" | "Observado"; uploadedAt: string }>;
// };

export type EvaluadoProfileRecord = EvaluadoRecord & {
  birthDate: string;
  nationality: string;
  address: string;
  emergencyContact: string;
  occupation: string;
  cpvHistory: ProcessRecord[];
  avatarUrl: string;
  selfie: string;
};

export type EnrollmentRecord = {
  id: number;
  folio: string;
  cpvCode: string;
  evaluadoId: number;
  status: "Draft" | "Issued" | "In Progress" | "Completed";
  owner: string;
  area: string;
  subarea: string;
  templateId: number;
  createdAt: string;
  levels: string[];
  ercModules: string[];
  dprType: string;
};

export type TemplateRecord = {
  id: number;
  name: string;
  description: string;
  levels: string[];
  ercModules: string[];
  dprType: string;
  linkedAreas: string[];
  status: "Activo" | "Borrador";
  version: string;
  updatedAt: string;
};

export type WorkLocation = {
  id: number;
  name: string;
  address: string;
  region: string;
  occupancy: number;
};

export type BillingPeriod = {
  id: number;
  label: string;
  status: "PAGADO" | "PENDIENTE" | "VENCIDO";
  total: number;
  emitted: number;
  completed: number;
  dueDate: string;
  companyName: string;
  lines: Array<{ label: string; category: string; emitted: number; completed: number; amount: number }>;
};

export type OnboardingInvite = {
  token: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "INVITED" | "IDENTITY_VERIFIED" | "ACTIVE";
  expiresAt: string;
  curp: string;
  phone: string;
};

export const rolePresets: Record<string, ModulePermissions> = {
  Admin: {
    dashboard: true,
    evaluados: true,
    enrollment: true,
    templates: true,
    reclutamientoInteligente: true,
    credencializacion: true,
    facturacion: true,
    analitica: true,
    usuarios: true,
  },
  Operator: {
    dashboard: true,
    evaluados: true,
    enrollment: true,
    templates: true,
    reclutamientoInteligente: true,
    credencializacion: true,
    facturacion: false,
    analitica: true,
    usuarios: false,
  },
  Inspector: {
    dashboard: true,
    evaluados: true,
    enrollment: false,
    templates: false,
    reclutamientoInteligente: false,
    credencializacion: true,
    facturacion: false,
    analitica: true,
    usuarios: false,
  },
};



export const usersMock: PlatformUser[] = [
  {
    id: 1,
    fullName: "Osvaldo Santillan",
    firstName: "Osvaldo",
    lastName: "Santillan",
    maternalLastName: "Jimenez",
    email: "osvaldo.santillan@dpr.icu",
    role: "Admin",
    status: "ACTIVO",
    curp: "SAJO030305HHGNMSA1",
    upin: "123456",
    phone: "5551022001",
    lastLoginAt: "19 Mar 2026 · 08:30",
    createdAt: "2025-08-12T09:10:00.000Z",
    organization: "AICM",
    permissions: rolePresets.Admin,
  },
  {
    id: 2,
    fullName: "Luis Mendoza",
    firstName: "Luis",
    lastName: "Mendoza",
    maternalLastName: "Escalante",
    email: "luis.mendoza@trustscout.mx",
    role: "Operator",
    status: "ACTIVO",
    curp: "MELU900510HDFNNS02",
    upin: "113355",
    phone: "5551022002",
    lastLoginAt: "18 Mar 2026 · 17:48",
    createdAt: "2025-10-04T11:25:00.000Z",
    organization: "AICM",
    permissions: rolePresets.Operator,
  },
  {
    id: 3,
    fullName: "Sofía Trujillo",
    firstName: "Sofía",
    lastName: "Trujillo",
    maternalLastName: "Santos",
    email: "sofia.trujillo@trustscout.mx",
    role: "Inspector",
    status: "INVITED",
    curp: "TUSO940918MDFLRF03",
    upin: "445566",
    phone: "5551022003",
    lastLoginAt: "17 Mar 2026 · 13:12",
    createdAt: "2026-03-10T16:45:00.000Z",
    organization: "AICM",
    permissions: rolePresets.Inspector,
  },
  {
    id: 4,
    fullName: "Ricardo Salas",
    firstName: "Ricardo",
    lastName: "Salas",
    maternalLastName: "Cortés",
    email: "ricardo.salas@trustscout.mx",
    role: "Operator",
    status: "INACTIVO",
    curp: "SARC880103HDFLLR04",
    upin: "778899",
    phone: "5551022004",
    lastLoginAt: "15 Mar 2026 · 09:41",
    createdAt: "2025-12-02T08:20:00.000Z",
    organization: "AICM",
    permissions: rolePresets.Operator,
  },
];

export const onboardingInvitesMock: OnboardingInvite[] = [
  {
    token: "invite-sofia-2403",
    firstName: "Sofía",
    lastName: "Trujillo",
    email: "sofia.trujillo@trustscout.mx",
    status: "INVITED",
    expiresAt: "2026-03-31T20:00:00.000Z",
    curp: "TUSO940918MDFLRF03",
    phone: "5551022003",
  },
  {
    token: "invite-ricardo-1102",
    firstName: "Ricardo",
    lastName: "Salas",
    email: "ricardo.salas@trustscout.mx",
    status: "IDENTITY_VERIFIED",
    expiresAt: "2026-03-28T20:00:00.000Z",
    curp: "SARC880103HDFLLR04",
    phone: "5551022004",
  },
];

export const templatesMock: TemplateRecord[] = [
  {
    id: 301,
    name: "Operación estándar",
    description: "Plantilla base para logística y monitoreo con identidad reforzada.",
    levels: ["N1B", "N2B", "N5B"],
    ercModules: ["Socioeconómico", "Riesgo"],
    dprType: "DPR-Logístico (O)",
    linkedAreas: ["Operación", "Transporte"],
    status: "Activo",
    version: "v3.2",
    updatedAt: "18 Mar 2026",
  },
  {
    id: 302,
    name: "Seguridad patrimonial",
    description: "Cobertura ampliada para personal con riesgo patrimonial y operativo.",
    levels: ["N1B", "N2B", "N3B", "N5B"],
    ercModules: ["Psicométrico", "Riesgo"],
    dprType: "DPR-Seguridad (A)",
    linkedAreas: ["Seguridad"],
    status: "Activo",
    version: "v2.8",
    updatedAt: "15 Mar 2026",
  },
  {
    id: 303,
    name: "Finanzas sensible",
    description: "Perfil con solvencia, identidad y DPR financiero.",
    levels: ["N1B", "N2B", "N4B"],
    ercModules: ["Solvencia"],
    dprType: "DPR-Financiero (C)",
    linkedAreas: ["Administración"],
    status: "Borrador",
    version: "v1.4",
    updatedAt: "12 Mar 2026",
  },
];



export const enrollmentsMock: EnrollmentRecord[] = [
  {
    id: 201,
    folio: "ENR-24001",
    cpvCode: "CPV-24001",
    evaluadoId: 101,
    status: "In Progress",
    owner: "Luis Mendoza",
    area: "Operación",
    subarea: "Logística",
    templateId: 301,
    createdAt: "2026-03-18",
    levels: ["N1B", "N2B", "N5B"],
    ercModules: ["Socioeconómico", "Riesgo"],
    dprType: "DPR-Logístico (O)",
  },
  {
    id: 202,
    folio: "ENR-24002",
    cpvCode: "CPV-24002",
    evaluadoId: 102,
    status: "Completed",
    owner: "Patricia Herrera",
    area: "Seguridad",
    subarea: "Patrimonial",
    templateId: 302,
    createdAt: "2026-03-17",
    levels: ["N1B", "N2B", "N3B", "N5B"],
    ercModules: ["Psicométrico", "Riesgo"],
    dprType: "DPR-Seguridad (A)",
  },
  {
    id: 203,
    folio: "ENR-24003",
    cpvCode: "CPV-24003",
    evaluadoId: 103,
    status: "Draft",
    owner: "Ricardo Salas",
    area: "Administración",
    subarea: "Finanzas",
    templateId: 303,
    createdAt: "2026-03-19",
    levels: ["N1B", "N2B", "N4B"],
    ercModules: ["Solvencia"],
    dprType: "DPR-Financiero (C)",
  },
  {
    id: 204,
    folio: "ENR-24004",
    cpvCode: "CPV-24004",
    evaluadoId: 104,
    status: "Issued",
    owner: "Patricia Herrera",
    area: "Transporte",
    subarea: "Autotransporte",
    templateId: 301,
    createdAt: "2026-03-16",
    levels: ["N1B", "N2B", "N5B"],
    ercModules: ["Autotransporte"],
    dprType: "DPR-Seguridad (O)",
  },
];

export const workLocationsMock: WorkLocation[] = [
  { id: 401, name: "Hub Reforma", address: "Paseo de la Reforma 215, CDMX", region: "Centro", occupancy: 84 },
  { id: 402, name: "Planta Querétaro", address: "Carretera 57 km 198, Querétaro", region: "Bajío", occupancy: 67 },
  { id: 403, name: "Puerto Altamira", address: "Circuito Interior Industrial 3, Tamaulipas", region: "Norte", occupancy: 73 },
  { id: 404, name: "Base Guadalajara", address: "Av. Vallarta 8890, Jalisco", region: "Occidente", occupancy: 61 },
];

export const recruitmentRankingMock = [
  { evaluado: "Carlos Rivera", postalCode: "01219", distanceKm: 4.8, etaMinutes: 19, source: "N2B", transportTimes: { auto: 19, publico: 36 } },
  { evaluado: "Mónica Trujillo", postalCode: "76120", distanceKm: 9.4, etaMinutes: 27, source: "BEST", transportTimes: { auto: 27, publico: 48 } },
  { evaluado: "Sandra León", postalCode: "11529", distanceKm: 11.1, etaMinutes: 33, source: "N1B", transportTimes: { auto: 33, publico: 57 } },
  { evaluado: "Dalia Moreno", postalCode: "44100", distanceKm: 13.9, etaMinutes: 41, source: "BEST", transportTimes: { auto: 41, publico: 64 } },
];

export const credentialTemplatesMock = [
  { id: 501, name: "Credencial estándar", description: "Acceso regular con vigencia anual.", status: "Activa", color: "#0f172a" },
  { id: 502, name: "Credencial transporte", description: "Incluye campo de licencia y unidad.", status: "Activa", color: "#0369a1" },
  { id: 503, name: "Credencial visitante", description: "Acceso temporal con marca de agua", status: "Borrador", color: "#475569" },
];

export const credentialsMock = [
  { id: 601, evaluado: "Carlos Rivera", folio: "CRD-2026-001", template: "Credencial estándar", status: "Emitida", validTo: "2027-03-18" },
  { id: 602, evaluado: "Mónica Trujillo", folio: "CRD-2026-002", template: "Credencial transporte", status: "Emitida", validTo: "2027-03-10" },
  { id: 603, evaluado: "Sandra León", folio: "CRD-2026-003", template: "Credencial estándar", status: "Revisión", validTo: "2026-10-02" },
];

export const printOrdersMock = [
  { id: 701, folio: "ORD-IMP-2401", template: "Credencial estándar", items: 25, status: "En producción" },
  { id: 702, folio: "ORD-IMP-2402", template: "Credencial transporte", items: 12, status: "Entregada" },
];

export const auditLogMock = [
  { id: 801, action: "Plantilla actualizada", entity: "Credencial", author: "Patricia Herrera", timestamp: "Hoy 09:12" },
  { id: 802, action: "Orden física generada", entity: "Impresión", author: "Luis Mendoza", timestamp: "Hoy 08:34" },
  { id: 803, action: "Reimpresión solicitada", entity: "Credencial", author: "Ricardo Salas", timestamp: "Ayer 18:15" },
];

export const billingPeriodsMock: BillingPeriod[] = [
  {
    id: 901,
    label: "Marzo 2026",
    status: "PENDIENTE",
    total: 284500,
    emitted: 342,
    completed: 296,
    dueDate: "2026-04-10",
    companyName: "TrustScout MX",
    lines: [
      { label: "N1B - Autenticación", category: "Identidad", emitted: 96, completed: 91, amount: 62400 },
      { label: "ERC - Riesgo", category: "ERC", emitted: 74, completed: 68, amount: 88800 },
      { label: "DPR", category: "DPR", emitted: 52, completed: 49, amount: 78000 },
      { label: "Credencial digital", category: "Credencialización", emitted: 74, completed: 74, amount: 55300 },
    ],
  },
  {
    id: 902,
    label: "Febrero 2026",
    status: "PAGADO",
    total: 261800,
    emitted: 318,
    completed: 281,
    dueDate: "2026-03-10",
    companyName: "TrustScout MX",
    lines: [
      { label: "N1B - Autenticación", category: "Identidad", emitted: 88, completed: 84, amount: 57200 },
      { label: "ERC - Solvencia", category: "ERC", emitted: 69, completed: 63, amount: 75900 },
      { label: "DPR", category: "DPR", emitted: 48, completed: 46, amount: 72000 },
      { label: "Credencial digital", category: "Credencialización", emitted: 76, completed: 76, amount: 56700 },
    ],
  },
  {
    id: 903,
    label: "Enero 2026",
    status: "VENCIDO",
    total: 248200,
    emitted: 301,
    completed: 265,
    dueDate: "2026-02-10",
    companyName: "TrustScout MX",
    lines: [
      { label: "N2B - Verificación documental", category: "Identidad", emitted: 91, completed: 83, amount: 59150 },
      { label: "ERC - Psicométrico", category: "ERC", emitted: 61, completed: 59, amount: 67100 },
      { label: "DPR", category: "DPR", emitted: 43, completed: 42, amount: 64500 },
      { label: "Credencial física", category: "Credencialización", emitted: 70, completed: 70, amount: 57450 },
    ],
  },
];

export function findUserByCredentials(loginPerson: LoginPerson) {
  try {
    
    return apiLoginPerson(loginPerson);



  }catch (error) {
    return null;
  }
}

export function getUserById(id: number) {
  return usersMock.find((user) => user.id === id) ?? null;
}


export function getEnrollmentById(id: number) {
  return enrollmentsMock.find((enrollment) => enrollment.id === id) ?? null;
}

export function getTemplateById(id: number) {
  return templatesMock.find((template) => template.id === id) ?? null;
}

export function findOnboardingInviteByToken(token?: string) {
  return onboardingInvitesMock.find((invite) => invite.token === token) ?? null;
}

export function verifyOnboardingIdentity(token: string, curp: string, phone: string) {
  const invite = findOnboardingInviteByToken(token);
  return invite ? invite.curp === curp && invite.phone === phone : false;
}
