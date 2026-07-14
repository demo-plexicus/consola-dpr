import type {
  AnalyticsAreaOption,
  AnalyticsCollaborator,
} from "@/features/analytics/types";

export const analyticsPresets = [
  "Todo",
  "7 días",
  "30 días",
  "90 días",
  "Año actual",
] as const;

export const analyticsAreas: AnalyticsAreaOption[] = [
  { name: "Operaciones", subareas: [] },
  { name: "Seguridad", subareas: [] },
  { name: "Administración", subareas: [] },
  { name: "Tecnología", subareas: [] },
];

export const analyticsCollaborators: AnalyticsCollaborator[] = [
  {
    id: 101,
    fullName: "Valeria Castañeda León",
    ninOrCurp: "VALC970531HDFZNH07",
    gender: "Mujer",
  },
  {
    id: 102,
    fullName: "Jorge Mena Soto",
    ninOrCurp: "MESJ900210HDFNRR01",
    gender: "Hombre",
  },
  {
    id: 103,
    fullName: "Paola Ruiz Lara",
    ninOrCurp: "RULP920824MDFZRA02",
    gender: "Mujer",
  },
  {
    id: 104,
    fullName: "Óscar Delgado Pineda",
    ninOrCurp: "DEPO880119HDFLNS03",
    gender: "Hombre",
  },
];
