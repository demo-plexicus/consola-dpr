import { analyticsAreas, analyticsCollaborators } from "@/features/analytics/mock/filters.mock";

export type ErcLevel = "A/B" | "C+" | "C" | "D+" | "D/E";

export type AreaLevel = {
  key: string;
  label: string;
  value: number;
};

export const socioeconomicAreas = [
  { key: "vivienda", label: "Vivienda" },
  { key: "salud", label: "Salud" },
  { key: "educacion", label: "Educación" },
  { key: "patrimonio", label: "Patrimonio" },
  { key: "movilidad", label: "Movilidad" },
] as const;

export const aptitudeAreas = [
  { key: "analitico", label: "Analítico" },
  { key: "ejecucion", label: "Ejecución" },
  { key: "servicio", label: "Servicio" },
  { key: "liderazgo", label: "Liderazgo" },
  { key: "adaptabilidad", label: "Adaptabilidad" },
] as const;

export const riskAreas = [
  { key: "contexto", label: "Contexto personal" },
  { key: "consistencia", label: "Consistencia" },
  { key: "conducta", label: "Conducta" },
  { key: "redes", label: "Entorno social" },
  { key: "legal", label: "Cumplimiento" },
] as const;

export const transportAreas = [
  { key: "conocimientoGeneralPct", label: "Conocimiento general", color: "#6366f1" },
  { key: "alcoholDrogasPct", label: "Alcohol y drogas", color: "#22c55e" },
  { key: "peatonesBicicletasPct", label: "Peatones y bicicletas", color: "#f59e0b" },
  { key: "fatigaManejoDefensivoPct", label: "Fatiga y manejo defensivo", color: "#f97316" },
  { key: "interseccionesSenalizacionPct", label: "Intersecciones y señalización", color: "#3b82f6" },
] as const;

type SocioLevel = "E" | "D" | "D+" | "C-" | "C" | "C+" | "AB";
type SocioLevelDist = { level: SocioLevel; count: number; percentage: number };
type SocioMetricStat = { avg: number | null; min: number | null; max: number | null };
type SocioOverview = {
  totalCompleted: number;
  levelDistribution: SocioLevelDist[];
  areaDistributions: {
    ingreso: SocioLevelDist[];
    educacion: SocioLevelDist[];
    digitalizacion: SocioLevelDist[];
    vivienda: SocioLevelDist[];
    ubicacion: SocioLevelDist[];
  };
  economiaDigital: Record<
    | "telefonoCelular"
    | "television"
    | "internetFijo"
    | "computadora"
    | "telefonoInteligente"
    | "internetMovil"
    | "motocicletaPropia"
    | "tabletaElectronica"
    | "vehiculoPropio"
    | "viviendaPropia",
    { yesCount: number; noCount: number; yesPct: number; noPct: number }
  >;
  ingresoFamiliarDistribution: Array<{ label: string; count: number; percentage: number }>;
  ingresoPersonalDistribution: Array<{ label: string; count: number; percentage: number }>;
  metrics: {
    estructuraFamiliar: SocioMetricStat;
    patrimonioDeclarado: SocioMetricStat;
    zonificacionVivienda: SocioMetricStat;
  };
};

type SocioIndividual = {
  evaluado: { id: number; fullName: string; ninOrCurp: string };
  overallSocioeconomicLevel: SocioLevel;
  areas: Record<"ingreso" | "educacion" | "digitalizacion" | "vivienda" | "ubicacion", SocioLevel>;
  economiaDigital: Record<
    | "telefonoCelular"
    | "television"
    | "internetFijo"
    | "computadora"
    | "telefonoInteligente"
    | "internetMovil"
    | "motocicletaPropia"
    | "tabletaElectronica"
    | "vehiculoPropio"
    | "viviendaPropia",
    boolean
  >;
  ingresoFamiliar: number;
  ingresoPersonal: number;
  estructuraFamiliar: number;
  patrimonioDeclarado: number;
  zonificacionVivienda: number;
};

type PsicoOverview = {
  totalCompleted: number;
  averages: {
    adecuacionPerfilPct: number | null;
    tiempoRealizacionMin: number | null;
    CE: number | null;
    RO: number | null;
    AC: number | null;
    AE: number | null;
    resolucionProblemasPct: number | null;
    autogestionPct: number | null;
    colaboracionPct: number | null;
    comunicacionAsertivaPct: number | null;
    gestionEmocionalPct: number | null;
  };
  perfilPredominanteDistribution: Array<{ key: string; label: string; count: number; percentage: number }>;
  tendenciaDistribution: Array<{ key: string; label: string; count: number; percentage: number }>;
};

type PsicoIndividual = {
  evaluado: { id: number; fullName: string; ninOrCurp: string };
  adecuacionPerfilPct: number;
  perfilAptitudes: { CE: number; RO: number; AC: number; AE: number };
  areasEvaluadas: {
    resolucionProblemasPct: number | null;
    autogestionPct: number | null;
    colaboracionPct: number | null;
    comunicacionAsertivaPct: number | null;
    gestionEmocionalPct: number | null;
  };
  tiempoRealizacionMin: number;
  perfilPredominante: string;
  tendencia: string;
};

type SolvenciaOverview = {
  totalCompleted: number;
  kpis: {
    ingresoMensualPromedio: number | null;
    gastoMensualPromedio: number | null;
    deudaMensualBuroPromedio: number | null;
    scoreCrediticioPromedio: number | null;
    capacidadAhorroPctPromedio: number | null;
  };
  ingresoDistribution: {
    comprobableTotal: number;
    noComprobableTotal: number;
    comprobablePct: number;
    noComprobablePct: number;
    comprobablePromedio: number | null;
    noComprobablePromedio: number | null;
  };
  gastoDistribution: Array<{ key: string; label: string; avgAmount: number; pctIngreso: number }>;
  creditProfile: {
    antiguedadPromedio: number | null;
    numeroCreditosPromedio: number | null;
    deudaTotalPromedio: number | null;
    scoreCrediticioPromedio: number | null;
    categoriaFrecuente: string;
  };
  indicadores: {
    actividadInformalPct: number | null;
    capacidadEndeudamientoPct: number | null;
    aportacionDeudaTotalPct: number | null;
  };
  capacidadAhorro: {
    pctPromedio: number | null;
    prestamoSugeridoMin: number | null;
    prestamoSugeridoMax: number | null;
  };
  tendenciaDistribution: Array<{ buroStatus: string; count: number; percentage: number }>;
};

type SolvenciaIndividual = {
  evaluado: { id: number; fullName: string; ninOrCurp: string };
  ingresoMensualTotal: number;
  ingresoComprobable: number;
  ingresoNoComprobable: number;
  gastoMensualTotal: number;
  gastoAlimentos: number;
  gastoRopa: number;
  gastoVivienda: number;
  gastoLimpieza: number;
  gastoSalud: number;
  gastoTransporte: number;
  gastoEducacion: number;
  gastoCuidados: number;
  gastoOtros: number;
  deudaMensualBuro: number;
  antiguedadCrediticiaAnios: number;
  numeroCreditos: number;
  deudaTotal: number;
  scoreCrediticio: number | null;
  buroStatus: string;
  capacidadAhorroPct: number;
  capacidadEndeudamientoPct: number;
  actividadInformalPct: number;
  aportacionDeudaTotalPct: number;
  prestamoMensualSugeridoMin: number;
  prestamoMensualSugeridoMax: number;
};

type RiesgoOverview = {
  totalCompleted: number;
  riesgoGlobalDistribution: Array<{ key: "Bajo" | "Medio" | "Alto"; count: number; percentage: number }>;
  areasDistribution: Record<string, { bajo: number; medio: number; alto: number }>;
  promedioRiesgos: { bajoPct: number | null; medioPct: number | null; altoPct: number | null };
  indicadores: {
    verificacionIdentidadPct: number | null;
    porcentajeIncongruenciasPct: number | null;
    preguntasResueltasPct: number | null;
  };
  tendenciaDistribution: Array<{ key: string; label: string; count: number; percentage: number }>;
};

type RiesgoIndividual = {
  evaluado: { id: number; fullName: string; ninOrCurp: string };
  nivelRiesgoGlobal: "Bajo" | "Medio" | "Alto";
  porcentajesRiesgo: { bajo: number; medio: number; alto: number };
  areas: Record<string, { scorePct: number; level: "Bajo" | "Medio" | "Alto" }>;
  indicadores: {
    verificacionIdentidadPct: number;
    porcentajeIncongruenciasPct: number;
    preguntasResueltasPct: number;
  };
  tendenciaConsistencia: string;
};

type AutotransporteOverview = {
  totalCompleted: number;
  averages: {
    competenciaVialPct: number;
    experienciaAnios: number;
    accidentesCount: number;
    robosCount: number;
    experienciaDeclaradaPct: number;
    capacidadTecnicaPct: number;
    documentacionPresentadaPct: number;
  };
  areas: Record<string, number>;
  licencia: {
    validasCount: number;
    noValidasCount: number;
    tiposDistribution: Array<{ key: string; count: number; percentage: number }>;
    emisorMasFrecuente: string;
    paisMasFrecuente: string;
  };
  experienciaProfesional: {
    transportePrincipalMasFrecuente: string;
    conduccionNocturnaDistribution: Array<{ key: string; label: string; count: number; percentage: number }>;
    largasDistanciasDistribution: Array<{ key: string; label: string; count: number; percentage: number }>;
  };
};

type AutotransporteIndividual = {
  evaluado: { id: number; fullName: string; ninOrCurp: string };
  competenciaVialPct: number;
  areas: Record<string, number>;
  experienciaProfesional: {
    experienciaAnios: number;
    transportePrincipal: string;
    accidentesCount: number;
    robosCount: number;
    conduccionNocturna: string;
    largasDistancias: string;
  };
  indicadores: {
    experienciaDeclaradaPct: number;
    capacidadTecnicaPct: number;
    documentacionPresentadaPct: number;
  };
  licencia: {
    numero: string;
    tipo: string;
    emisor: string;
    pais: string;
    emitido: string;
    estatus: string;
  };
};

export type ErcAnalyticsMock = {
  areas: typeof analyticsAreas;
  collaborators: typeof analyticsCollaborators;
  socioeconomico: { overview: SocioOverview; individuals: Record<number, SocioIndividual> };
  psicometrico: { overview: PsicoOverview; individuals: Record<number, PsicoIndividual> };
  solvencia: { overview: SolvenciaOverview; individuals: Record<number, SolvenciaIndividual> };
  riesgo: { overview: RiesgoOverview; individuals: Record<number, RiesgoIndividual> };
  autotransporte: { overview: AutotransporteOverview; individuals: Record<number, AutotransporteIndividual> };
};

export const ercAnalyticsMock: ErcAnalyticsMock = {
  areas: analyticsAreas,
  collaborators: analyticsCollaborators,
  socioeconomico: {
    overview: {
      totalCompleted: 184,
      levelDistribution: [
        { level: "E", count: 9, percentage: 5 },
        { level: "D", count: 18, percentage: 10 },
        { level: "D+", count: 26, percentage: 14 },
        { level: "C-", count: 31, percentage: 17 },
        { level: "C", count: 46, percentage: 25 },
        { level: "C+", count: 34, percentage: 18 },
        { level: "AB", count: 20, percentage: 11 },
      ],
      areaDistributions: {
        ingreso: [
          { level: "E", count: 7, percentage: 4 },
          { level: "D", count: 20, percentage: 11 },
          { level: "D+", count: 29, percentage: 16 },
          { level: "C-", count: 33, percentage: 18 },
          { level: "C", count: 45, percentage: 24 },
          { level: "C+", count: 31, percentage: 17 },
          { level: "AB", count: 19, percentage: 10 },
        ],
        educacion: [
          { level: "E", count: 4, percentage: 2 },
          { level: "D", count: 13, percentage: 7 },
          { level: "D+", count: 22, percentage: 12 },
          { level: "C-", count: 31, percentage: 17 },
          { level: "C", count: 52, percentage: 28 },
          { level: "C+", count: 40, percentage: 22 },
          { level: "AB", count: 22, percentage: 12 },
        ],
        digitalizacion: [
          { level: "E", count: 12, percentage: 7 },
          { level: "D", count: 19, percentage: 10 },
          { level: "D+", count: 24, percentage: 13 },
          { level: "C-", count: 26, percentage: 14 },
          { level: "C", count: 39, percentage: 21 },
          { level: "C+", count: 37, percentage: 20 },
          { level: "AB", count: 27, percentage: 15 },
        ],
        vivienda: [
          { level: "E", count: 10, percentage: 5 },
          { level: "D", count: 16, percentage: 9 },
          { level: "D+", count: 27, percentage: 15 },
          { level: "C-", count: 30, percentage: 16 },
          { level: "C", count: 48, percentage: 26 },
          { level: "C+", count: 34, percentage: 18 },
          { level: "AB", count: 19, percentage: 11 },
        ],
        ubicacion: [
          { level: "E", count: 8, percentage: 4 },
          { level: "D", count: 14, percentage: 8 },
          { level: "D+", count: 28, percentage: 15 },
          { level: "C-", count: 36, percentage: 20 },
          { level: "C", count: 44, percentage: 24 },
          { level: "C+", count: 33, percentage: 18 },
          { level: "AB", count: 21, percentage: 11 },
        ],
      },
      economiaDigital: {
        telefonoCelular: { yesCount: 175, noCount: 9, yesPct: 95, noPct: 5 },
        television: { yesCount: 166, noCount: 18, yesPct: 90, noPct: 10 },
        internetFijo: { yesCount: 119, noCount: 65, yesPct: 65, noPct: 35 },
        computadora: { yesCount: 104, noCount: 80, yesPct: 57, noPct: 43 },
        telefonoInteligente: { yesCount: 163, noCount: 21, yesPct: 89, noPct: 11 },
        internetMovil: { yesCount: 148, noCount: 36, yesPct: 80, noPct: 20 },
        motocicletaPropia: { yesCount: 41, noCount: 143, yesPct: 22, noPct: 78 },
        tabletaElectronica: { yesCount: 56, noCount: 128, yesPct: 30, noPct: 70 },
        vehiculoPropio: { yesCount: 88, noCount: 96, yesPct: 48, noPct: 52 },
        viviendaPropia: { yesCount: 69, noCount: 115, yesPct: 38, noPct: 62 },
      },
      familyIncomeDistribution: [
        { label: "Menos de $10k", count: 11, percentage: 6 },
        { label: "$10k-$20k", count: 28, percentage: 15 },
        { label: "$20k-$30k", count: 51, percentage: 28 },
        { label: "$30k-$40k", count: 49, percentage: 27 },
        { label: "$40k-$60k", count: 31, percentage: 17 },
        { label: "$60k+", count: 14, percentage: 7 },
      ],
      personalIncomeDistribution: [
        { label: "Menos de $5k", count: 9, percentage: 5 },
        { label: "$5k-$10k", count: 22, percentage: 12 },
        { label: "$10k-$20k", count: 74, percentage: 40 },
        { label: "$20k-$30k", count: 58, percentage: 31 },
        { label: "$30k-$40k", count: 16, percentage: 9 },
        { label: "$40k+", count: 5, percentage: 3 },
      ],
      metrics: {
        estructuraFamiliar: { avg: 63, min: 24, max: 92 },
        patrimonioDeclarado: { avg: 58, min: 17, max: 88 },
        zonificacionVivienda: { avg: 69, min: 28, max: 94 },
      },
    },
    individuals: {
      101: {
        evaluado: analyticsCollaborators[0],
        overallSocioeconomicLevel: "C+",
        areas: { ingreso: "C+", educacion: "C", digitalizacion: "C+", vivienda: "C", ubicacion: "D+" },
        economiaDigital: {
          telefonoCelular: true,
          television: true,
          internetFijo: true,
          computadora: true,
          telefonoInteligente: true,
          internetMovil: true,
          motocicletaPropia: false,
          tabletaElectronica: true,
          vehiculoPropio: true,
          viviendaPropia: false,
        },
        ingresoFamiliar: 36400,
        ingresoPersonal: 21800,
        estructuraFamiliar: 81,
        patrimonioDeclarado: 62,
        zonificacionVivienda: 39,
      },
      102: {
        evaluado: analyticsCollaborators[1],
        overallSocioeconomicLevel: "D+",
        areas: { ingreso: "D+", educacion: "C", digitalizacion: "D+", vivienda: "D", ubicacion: "D+" },
        economiaDigital: {
          telefonoCelular: true,
          television: true,
          internetFijo: false,
          computadora: false,
          telefonoInteligente: true,
          internetMovil: true,
          motocicletaPropia: true,
          tabletaElectronica: false,
          vehiculoPropio: false,
          viviendaPropia: false,
        },
        ingresoFamiliar: 22900,
        ingresoPersonal: 14600,
        estructuraFamiliar: 58,
        patrimonioDeclarado: 36,
        zonificacionVivienda: 64,
      },
    },
  },
  psicometrico: {
    overview: {
      totalCompleted: 176,
      averages: {
        adecuacionPerfilPct: 78,
        tiempoRealizacionMin: 36,
        CE: 24,
        RO: 18,
        AC: 31,
        AE: 27,
        resolucionProblemasPct: 82,
        autogestionPct: 79,
        colaboracionPct: 74,
        comunicacionAsertivaPct: 68,
        gestionEmocionalPct: 80,
      },
      perfilPredominanteDistribution: [
        { key: "Análisis", label: "Análisis", count: 21, percentage: 12 },
        { key: "Reflexión", label: "Reflexión", count: 28, percentage: 16 },
        { key: "Equilibrio", label: "Equilibrio", count: 34, percentage: 19 },
        { key: "Decisión", label: "Decisión", count: 37, percentage: 21 },
        { key: "Acción", label: "Acción", count: 31, percentage: 18 },
        { key: "Imaginación", label: "Imaginación", count: 25, percentage: 14 },
      ],
      tendenciaDistribution: [
        { key: "Consistente", label: "Consistente", count: 129, percentage: 73 },
        { key: "Inconsistente", label: "Inconsistente", count: 47, percentage: 27 },
      ],
    },
    individuals: {
      101: {
        evaluado: analyticsCollaborators[0],
        adecuacionPerfilPct: 84,
        perfilAptitudes: { CE: 19, RO: 22, AC: 31, AE: 28 },
        areasEvaluadas: {
          resolucionProblemasPct: 88,
          autogestionPct: 82,
          colaboracionPct: 91,
          comunicacionAsertivaPct: 69,
          gestionEmocionalPct: 86,
        },
        tiempoRealizacionMin: 34,
        perfilPredominante: "Colaborativo",
        tendencia: "Consistente",
      },
      103: {
        evaluado: analyticsCollaborators[2],
        adecuacionPerfilPct: 71,
        perfilAptitudes: { CE: 27, RO: 16, AC: 20, AE: 37 },
        areasEvaluadas: {
          resolucionProblemasPct: 65,
          autogestionPct: 86,
          colaboracionPct: 67,
          comunicacionAsertivaPct: 73,
          gestionEmocionalPct: 70,
        },
        tiempoRealizacionMin: 41,
        perfilPredominante: "Ejecutor",
        tendencia: "Inconsistente",
      },
    },
  },
  solvencia: {
    overview: {
      totalCompleted: 162,
      kpis: {
        ingresoMensualPromedio: 26800,
        gastoMensualPromedio: 19400,
        deudaMensualBuroPromedio: 4200,
        scoreCrediticioPromedio: 684,
        capacidadAhorroPctPromedio: 23,
      },
      ingresoDistribution: {
        comprobableTotal: 2689200,
        noComprobableTotal: 1652400,
        comprobablePct: 62,
        noComprobablePct: 38,
        comprobablePromedio: 16600,
        noComprobablePromedio: 10200,
      },
      gastoDistribution: [
        { key: "gastoAlimentos", label: "Alimentos, Bebidas y/o Tabaco", avgAmount: 4200, pctIngreso: 15.7 },
        { key: "gastoRopa", label: "Ropa y calzado", avgAmount: 1200, pctIngreso: 4.5 },
        { key: "gastoVivienda", label: "Servicios de vivienda", avgAmount: 5200, pctIngreso: 19.4 },
        { key: "gastoLimpieza", label: "Limpieza y cuidados", avgAmount: 900, pctIngreso: 3.4 },
        { key: "gastoSalud", label: "Cuidados de salud", avgAmount: 1600, pctIngreso: 6 },
        { key: "gastoTransporte", label: "Transporte y comunicaciones", avgAmount: 2800, pctIngreso: 10.4 },
        { key: "gastoEducacion", label: "Educación y Entretenimiento", avgAmount: 1900, pctIngreso: 7.1 },
        { key: "gastoCuidados", label: "Cuidados personales", avgAmount: 900, pctIngreso: 3.4 },
        { key: "gastoOtros", label: "Otros gastos", avgAmount: 700, pctIngreso: 2.6 },
      ],
      creditProfile: {
        antiguedadPromedio: 4.8,
        numeroCreditosPromedio: 2.6,
        deudaTotalPromedio: 184000,
        scoreCrediticioPromedio: 684,
        categoriaFrecuente: "tendencia_pago",
      },
      indicadores: {
        actividadInformalPct: 28,
        capacidadEndeudamientoPct: 46,
        aportacionDeudaTotalPct: 21,
      },
      capacidadAhorro: {
        pctPromedio: 23,
        prestamoSugeridoMin: 3200,
        prestamoSugeridoMax: 6800,
      },
      tendenciaDistribution: [
        { buroStatus: "tendencia_pago", count: 94, percentage: 58 },
        { buroStatus: "tendencia_atraso", count: 44, percentage: 27 },
        { buroStatus: "tendencia_impago", count: 16, percentage: 10 },
        { buroStatus: "sin_registro", count: 8, percentage: 5 },
        { buroStatus: "bloqueado", count: 0, percentage: 0 },
      ],
    },
    individuals: {
      101: {
        evaluado: analyticsCollaborators[0],
        ingresoMensualTotal: 25400,
        scoreCrediticio: 724,
        ingresoComprobable: 17800,
        ingresoNoComprobable: 7600,
        gastoMensualTotal: 18550,
        gastoAlimentos: 4200,
        gastoRopa: 1200,
        gastoVivienda: 5100,
        gastoLimpieza: 850,
        gastoSalud: 1400,
        gastoTransporte: 2200,
        gastoEducacion: 1600,
        gastoCuidados: 900,
        gastoOtros: 700,
        deudaMensualBuro: 3200,
        antiguedadCrediticiaAnios: 5.8,
        numeroCreditos: 3,
        deudaTotal: 128000,
        buroStatus: "tendencia_pago",
        capacidadAhorroPct: 27,
        capacidadEndeudamientoPct: 39,
        actividadInformalPct: 18,
        aportacionDeudaTotalPct: 22,
        prestamoMensualSugeridoMin: 5400,
        prestamoMensualSugeridoMax: 7600,
      },
      102: {
        evaluado: analyticsCollaborators[1],
        ingresoMensualTotal: 18500,
        scoreCrediticio: 652,
        ingresoComprobable: 12400,
        ingresoNoComprobable: 6100,
        gastoMensualTotal: 16100,
        gastoAlimentos: 3800,
        gastoRopa: 900,
        gastoVivienda: 4600,
        gastoLimpieza: 800,
        gastoSalud: 1300,
        gastoTransporte: 2500,
        gastoEducacion: 900,
        gastoCuidados: 700,
        gastoOtros: 600,
        deudaMensualBuro: 5400,
        antiguedadCrediticiaAnios: 3.6,
        numeroCreditos: 2,
        deudaTotal: 183000,
        buroStatus: "tendencia_atraso",
        capacidadAhorroPct: 12,
        capacidadEndeudamientoPct: 66,
        actividadInformalPct: 33,
        aportacionDeudaTotalPct: 29,
        prestamoMensualSugeridoMin: 800,
        prestamoMensualSugeridoMax: 1600,
      },
    },
  },
  riesgo: {
    overview: {
      totalCompleted: 158,
      riesgoGlobalDistribution: [
        { key: "Bajo", count: 72, percentage: 46 },
        { key: "Medio", count: 58, percentage: 37 },
        { key: "Alto", count: 28, percentage: 17 },
      ],
      promedioRiesgos: { bajoPct: 46, medioPct: 37, altoPct: 17 },
      areasDistribution: {
        traficoIlegal: { bajo: 54, medio: 31, alto: 15 },
        roboFraude: { bajo: 48, medio: 36, alto: 16 },
        libertadIntegridad: { bajo: 43, medio: 38, alto: 19 },
        fugaInformacion: { bajo: 51, medio: 33, alto: 16 },
        estupefacientes: { bajo: 57, medio: 28, alto: 15 },
        beneficiosIlicitos: { bajo: 41, medio: 37, alto: 22 },
      },
      indicadores: {
        verificacionIdentidadPct: 88,
        porcentajeIncongruenciasPct: 24,
        preguntasResueltasPct: 93,
      },
      tendenciaDistribution: [
        { key: "Consistente", label: "Consistente", count: 119, percentage: 75 },
        { key: "Inconsistente", label: "Inconsistente", count: 39, percentage: 25 },
      ],
    },
    individuals: {
      102: {
        evaluado: analyticsCollaborators[1],
        nivelRiesgoGlobal: "Medio",
        porcentajesRiesgo: { bajo: 34, medio: 48, alto: 18 },
        areas: {
          traficoIlegal: { scorePct: 44, level: "Medio" },
          roboFraude: { scorePct: 33, level: "Bajo" },
          libertadIntegridad: { scorePct: 48, level: "Medio" },
          fugaInformacion: { scorePct: 39, level: "Medio" },
          estupefacientes: { scorePct: 27, level: "Bajo" },
          beneficiosIlicitos: { scorePct: 58, level: "Alto" },
        },
        indicadores: {
          verificacionIdentidadPct: 92,
          porcentajeIncongruenciasPct: 19,
          preguntasResueltasPct: 96,
        },
        tendenciaConsistencia: "Consistente",
      },
      104: {
        evaluado: analyticsCollaborators[3],
        nivelRiesgoGlobal: "Alto",
        porcentajesRiesgo: { bajo: 18, medio: 35, alto: 47 },
        areas: {
          traficoIlegal: { scorePct: 62, level: "Alto" },
          roboFraude: { scorePct: 74, level: "Alto" },
          libertadIntegridad: { scorePct: 58, level: "Alto" },
          fugaInformacion: { scorePct: 49, level: "Medio" },
          estupefacientes: { scorePct: 41, level: "Medio" },
          beneficiosIlicitos: { scorePct: 71, level: "Alto" },
        },
        indicadores: {
          verificacionIdentidadPct: 77,
          porcentajeIncongruenciasPct: 41,
          preguntasResueltasPct: 82,
        },
        tendenciaConsistencia: "Inconsistente",
      },
    },
  },
  autotransporte: {
    overview: {
      totalCompleted: 96,
      averages: {
        competenciaVialPct: 74,
        experienciaAnios: 8.6,
        accidentesCount: 0.8,
        robosCount: 0.2,
        experienciaDeclaradaPct: 81,
        capacidadTecnicaPct: 77,
        documentacionPresentadaPct: 88,
      },
      areas: {
        conocimientoGeneralPct: 78,
        alcoholDrogasPct: 84,
        peatonesBicicletasPct: 71,
        fatigaManejoDefensivoPct: 68,
        interseccionesSenalizacionPct: 73,
      },
      licencia: {
        validasCount: 81,
        noValidasCount: 15,
        tiposDistribution: [
          { key: "A", count: 22, percentage: 23 },
          { key: "B", count: 38, percentage: 40 },
          { key: "C", count: 27, percentage: 28 },
          { key: "F", count: 9, percentage: 9 },
        ],
        emisorMasFrecuente: "SCT",
        paisMasFrecuente: "México",
      },
      experienciaProfesional: {
        transportePrincipalMasFrecuente: "Carga federal",
        conduccionNocturnaDistribution: [
          { key: "Excelente", label: "Excelente", count: 26, percentage: 27 },
          { key: "Buena", label: "Buena", count: 42, percentage: 44 },
          { key: "Regular", label: "Regular", count: 21, percentage: 22 },
          { key: "Baja", label: "Baja", count: 7, percentage: 7 },
        ],
        largasDistanciasDistribution: [
          { key: "Excelente", label: "Excelente", count: 18, percentage: 19 },
          { key: "Buena", label: "Buena", count: 41, percentage: 43 },
          { key: "Regular", label: "Regular", count: 26, percentage: 27 },
          { key: "Baja", label: "Baja", count: 11, percentage: 11 },
        ],
      },
    },
    individuals: {
      102: {
        evaluado: analyticsCollaborators[1],
        competenciaVialPct: 69,
        areas: {
          conocimientoGeneralPct: 73,
          alcoholDrogasPct: 81,
          peatonesBicicletasPct: 66,
          fatigaManejoDefensivoPct: 61,
          interseccionesSenalizacionPct: 64,
        },
        experienciaProfesional: {
          experienciaAnios: 6,
          transportePrincipal: "Carga local",
          accidentesCount: 1,
          robosCount: 0,
          conduccionNocturna: "Buena",
          largasDistancias: "Regular",
        },
        indicadores: {
          experienciaDeclaradaPct: 76,
          capacidadTecnicaPct: 72,
          documentacionPresentadaPct: 88,
        },
        licencia: {
          numero: "LIC-B-44219",
          tipo: "B",
          emisor: "SCT",
          pais: "México",
          emitido: "2024-06-11",
          estatus: "Válido",
        },
      },
      104: {
        evaluado: analyticsCollaborators[3],
        competenciaVialPct: 57,
        areas: {
          conocimientoGeneralPct: 64,
          alcoholDrogasPct: 72,
          peatonesBicicletasPct: 51,
          fatigaManejoDefensivoPct: 48,
          interseccionesSenalizacionPct: 53,
        },
        experienciaProfesional: {
          experienciaAnios: 4,
          transportePrincipal: "Carga federal",
          accidentesCount: 2,
          robosCount: 1,
          conduccionNocturna: "Regular",
          largasDistancias: "Baja",
        },
        indicadores: {
          experienciaDeclaradaPct: 63,
          capacidadTecnicaPct: 59,
          documentacionPresentadaPct: 71,
        },
        licencia: {
          numero: "LIC-C-12843",
          tipo: "C",
          emisor: "SCT",
          pais: "México",
          emitido: "2022-02-21",
          estatus: "Observado",
        },
      },
    },
  },
};
