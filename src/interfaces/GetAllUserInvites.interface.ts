export interface UserInvites {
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


export interface ModulePermissions {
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
