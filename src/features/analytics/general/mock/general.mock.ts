import { analyticsAreas } from "@/features/analytics/mock/filters.mock";

export type GeneralTrendPoint = {
  label: string;
  count: number;
};

export type GeneralClassificationRow = {
  label: string;
  generated: number;
  completed: number;
};

export type GeneralReliabilityPoint = {
  label: string;
  count: number;
  percentage: number;
  color: string;
};

export type GeneralAnalyticsMock = {
  areas: typeof analyticsAreas;
  overview: {
    totalCpvGenerados: number;
    totalColaboradores: number;
  };
  trend: GeneralTrendPoint[];
  classification: GeneralClassificationRow[];
  reliability: GeneralReliabilityPoint[];
};

export const generalAnalyticsMock: GeneralAnalyticsMock = {
  areas: analyticsAreas,
  overview: {
    totalCpvGenerados: 1248,
    totalColaboradores: 918,
  },
  trend: [
    { label: "Semana 1", count: 138 },
    { label: "Semana 2", count: 166 },
    { label: "Semana 3", count: 182 },
    { label: "Semana 4", count: 204 },
    { label: "Semana 5", count: 251 },
    { label: "Semana 6", count: 307 },
  ],
  classification: [
    { label: "Enrolamientos", generated: 368, completed: 312 },
    { label: "ERC", generated: 294, completed: 248 },
    { label: "DPR", generated: 252, completed: 211 },
    { label: "Documentos", generated: 198, completed: 176 },
    { label: "Credencial", generated: 136, completed: 121 },
  ],
  reliability: [
    { label: "Muy Confiable", count: 318, percentage: 35, color: "#16a34a" },
    { label: "Confiable", count: 274, percentage: 30, color: "#22c55e" },
    { label: "En Seguimiento", count: 198, percentage: 22, color: "#f59e0b" },
    { label: "Alerta", count: 128, percentage: 13, color: "#ef4444" },
  ],
};
