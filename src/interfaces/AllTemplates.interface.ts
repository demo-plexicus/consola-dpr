export interface AllTemplates {
    id:          string;
    name:        string;
    description: string;
    levels:      string[];
    ercModules:  string[];
    dprType:     string;
    linkedAreas: any[];
    status: "Activo" | "Borrador";
    version:     string;
    updatedAt:   string;
    price:       Record<string, string>;
}
