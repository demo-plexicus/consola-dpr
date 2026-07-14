import { analyticsAreas } from "@/features/analytics/mock/filters.mock";

export interface GeneralAnalytics {
  areas: typeof analyticsAreas;
  overview: {
    totalCpvGenerados: number;
    totalColaboradores: number;
  };
  trend: {
    label: string;
    count: number;
  }[];
  classification: {
    label: string;
    generated: number;
    completed: number;
  }[];
  reliability: {
    label: string;
    count: number;
    percentage: number;
    color: string;
  }[];
}