export interface InfoPerson {
    status:        number;
    consoleUserId: string;
    personId:      string;
    authAccountId: string;
    curp:          string;
    firstName:     string;
    lastName1:     string;
    lastName2:     string;
    email:         string;
    phone:         string;
    roleCode:      string;
    roleName:      string;
    source:        string;
    active:        boolean;
    program:       string;
    communityId:   null;
    lastLoginAt:   string;
    companies:     companies[];
    createdAt:     string;
    updatedAt:     string;
    permissions:   Permissions;
    message:       string;
}

export interface Permissions {
    analitica:                boolean;
    credencializacion:        boolean;
    dashboard:                boolean;
    enrollment:               boolean;
    evaluados:                boolean;
    facturacion:              boolean;
    reclutamientoInteligente: boolean;
    templates:                boolean;
    usuarios:                 boolean;
}

export interface companies {
    assignment: any;
    roleInHierarchy: string;
    companyId:          string;
    rfc:                string;
    legalName:          string;
    industrySector:     string;
    registrationStatus: string;
    program:            string;
    communityId:        null;
    contactName:        string;
    contactEmail:       string;
    contactPhone:       string;
    primaryContact:     boolean;
}
