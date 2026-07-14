import { SetStateAction } from "react";

export interface listUser{
    curp:       string;
    id:         number;
    folio:      string;
    cpvCode:    string;
    evaluadoId: number;
    status:     "Draft" | "Issued" | "In Progress" | "Completed";
    owner:      string;
    area:       string;
    subarea:    string;
    templateId: number;
    createdAt:  string;
    levels:     string[];
    ercModules: string[];
    dprType:    string;
}

export interface GetAllRequest {
    total:      number;
    totalPages: number;
    listUserRecord: listUser[];
}
