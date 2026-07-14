

export type DprRecord = {
  type: string | null;
  status: "No enviado" | "Pendiente" | "Completado";
  score: number | null;
  branches: Array<{
    key: string;
    label: string;
    percent: number | null;
    level: "Muy bajo" | "Bajo" | "Medio bajo" | "Medio crítico" | "Medio alto" | "Alto" | "Alto crítico";
  }>;
  detailSections?: DetailSection[];
};


export interface GetInfoByID {
    avatarUrl:        string;
    id:               number;
    fullName:         string;
    curp:             string;
    internalId:       string;
    country:          string;
    email:            string;
    phone:            string;
    area:             string;
    selfie:           string;
    subarea:          string;
    status:           string;
    processLevels:    string[];
    ercModules:       string[];
    dprType:          string;
    lastActivity:     string;
    riskLevel:        string;
    documents:        Document[];
    birthDate:        Date;
    nationality:      string;
    address:          string;
    emergencyContact: string;
    occupation:       string;
    cpvHistory:       ProcessRecord[];
    cpv:              string;
    representante_calle: string;
    representante_colonia: string;
    representante_cp: string;
    representante_email: string;
    representante_ext: string;
    representante_inte: string;
    representante_tel: string;

}

export interface ProcessRecord {
    id:              number;
    cpvCode:         string;
    status:          string;
    createdAt:       string;
    area:            string;
    subarea:         string;
    templateName:    string;
    levels:          string[];
    ercModules:      string[];
    dprType:         string;
    identityModules: IdentityModule[];
    ercEvaluations:  ErcEvaluation[];
    dpr:             DprRecord;
    documents: Array<{
      document: string | undefined; id: string; title: string; category: string; status: "Vigente" | "Pendiente" | "Observado"; uploadedAt: string 
}>;
}




export interface ErcEvaluation {
    id:             number;
    type:           string;
    status:         "Completado" | "En proceso" | "Pendiente";
    cpvCode:        string;
    createdAt:      string;
    score:          string;
    summary:        string;
    highlights:     string[];
    reportStatus:   "PDF disponible" | "Pendiente" | "Sin reporte";
    pdfAvailable?:   boolean;
    detailSections?: DetailSection[];
}

export interface DetailSection {
    title: string;
      rows: Array<{
    label: string;
    value: string;
    tone?: "neutral" | "success" | "warning" | "danger";
    mono?: boolean;
  }>;
}



export interface Row {
    label: string;
    value: string;
    mono:  boolean;
    tone:  null | string;
}

export interface IdentityModule {
    code:           string;
    title:          string;
    subtitle:       string;
    status:          "Completado" | "En proceso" | "Pendiente" | "Observado";
    updatedAt:      string;
    indicators:   Array<{ label: string; value: string }>;
    detailSections: DetailSection[];
}

export interface Indicator {
    label: string;
    value: string;
}

export interface Document {
  label: string;
  status: string; 
}
