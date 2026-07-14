import type { ComponentType } from "react";
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  FileText,
  LayoutDashboard,
  Map,
  Receipt,
  ShieldCheck,
  UserCog,
  Users,
  Building2,
  
} from "lucide-react";
import type { ModulePermissions } from "@/mock/console-data";
import { DashboardPage } from "@/features/dashboard/dashboard-page";
import { EvaluadosPage } from "@/features/evaluados/evaluados-page";
import { EvaluadoProfilePage } from "@/features/evaluados/evaluado-profile-page";
import { EnrollmentsPage } from "@/features/enrollments/enrollments-page";
import { NewEnrollmentPage } from "@/features/enrollments/new-enrollment-page";
import { TemplatesPage } from "@/features/templates/templates-page";
import { RecruitmentPage } from "@/features/recruitment/recruitment-page";
import { CredentialingPage } from "@/features/credentialing/credentialing-page";
import { BillingPage } from "@/features/billing/billing-page";
import { GeneralAnalyticsPage } from "@/features/analytics/general/general-analytics-page";
import { DprAnalyticsPage } from "@/features/analytics/dpr/dpr-analytics-page";
import { ErcAnalyticsPage } from "@/features/analytics/erc/erc-analytics-page";
import { UsersPage } from "@/features/users/users-page";
import { UserProfilePage } from "@/features/users/user-profile-page";
import { LoginPage } from "@/features/auth/login-page";
import { OnboardingVerifyPage } from "@/features/onboarding/onboarding-verify-page";
import { OnboardingSetPasswordPage } from "@/features/onboarding/onboarding-set-password-page";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { EmpresaProfilePage } from "@/features/evaluados/empresaProfile-page";

export type RouteParams = Record<string, string>;



export type AppRoute = {
  path: string;
  title: string;
  description: string;
  navigationLabel: string;
  IconMaster?: ComponentType<{ className?: string }>;
  masterNavigationLabel?: string;
  icon?: ComponentType<{ className?: string }>;
  showInSidebar?: boolean;
  activePrefix?: string;
  isPublic?: boolean;
  areaNavigationLabel?: string;
  seniorNavigationLabel?: string;
  permKey?: keyof ModulePermissions;
  element: ComponentType<any>;
  elementMasterArea?: ComponentType<any>;
};

export const appRoutes: AppRoute[] = [
  {
    path: "/login",
    title: "Acceso",
    description: "Ingreso a la consola TrustScout.",
    navigationLabel: "Login",
    isPublic: true,
    element: LoginPage,
  },
  {
    path: "/onboarding/:token/password",
    title: "Activación de cuenta",
    description: "Definición de contraseña inicial.",
    navigationLabel: "Onboarding",
    isPublic: true,
    element: OnboardingSetPasswordPage,
  },
  {
    path: "/onboarding/:token",
    title: "Verificación de identidad",
    description: "Validación previa a la activación de cuenta.",
    navigationLabel: "Onboarding",
    isPublic: true,
    element: OnboardingVerifyPage,
  },
  {
    path: "/",
    title: "Panel estadistico",
    description: "Indicadores, actividad reciente, alertas y acciones rápidas",
    navigationLabel: "Panel Estadistico",
    icon: LayoutDashboard,
    showInSidebar: true,
    activePrefix: "/",
    permKey: "dashboard",
    element: DashboardPage,
  },
  {
    path: "/evaluados",
    title: "Evaluados",
    description: "Directorio, filtros, vista lista y tarjetas.",
    navigationLabel: "Evaluados",
    masterNavigationLabel: "Empresas",
    areaNavigationLabel: "Sucursales",
    seniorNavigationLabel: "Empresas",
    icon: Users,
    IconMaster: Building2,
    showInSidebar: true,
    activePrefix: "/evaluados",
    permKey: "evaluados",
    element: EvaluadosPage,
  },
   {
    path: "/evaluadosbs/:name",
    title: "Evaluados",
    description: "Directorio, filtros, vista lista y tarjetas.",
    navigationLabel: "Evaluados",
    masterNavigationLabel: "Empresas",
    areaNavigationLabel: "Sucursales",
    icon: Users,
    IconMaster: Building2,
    showInSidebar: false,
    activePrefix: "/evaluados",
    permKey: "evaluados",
    element: EvaluadosPage,
  },
  {
    path: "/evaluados/:id",
    title: "Perfil de evaluado",
    description: "General, Reportes, ERC y documentos.",
    navigationLabel: "Evaluados",
    activePrefix: "/evaluados",
    permKey: "evaluados",
    element: EvaluadoProfilePage,
  },
  {
    path: "/empresas/:id",
    title: "Perfil de empresa",
    description: "General, Reportes, ERC y documentos.",
    navigationLabel: "Empresas",
    activePrefix: "/empresas",
    permKey: "evaluados",
    element: EmpresaProfilePage,
  },
  {
    path: "/enrollments",
    title: "Procesos",
    description: "Listado y seguimiento de procesos CPV.",
    navigationLabel: "Procesos",
    icon: ClipboardList,
    showInSidebar: true,
    activePrefix: "/enrollments",
    permKey: "enrollment",
    element: EnrollmentsPage,
  },
  {
    path: "/enrollments/new",
    title: "Nuevo proceso",
    description: "Seleccion de personas, plantillas y procesos",
    navigationLabel: "Procesos",
    activePrefix: "/enrollments",
    permKey: "enrollment",
    element: NewEnrollmentPage,
  },
  {
    path: "/templates",
    title: "Templates",
    description: "Templates de procesos y catálogo de áreas.",
    navigationLabel: "Templates",
    icon: FileText,
    showInSidebar: true,
    activePrefix: "/templates",
    permKey: "templates",
    element: TemplatesPage,
  },
  {
    path: "/recruitment",
    title: "Reclutamiento Inteligente",
    description: "Mapa de calor, proximidad, clasificación, ubicaciones de trabajo",
    navigationLabel: "Reclutamiento Inteligente",
    icon: Map,
    showInSidebar: true,
    activePrefix: "/recruitment",
    permKey: "reclutamientoInteligente",
    element: RecruitmentPage,
  },
  {
    path: "/credentialing",
    title: "Credencialización",
    description: "Administración de personal y plantillas, gestión de emisiones físicas y seguimiento de auditoría.",
    navigationLabel: "Credencialización",
    icon: CreditCard,
    showInSidebar: true,
    activePrefix: "/credentialing",
    permKey: "credencializacion",
    element: CredentialingPage,
  },
  {
    path: "/billing",
    title: "Facturación",
    description: "Descripción general, desglose, histórico y precios.",
    navigationLabel: "Facturación",
    icon: Receipt,
    showInSidebar: true,
    activePrefix: "/billing",
    permKey: "facturacion",
    element: BillingPage,
  },
  {
    path: "/analytics",
    title: "Analítica General",
    description: "Indicadores globales y distribución operativa",
    navigationLabel: "Analítica",
    icon: BarChart3,
    showInSidebar: true,
    activePrefix: "/analytics",
    permKey: "analitica",
    element: GeneralAnalyticsPage,
  },
  {
    path: "/analytics/general",
    title: "Analítica General",
    description: "Indicadores globales y distribución operativa",
    navigationLabel: "Analítica",
    activePrefix: "/analytics",
    permKey: "analitica",
    element: GeneralAnalyticsPage,
  },
  {
    path: "/analytics/dpr",
    title: "Analítica DPR",
    description: "Distribución, matriz generacional y personal riesgoso.",
    navigationLabel: "Analítica",
    activePrefix: "/analytics",
    permKey: "analitica",
    element: DprAnalyticsPage,
  },
  {
    path: "/analytics/erc",
    title: "Analítica ERC",
    description: "Socioeconómico, psicométrico, solvencia, riesgo y autotransporte.",
    navigationLabel: "Analítica",
    activePrefix: "/analytics",
    permKey: "analitica",
    element: ErcAnalyticsPage,
  },
  {
    path: "/users",
    title: "Usuarios",
    description: "Listado, permisos, estado, invitaciones y UPIN.",
    navigationLabel: "Usuarios",
    icon: UserCog,
    showInSidebar: true,
    activePrefix: "/users",
    permKey: "usuarios",
    element: UsersPage,
  },
  {
    path: "/users/:id",
    title: "Perfil de usuario",
    description: "Información personal, rol, permisos y estado.",
    navigationLabel: "Usuarios",
    activePrefix: "/users",
    permKey: "usuarios",
    element: UserProfilePage,
  },
];

export const notFoundRoute: AppRoute = {
  path: "*",
  title: "Página no encontrada",
  description: "La ruta solicitada no existe dentro de la consola.",
  navigationLabel: "404",
  element: NotFoundPage,
};
