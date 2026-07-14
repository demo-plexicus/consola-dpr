import { analyticsAreas, analyticsCollaborators } from "@/features/analytics/mock/filters.mock";

export const dprBranchMeta = [
  { key: "CRIMEN_ORGANIZADO", label: "Crimen organizado", color: "#2563eb" },
  { key: "ROBO_FRAUDE", label: "Robo y fraude", color: "#14b8a6" },
  { key: "VIDA_LIBERTAD_INTEGRIDAD", label: "Vida, libertad e integridad", color: "#8b5cf6" },
  { key: "FUGA_INFO_CIBER", label: "Fuga info / cibernético", color: "#f59e0b" },
  { key: "DROGAS_ILEGALES", label: "Drogas ilegales", color: "#ef4444" },
  { key: "BENEFICIOS_ILICITOS_LABORALES", label: "Beneficios ilícitos", color: "#0f766e" },
] as const;

export type DprBranchKey = (typeof dprBranchMeta)[number]["key"];

export type DprDistributionCategory = {
  key: string;
  label: string;
  count: number;
  percentage: number;
  color: string;
};

export type DprGenerationRow = {
  generation: "B" | "X" | "M" | "Z";
  count: number;
  dprType: string;
  collaboratorId: number;
  gender: "Hombre" | "Mujer";
  branches: Array<{ key: DprBranchKey; avg: number }>;
};

export type DprHighRiskBranch = {
  key: DprBranchKey;
  label: string;
  totalCases: number;
  collaborators: Array<{
    id: number;
    fullName: string;
    value: number;
    dprType: string;
    gender: "Hombre" | "Mujer";
  }>;
};

export type DprAnalyticsMock = {
  areas: typeof analyticsAreas;
  collaborators: typeof analyticsCollaborators;
  dprTypes: string[];
  distribution: {
    averageScore: number;
    categories: DprDistributionCategory[];
  };
  matrix: {
    summary: {
      averageAge: number;
      maxAge: number;
      minAge: number;
      totalDprCompleted: number;
      averageDprScore: number;
    };
    generations: DprGenerationRow[];
  };
  highRisk: {
    branches: DprHighRiskBranch[];
  };
};

export const dprAnalyticsMock: DprAnalyticsMock = {
  areas: analyticsAreas,
  collaborators: analyticsCollaborators,
  dprTypes: ["Todos", "DPR Integral", "DPR Operativo", "DPR Ejecutivo"],
  distribution: {
    averageScore: 68,
    categories: [
      { key: "MUY_MALO", label: "Muy Malo", count: 21, percentage: 7, color: "#7f1d1d" },
      { key: "MALO", label: "Malo", count: 38, percentage: 12, color: "#dc2626" },
      { key: "REGULAR", label: "Regular", count: 76, percentage: 24, color: "#f59e0b" },
      { key: "BUENO", label: "Bueno", count: 108, percentage: 34, color: "#14b8a6" },
      { key: "MUY_BUENO", label: "Muy Bueno", count: 74, percentage: 23, color: "#15803d" },
    ],
  },
  matrix: {
    summary: {
      averageAge: 34,
      maxAge: 58,
      minAge: 21,
      totalDprCompleted: 317,
      averageDprScore: 68,
    },
    generations: [
      {
        generation: "B",
        count: 46,
        dprType: "DPR Ejecutivo",
        collaboratorId: 104,
        gender: "Hombre",
        branches: [
          { key: "CRIMEN_ORGANIZADO", avg: 3.2 },
          { key: "ROBO_FRAUDE", avg: 6.7 },
          { key: "VIDA_LIBERTAD_INTEGRIDAD", avg: 4.8 },
          { key: "FUGA_INFO_CIBER", avg: 2.9 },
          { key: "DROGAS_ILEGALES", avg: 2.1 },
          { key: "BENEFICIOS_ILICITOS_LABORALES", avg: 5.3 },
        ],
      },
      {
        generation: "X",
        count: 78,
        dprType: "DPR Integral",
        collaboratorId: 102,
        gender: "Hombre",
        branches: [
          { key: "CRIMEN_ORGANIZADO", avg: 4.1 },
          { key: "ROBO_FRAUDE", avg: 7.8 },
          { key: "VIDA_LIBERTAD_INTEGRIDAD", avg: 5.4 },
          { key: "FUGA_INFO_CIBER", avg: 4.2 },
          { key: "DROGAS_ILEGALES", avg: 3.7 },
          { key: "BENEFICIOS_ILICITOS_LABORALES", avg: 6.9 },
        ],
      },
      {
        generation: "M",
        count: 126,
        dprType: "DPR Operativo",
        collaboratorId: 101,
        gender: "Mujer",
        branches: [
          { key: "CRIMEN_ORGANIZADO", avg: 5.6 },
          { key: "ROBO_FRAUDE", avg: 8.7 },
          { key: "VIDA_LIBERTAD_INTEGRIDAD", avg: 6.1 },
          { key: "FUGA_INFO_CIBER", avg: 5.4 },
          { key: "DROGAS_ILEGALES", avg: 4.6 },
          { key: "BENEFICIOS_ILICITOS_LABORALES", avg: 7.5 },
        ],
      },
      {
        generation: "Z",
        count: 67,
        dprType: "DPR Operativo",
        collaboratorId: 103,
        gender: "Mujer",
        branches: [
          { key: "CRIMEN_ORGANIZADO", avg: 6.8 },
          { key: "ROBO_FRAUDE", avg: 9.4 },
          { key: "VIDA_LIBERTAD_INTEGRIDAD", avg: 7.3 },
          { key: "FUGA_INFO_CIBER", avg: 6.7 },
          { key: "DROGAS_ILEGALES", avg: 5.8 },
          { key: "BENEFICIOS_ILICITOS_LABORALES", avg: 8.6 },
        ],
      },
    ],
  },
  highRisk: {
    branches: [
      {
        key: "ROBO_FRAUDE",
        label: "Robo y fraude",
        totalCases: 4,
        collaborators: [
          { id: 101, fullName: "Valeria Castañeda León", value: 10.1, dprType: "DPR Operativo", gender: "Mujer" },
          { id: 102, fullName: "Jorge Mena Soto", value: 9.7, dprType: "DPR Integral", gender: "Hombre" },
          { id: 104, fullName: "Óscar Delgado Pineda", value: 9.4, dprType: "DPR Ejecutivo", gender: "Hombre" },
          { id: 103, fullName: "Paola Ruiz Lara", value: 8.9, dprType: "DPR Operativo", gender: "Mujer" },
        ],
      },
      {
        key: "FUGA_INFO_CIBER",
        label: "Fuga info / cibernético",
        totalCases: 3,
        collaborators: [
          { id: 104, fullName: "Óscar Delgado Pineda", value: 8.8, dprType: "DPR Ejecutivo", gender: "Hombre" },
          { id: 102, fullName: "Jorge Mena Soto", value: 8.2, dprType: "DPR Integral", gender: "Hombre" },
          { id: 101, fullName: "Valeria Castañeda León", value: 7.9, dprType: "DPR Operativo", gender: "Mujer" },
        ],
      },
      {
        key: "BENEFICIOS_ILICITOS_LABORALES",
        label: "Beneficios ilícitos",
        totalCases: 3,
        collaborators: [
          { id: 103, fullName: "Paola Ruiz Lara", value: 9.1, dprType: "DPR Operativo", gender: "Mujer" },
          { id: 101, fullName: "Valeria Castañeda León", value: 8.7, dprType: "DPR Operativo", gender: "Mujer" },
          { id: 104, fullName: "Óscar Delgado Pineda", value: 8.4, dprType: "DPR Ejecutivo", gender: "Hombre" },
        ],
      },
    ],
  },
};
