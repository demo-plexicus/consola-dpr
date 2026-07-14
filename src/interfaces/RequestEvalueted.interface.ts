export interface GetAllSize {
    total:           number;
    listUserProfile: PersonEvalueted[];
}


export interface PersonEvalueted {
    address:          string;
    area:             string;
    avatarUrl:        string;
    selfie:           string;
    birthDate:        Date;
    country:          string;
    cpvHistory:       CpvHistory[];
    curp:             string;
    documents:        Document[];
    dprType:          string;
    email:            string;
    emergencyContact: string;
    ercModules:       string[];
    fullName:         string;
    id:               number;
    internalId:       string;
    lastActivity:     string;
    nationality:      string;
    occupation:       string;
    phone:            string;
    processLevels:    string[];
    riskLevel:        string;
    status:           string;
    subarea:          string;
}

export interface CpvHistory {
    area:            string;
    cpvCode:         string;
    createdAt:       string;
    documents:       null;
    dpr:             null;
    dprType:         string;
    ercEvaluations:  ErcEvaluation[];
    ercModules:      string[];
    id:              number;
    identityModules: IdentityModule[];
    levels:          string[];
    status:          string;
    subarea:         string;
    templateName:    string;
}

export interface ErcEvaluation {
    cpvCode:        string;
    createdAt:      string;
    detailSections: DetailSection[];
    highlights:     string[];
    id:             number;
    pdfAvailable:   boolean;
    reportStatus:   string;
    score:          string;
    status:         string;
    summary:        string;
    type:           string;
}

export interface DetailSection {
    rows:  Row[];
    title: string;
}

export interface Row {
    label: string;
    mono:  boolean;
    tone:  null | string;
    value: string;
}

export interface IdentityModule {
    code:           string;
    detailSections: DetailSection[];
    indicators:     Indicator[];
    status:         string;
    subtitle:       string;
    title:          string;
    updatedAt:      string;
}

export interface Indicator {
    label: string;
    value: string;
}

export interface Document {
    label:  string;
    status: string;
}
