export type ErcTabKey =
  | "socioeconomico"
  | "psicometrico"
  | "solvencia"
  | "riesgo"
  | "autotransporte";

export type AnalyticsAreaOption = {
  name: string;
  subareas: string[];
};

export type AnalyticsCollaborator = {
  id: number;
  fullName: string;
  ninOrCurp: string;
  gender: "Hombre" | "Mujer";
};
