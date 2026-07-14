import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCheck,
  CheckCircle2,
  FileDown,
  HelpCircle,
  MapPin,
  Search,
  Settings2,
  Shield,
  SkipForward,
  Upload,
  UserCheck,
  Users,
  X,
  Flag
} from "lucide-react";
import { type EvaluadoRecord, templatesMock } from "@/mock/console-data";
import {
  getAreasFetch,
  evaluadosMock,
} from "../evaluados/Service/EvaluadosService";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "../../components/ui/skeleton";
import { navigate } from "@/hooks/use-pathname";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { getAllTemplates } from "@/api/ApiGetAllTemplates";
import { AllTemplates } from "@/interfaces/AllTemplates.interface";
import { Tabs } from "@/components/ui/tabs";
import { apiInsertEnroll } from "@/api/ApiInstertEnroll";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { getEmpresas } from "@/api/ApiGetEmpresas";
import { getAreasByName } from "@/api/ApiGetAreasByName";
import { toast, ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import { apiGetAllCountries } from "@/api/ApiGetAllCountries";
import { AllCountries, ListModelPai } from "@/interfaces/AllCountries.interface";

const moduleHelp: Record<string, { title: string; text: string }> = {
  N1B: {
    title: "N1B – Identidad y Social",
    text: "Recopila y válida del evaluado: Nombre, apellidos, CURP, fotografía del documento de identidad y el número oficial del documento, medios de contacto como: correo y teléfono. Mientras que el Background Check (BGC) recopila los hits que la persona tenga en listas negras y un listado de sus antecedentes legales.",
  },
  N2B: {
    title: "N2B – Financiero y Puntaje",
    text: "Recopila del evaluado: dirección declarada como domicilio personal, dirección del domicilio laboral, RFC y NSS (Número de Seguridad Social), así como también digitaliza el comprobante de domicilio brindado y NSS en su caso.",
  },
  N3B: {
    title: "N3B – Estado Civil",
    text: "Recopila del evaluado: los CURP que el evaluado declara como su círculo familiar o cercano, y los antecedentes legales y/o hits en listas negras que estos llegasen a tener. Recopila documentación.",
  },
  N4B: {
    title: "N4B – Profesional",
    text: "Recopila su historial educativo declarado, así como el documento oficial que avala que cumple con dicho nivel académico.",
  },
  N5B: {
    title: "N5B – Laboral",
    text: "Recopila su historial laboral declarado y además se agrega al reporte todo su historial laboral real proveniente de fuentes oficiales como el IMSS e ISSSTE; esto ayuda a ver si la persona miente con respecto al historial laboral declarado y ayuda a conocer cuántos empleos ha tenido la persona.",
  },
  socioeconomico: {
    title: "ERC – Socioeconómico",
    text: "Recopila del evaluado: el nivel socioeconómico que declara y una evaluación de si distintas áreas como ingreso, educación, digitalización, vivienda y ubicación coinciden con el nivel socioeconómico declarado, lo que ayuda a conocer si el evaluado sobreestima o subevalúa su nivel socioeconómico.",
  },
  solvencia: {
    title: "ERC – Solvencia",
    text: "Recopila del evaluado: la declaración de su ingreso comprobable, realiza una categorización de gastos (que declara en el proceso) de acuerdo a 9 categorías oficiales de la ENIGH, aunado a su información financiera en Buró de Crédito como número de créditos contraídos y la suma total de su deuda a lo largo de créditos revolventes (corto plazo) y/o fijos (largo plazo).",
  },
  psicometrico: {
    title: "ERC – Psicométrico",
    text: "Recopila del evaluado: un resultado de 5 habilidades blandas (soft skills) como trabajo colaborativo, gestión de emociones, autogestión, resolución de problemática y comunicación asertiva.",
  },
  riesgo: {
    title: "ERC – Riesgo",
    text: "Recopila del evaluado: un resultado sobre la probabilidad de incurrir en algún riesgo dentro de 6 áreas de interés: tráfico ilegal, robo y fraude, delitos contra la libertad e integridad, fuga de información, estupefacientes y beneficios ilícitos; con lo anterior se puede conocer si el solicitante es congruente con sus respuestas respecto a las áreas de interés, logrando así evaluar el riesgo de sus respuestas en 3 categorías: Riesgo Bajo, Medio o Alto.",
  },
  autotransporte: {
    title: "ERC – Autotransporte",
    text: "Recopila del evaluado: un resultado sobre su competencia vial, en porcentaje, de acuerdo a su calificación en 5 módulos: conocimiento general, alcohol y drogas, peatones y bicicletas, fatiga y manejo defensivo, e interacciones y señalización. Aunado a la digitalización de su licencia para conducir.",
  },
};

const levelDefinitions = [
  {
    id: "N1B",
    name: "Identidad y Social",
    desc: "Validación de identidad y verificación de antecedentes",
    options: [
      { id: "emailEnabled", label: "Verificación de correo electrónico" },
      { id: "socialNetworksEnabled", label: "Redes Sociales" },
      { id: "basicBgcEnabled", label: "BGC Básico" },
    ],
  },
  {
    id: "N2B",
    name: "Financiero y Puntaje",
    desc: "Evaluación fiscal y de crédito",
    options: [
      { id: "rfcEnabled", label: "Verificación de RFC" },
      { id: "nssEnabled", label: "Verificación de NSS" },
      { id: "addScoreEnabled", label: "AddScore" },
    ],
  },
  {
    id: "N3B",
    name: "Estado Civil",
    desc: "Validación de estado civil y círculo cercano",
    options: [
      { id: "birthCertEnabled", label: "Certificado de nacimiento" },
      { id: "marriageCertEnabled", label: "Certificado de matrimonio" },
    ],
  },
  {
    id: "N4B",
    name: "Profesional",
    desc: "Validación de historial educativo y licencia profesional",
    options: [
      { id: "licenseEnabled", label: "Licencia Profesional" },
      { id: "cvEnabled", label: "Validación de CV" },
    ],
  },
  {
    id: "N5B",
    name: "Laboral",
    desc: "Validación de historial laboral y verificación de empleo actual",
    options: [
      { id: "imssEnabled", label: "Historial IMSS" },
      { id: "incomeEnabled", label: "Prueba de Ingresos" },
      { id: "contractEnabled", label: "Contrato de Empleo" },
    ],
  },
];

const ercCatalog = [
  {
    id: "socioeconomico",
    label: "ERC-Socioeconómico",
    plainLabel: "Socioeconómico",
  },
  { id: "psicometrico", label: "ERC-Psicométrico", plainLabel: "Psicométrico" },
  { id: "solvencia", label: "ERC-Solvencia", plainLabel: "Solvencia" },
  {
    id: "autotransporte",
    label: "ERC-Autotransporte",
    plainLabel: "Autotransporte",
  },
  { id: "riesgo", label: "ERC-Riesgo", plainLabel: "Riesgo" },
] as const;

const dprOptions = [
  "Sin prueba DPR",
  "DPR-Adquisiciones (O)",
  "DPR-Almacenaje (O)",
  "DPR-Autoservicio (O)",
  "DPR-Combustible (O)",
  "DPR-Consumidor (O)",
  "DPR-Cuestionario de Control",
  "DPR-Doméstico (O)",
  "DPR-Financiero (C)",
  "DPR-Funcionario (DX)",
  "DPR-Funcionario(AB)",
  "DPR-Funcionario(C)",
  "DPR-Funcionario(D)",
  "DPR-Funcionario(E)",
  "DPR-Funcionario(F)",
  "DPR-Integridad (O)",
  "DPR-Laboral(O)",
  "DPR-Logístico (O)",
  "DPR-Pericial",
  "DPR-Seguridad (A)",
  "DPR-Seguridad (M)",
  "DPR-Seguridad (O)",
  "DPR-Seguridad (RF)",
  "DPR-Seguridad (T)",
  "DPR-Teleoperador (O)",
];

type BulkResult = {
  created: number[];
  skipped: Array<{ id: number; reason: string }>;
  errors: Array<{ id: number; message: string }>;
};

type LevelConfigState = Record<string, Record<string, boolean>>;

const defaultLevelConfig: LevelConfigState = {
  N1B: {
    emailEnabled: true,
    socialNetworksEnabled: true,
    basicBgcEnabled: true,
  },
  N2B: { rfcEnabled: true, nssEnabled: true, addScoreEnabled: true },
  N3B: { birthCertEnabled: true, marriageCertEnabled: true },
  N4B: { licenseEnabled: true, cvEnabled: true },
  N5B: { imssEnabled: true, incomeEnabled: true, contractEnabled: true },
};

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^erc-/, "")
    .trim();
}

// Mapeo de nombre de país (en español, sin acentos) a código ISO 3166-1 alpha-2,
// usado para construir el emoji de bandera correspondiente.
const countryNameToIso: Record<string, string> = {
  afganistan: "AF",
  albania: "AL",
  argelia: "DZ",
  andorra: "AD",
  angola: "AO",
  argentina: "AR",
  armenia: "AM",
  australia: "AU",
  austria: "AT",
  azerbaiyan: "AZ",
  bahamas: "BS",
  barein: "BH",
  bangladesh: "BD",
  barbados: "BB",
  bielorrusia: "BY",
  belgica: "BE",
  belice: "BZ",
  benin: "BJ",
  butan: "BT",
  bolivia: "BO",
  bosniaYHerzegovina: "BA",
  botsuana: "BW",
  brasil: "BR",
  brunei: "BN",
  bulgaria: "BG",
  burkinaFaso: "BF",
  burundi: "BI",
  camboya: "KH",
  camerun: "CM",
  canada: "CA",
  caboVerde: "CV",
  republicaCentroafricana: "CF",
  chad: "TD",
  chile: "CL",
  china: "CN",
  colombia: "CO",
  comoras: "KM",
  congo: "CG",
  costaRica: "CR",
  croacia: "HR",
  cuba: "CU",
  chipre: "CY",
  republicaCheca: "CZ",
  dinamarca: "DK",
  yibuti: "DJ",
  dominica: "DM",
  republicaDominicana: "DO",
  ecuador: "EC",
  egipto: "EG",
  elSalvador: "SV",
  guineaEcuatorial: "GQ",
  eritrea: "ER",
  estonia: "EE",
  esuatini: "SZ",
  etiopia: "ET",
  fiyi: "FJ",
  finlandia: "FI",
  francia: "FR",
  gabon: "GA",
  gambia: "GM",
  georgia: "GE",
  alemania: "DE",
  ghana: "GH",
  grecia: "GR",
  granada: "GD",
  guatemala: "GT",
  guinea: "GN",
  "guinea-bisau": "GW",
  guyana: "GY",
  haiti: "HT",
  honduras: "HN",
  hungria: "HU",
  islandia: "IS",
  india: "IN",
  indonesia: "ID",
  iran: "IR",
  irak: "IQ",
  irlanda: "IE",
  israel: "IL",
  italia: "IT",
  costaDeMarfil: "CI",
  jamaica: "JM",
  japon: "JP",
  jordania: "JO",
  kazajistan: "KZ",
  kenia: "KE",
  kiribati: "KI",
  kosovo: "XK",
  kuwait: "KW",
  kirguistan: "KG",
  laos: "LA",
  letonia: "LV",
  libano: "LB",
  lesoto: "LS",
  liberia: "LR",
  libia: "LY",
  liechtenstein: "LI",
  lituania: "LT",
  luxemburgo: "LU",
  madagascar: "MG",
  malaui: "MW",
  malasia: "MY",
  maldivas: "MV",
  mali: "ML",
  malta: "MT",
  islasMarshall: "MH",
  mauritania: "MR",
  mauricio: "MU",
  mexico: "MX",
  micronesia: "FM",
  moldavia: "MD",
  monaco: "MC",
  mongolia: "MN",
  montenegro: "ME",
  marruecos: "MA",
  mozambique: "MZ",
  birmania: "MM",
  myanmar: "MM",
  namibia: "NA",
  nauru: "NR",
  nepal: "NP",
  paisesBajos: "NL",
  holanda: "NL",
  nuevaZelanda: "NZ",
  nicaragua: "NI",
  niger: "NE",
  nigeria: "NG",
  coreaDelNorte: "KP",
  macedoniaDelNorte: "MK",
  noruega: "NO",
  oman: "OM",
  pakistan: "PK",
  palaos: "PW",
  palestina: "PS",
  panama: "PA",
  papuaNuevaGuinea: "PG",
  paraguay: "PY",
  peru: "PE",
  filipinas: "PH",
  polonia: "PL",
  portugal: "PT",
  catar: "QA",
  rumania: "RO",
  rusia: "RU",
  ruanda: "RW",
  sanCristobalYNieves: "KN",
  santaLucia: "LC",
  sanVicenteYLasGranadinas: "VC",
  samoa: "WS",
  sanMarino: "SM",
  santoTomeYPrincipe: "ST",
  arabiaSaudita: "SA",
  senegal: "SN",
  serbia: "RS",
  seychelles: "SC",
  sierraLeona: "SL",
  singapur: "SG",
  eslovaquia: "SK",
  eslovenia: "SI",
  islasSalomon: "SB",
  somalia: "SO",
  sudafrica: "ZA",
  coreaDelSur: "KR",
  sudanDelSur: "SS",
  espana: "ES",
  sriLanka: "LK",
  sudan: "SD",
  surinam: "SR",
  suecia: "SE",
  suiza: "CH",
  siria: "SY",
  taiwan: "TW",
  tayikistan: "TJ",
  tanzania: "TZ",
  tailandia: "TH",
  timorOriental: "TL",
  togo: "TG",
  tonga: "TO",
  trinidadYTobago: "TT",
  tunez: "TN",
  turquia: "TR",
  turkmenistan: "TM",
  tuvalu: "TV",
  uganda: "UG",
  ucrania: "UA",
  emiratosArabesUnidos: "AE",
  reinoUnido: "GB",
  estadosUnidos: "US",
  uruguay: "UY",
  uzbekistan: "UZ",
  vanuatu: "VU",
  ciudadDelVaticano: "VA",
  venezuela: "VE",
  vietnam: "VN",
  yemen: "YE",
  zambia: "ZM",
  zimbabue: "ZW",
};

// Convierte un texto normalizado (sin acentos, en minúsculas, con espacios)
// a camelCase, por ejemplo "costa rica" -> "costaRica".
function toCamelCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) =>
      index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join("");
}

// Palabras que en español se mantienen en minúscula dentro de un nombre
// (excepto si son la primera palabra), para un formato tipo "Título" correcto.
const MINOR_WORDS = new Set(["de", "del", "la", "las", "los", "y", "en"]);

// Normaliza la capitalización de un nombre de país para mostrarlo de forma
// consistente, sin importar cómo venga desde la API (ej. "CHINA", "haiti").
function formatCountryLabel(name: string): string {
  return name
    .toLowerCase()
    .split(" ")
    .map((word, index) => {
      if (!word) return word;
      if (index !== 0 && MINOR_WORDS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function getCountryIsoCode(countryName: string): string {
  return countryNameToIso[toCamelCase(normalizeText(countryName))] ?? "";
}

function CountryFlagIcon({ code, countryName }: { code: string; countryName: string }) {
  return (
    <img
      src={`https://flagcdn.com/24x18/${code.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/48x36/${code.toLowerCase()}.png 2x`}
      alt=""
      className="h-[14px] w-[19px] rounded-[2px] object-cover ring-1 ring-black/5"
      loading="lazy"
      title={countryName}
    />
  );
}

const normalizeLevels = (levels: string[]) =>
  levels.map((level) => {
    const match = level.match(/^N\d+B/);
    return match ? match[0] : level;
  });

function toErcIds(values: string[]) {
  return values
    .map(
      (value) =>
        ercCatalog.find(
          (item) =>
            normalizeText(item.id) === normalizeText(value) ||
            normalizeText(item.plainLabel) === normalizeText(value),
        )?.id,
    )
    .filter((value): value is (typeof ercCatalog)[number]["id"] =>
      Boolean(value),
    );
}

function EvaluadoChip({
  evaluado,
  onRemove,
}: {
  evaluado: EvaluadoRecord;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">
      <span>{evaluado.fullName}</span>
      <button
        className="ml-0.5 transition-colors hover:text-red-500"
        data-testid={`chip-remove-${evaluado.id}`}
        onClick={onRemove}
        type="button"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function SubjectSelector({
  selected,
  onAdd,
  onRemove,
  onClear,
}: {
  selected: EvaluadoRecord[];
  onAdd: (evaluado: EvaluadoRecord) => void;
  onRemove: (id: number) => void;
  onClear: () => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        inputRef.current &&
        !inputRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, []);

  const results = useMemo(() => {
    const evaluados = Array.isArray(evaluadosMock) ? evaluadosMock : [];
    return evaluados.filter((evaluado) => {
      if (!inputValue.trim()) return false;

      const query = inputValue.toLowerCase();
      return (
        evaluado.fullName.toLowerCase().includes(query) ||
        evaluado.curp.toLowerCase().includes(query) ||
        evaluado.internalId.toLowerCase().includes(query) ||
        evaluado.email.toLowerCase().includes(query) ||
        evaluado.phone.includes(query)
      );
    });
  }, [inputValue]);

  const unselectedResults = results.filter(
    (evaluado) => !selected.some((item) => item.id === evaluado.id),
  );

  return (
    <div className="space-y-3">
      {selected.length > 0 ? (
        <div
          className="flex min-h-[52px] flex-wrap gap-2 rounded-lg border border-border bg-slate-50 p-"
          data-testid="selected-chips"
        >
          {selected.map((evaluado) => (
            <EvaluadoChip
              key={evaluado.id}
              evaluado={evaluado}
              onRemove={() => onRemove(evaluado.id)}
            />
          ))}

          <button
            className="ml-auto flex items-center gap-1 px-2 text-xs text-slate-400 transition-colors hover:text-red-500"
            data-testid="clear-selection"
            onClick={onClear}
            type="button"
          >
            <X className="h-3 w-3" />
            Limpiar todo
          </button>
        </div>
      ) : null}

      <div className="relative">
        <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

        <input
          ref={inputRef}
          className="pl-14 pr-2 h-10 w-full rounded-xl border border-input bg-background px-4 text-base md:text-lg text-foreground shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          data-testid="subject-search-input"
          onChange={(event) => {
            setInputValue(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder=""
          value={inputValue}
          type="text"
        />

        {isOpen && inputValue.trim().length > 0 ? (
          <div
            ref={dropdownRef}
            className="absolute z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-border bg-white shadow-xl"
            data-testid="search-dropdown"
          >
            {unselectedResults.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No se encontraron resultados para "<strong>{inputValue}</strong>
                "
              </div>
            ) : null}

            {unselectedResults.length > 1 ? (
              <button
                className="flex w-full items-center gap-2 border-b border-border px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
                data-testid="select-all-results"
                onClick={() => {
                  unselectedResults.forEach(onAdd);
                  setInputValue("");
                  setIsOpen(false);
                }}
                type="button"
              >
                <CheckCheck className="h-4 w-4" />
                Seleccionar los {unselectedResults.length} resultados
              </button>
            ) : null}

            {unselectedResults.map((evaluado) => (
              <button
                key={evaluado.id}
                className="flex w-full items-start gap-3 border-b border-border/50 px-4 py-3 text-left transition-colors hover:bg-slate-50 last:border-0"
                data-testid={`search-result-${evaluado.id}`}
                onClick={() => {
                  onAdd(evaluado);
                  setInputValue("");
                  setIsOpen(false);
                }}
                type="button"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium text-slate-800">
                      {evaluado.fullName}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {evaluado.status}
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {evaluado.curp}
                    </span>
                    <span className="text-xs text-slate-500">
                      {evaluado.internalId}
                    </span>
                    <span className="text-xs text-slate-400">
                      {evaluado.country}
                    </span>
                  </div>

                  <div className="mt-1 truncate text-xs text-slate-400">
                    {evaluado.email}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {selected.length > 0 ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>
            <strong className="text-foreground">{selected.length}</strong>{" "}
            evaluado{selected.length !== 1 ? "s" : ""} seleccionado
            {selected.length !== 1 ? "s" : ""}
          </span>
        </p>
      ) : null}
    </div>
  );
}

function ResultSummary({
  result,
  selectedEvaluados,
  onDone,
}: {
  result: BulkResult;
  selectedEvaluados: EvaluadoRecord[];
  onDone: () => void;
}) {
  const nameOf = (id: number) =>
    selectedEvaluados.find((evaluado) => evaluado.id === id)?.fullName ||
    `#${id}`;

  return (
    <Card className="border-border shadow-sm">
      <CardContent className="pt-6">
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
              <CheckCircle2 className="mx-auto mb-1 h-6 w-6 text-emerald-600" />
              <div className="text-2xl font-bold text-emerald-700">
                {result.created.length}
              </div>
              <div className="mt-0.5 text-xs text-emerald-600">Created</div>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <SkipForward className="mx-auto mb-1 h-6 w-6 text-amber-600" />
              <div className="text-2xl font-bold text-amber-700">
                {result.skipped.length}
              </div>
              <div className="mt-0.5 text-xs text-amber-600">Skipped</div>
            </div>
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <AlertCircle className="mx-auto mb-1 h-6 w-6 text-red-600" />
              <div className="text-2xl font-bold text-red-700">
                {result.errors.length}
              </div>
              <div className="mt-0.5 text-xs text-red-600">Errors</div>
            </div>
          </div>

          {result.skipped.length > 0 ? (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-amber-700">
                Skipped
              </h4>
              <div className="space-y-1.5">
                {result.skipped.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-sm"
                  >
                    <SkipForward className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <span className="font-medium">{nameOf(item.id)}</span>
                    <span className="ml-auto text-xs text-amber-600">
                      {item.reason}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {result.errors.length > 0 ? (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-red-700">
                Errors
              </h4>
              <div className="space-y-1.5">
                {result.errors.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                    <span className="font-medium">{nameOf(item.id)}</span>
                    <span className="ml-auto text-xs text-red-600">
                      {item.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <Button
            className="w-full bg-primary text-white hover:bg-primary/90"
            data-testid="done-button"
            onClick={onDone}
            type="button"
          >
            Ir a procesos
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NewEnrollmentSkeleton() {
  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pb-12">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-96" />
        </div>

        <div className="grid gap-6">
          {/* Información del Proceso */}
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <Skeleton className="h-8 w-44" />
              <div className="mt-3 flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-5 w-40" />
              </div>
              <Skeleton className="mt-2 h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>

          {/* Aplicar plantilla */}
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-5 w-36" />
              </div>
              <Skeleton className="mt-2 h-4 w-64" />
            </CardHeader>
            <CardContent className="pt-5">
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>

          {/* Empresa */}
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="mt-2 h-4 w-56" />
            </CardHeader>
            <CardContent className="pt-5">
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>

          {/* Área */}
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="mt-2 h-4 w-64" />
            </CardHeader>
            <CardContent className="pt-5">
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>

          {/* Subárea */}
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded-full" />
                <Skeleton className="h-5 w-24" />
              </div>
              <Skeleton className="mt-2 h-4 w-56" />
            </CardHeader>
            <CardContent className="pt-5">
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>

          {/* Niveles de identidad */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-6 w-72" />
            </div>

            {Array.from({ length: 5 }).map((_, index) => (
              <Card key={index} className="border-border shadow-sm">
                <div className="flex items-center gap-4 p-4">
                  <Skeleton className="h-4 w-4 shrink-0 rounded-sm" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-52" />
                    <Skeleton className="h-3 w-64" />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Evaluaciones ERC */}
          <div className="mt-4 space-y-5">
            <div className="flex items-center gap-3 px-2">
              <Skeleton className="h-5 w-5 rounded-full" />
              <Skeleton className="h-6 w-48" />
            </div>

            <Card className="border-border shadow-sm rounded-xl">
              <CardContent className="!p-4">
                <div className="grid grid-cols-1 gap-y-5 gap-x-8 sm:grid-cols-2">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-md px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-4 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-4 rounded-sm" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Pruebas DPR */}
          <div className="mt-2 space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Skeleton className="h-5 w-5 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>

            <Card className="border-border shadow-sm">
              <CardContent className="!p-6">
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          </div>

          {/* Resumen */}
          <Card>
            <CardHeader className="flex-col">
              <Skeleton className="h-6 w-28" />
            </CardHeader>
            <CardContent className="grid gap-5">
              <Skeleton className="h-20 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-16 w-full rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-20" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-full" />
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-12" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}

export function NewEnrollmentPage() {
  const [selectedEvaluados, setSelectedEvaluados] = useState<EvaluadoRecord[]>(
    [],
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [selectedSubarea, setSelectedSubarea] = useState("");
  const [selectedLevels, setSelectedLevels] = useState<string[]>(
    templatesMock[0]?.levels ?? ["N1B"],
  );
  const [levelConfig, setLevelConfig] =
    useState<LevelConfigState>(defaultLevelConfig);
  const [selectedErc, setSelectedErc] = useState<string[]>(
    toErcIds(templatesMock[0]?.ercModules ?? []),
  );

  const initialDpr = templatesMock[0]?.dprType;

  const [selectedDpr, setSelectedDpr] = useState(
    dprOptions.includes(initialDpr) ? initialDpr : "Sin prueba DPR",
  );

  // const [bulkResult, setBulkResult] = useState<BulkResult | null>(null);
  const [helpKey, setHelpKey] = useState<string | null>(null);
  const [areasCatalog, setAreasCatalog] = useState<any[]>([]);
  const [areasLoading, setAreasLoading] = useState(true);
  const [empresasCatalog, setEmpresasCatalog] = useState<any[]>([]);
  const [sucursalesCatalog, setSucursalesCatalog] = useState("");
  useEffect(() => {
    const fetchAreas = async () => {
      setAreasLoading(true);
      try {
        // const areas = await getAreasFetch();

        const empresas = await getEmpresas();
        // console.log(empresas);

        setEmpresasCatalog(empresas);
      } catch (error) {
        console.error("Error fetching areas:", error);
      } finally {
        setAreasLoading(false);
      }
    };
    fetchAreas();
  }, []);

  useEffect(() => {
    try {
      const fetchAreas = async () => {
        const areas = await getAreasByName(selectedArea);
        // console.log(areas);
        setAreasCatalog(areas);
      };
      fetchAreas();
    } catch (error) {
      console.error("Error fetching areas:", error);
    }
  }, [selectedArea]);
  const [formError, setFormError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    ninOrCurp: "",
    country: "MX",
    phone: "",
    email: "",
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const [importSummary, setImportSummary] = useState<{
    total: number;
    created: number;
    updated: number;
    failed: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);
  const [createTab, setCreateTab] = useState("single");
  const [templates, setTemplates] = useState<AllTemplates[] | null>(null);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [selectedCountry, setSelectedCountry] = useState<string>("MX");
  const [allCountries, setAllCountries] = useState<string[]>([]);
  const [allCountriesRaw, setAllCountriesRaw] = useState<ListModelPai[]>([]);
  const [Characters, SetCharacters] = useState<number>(0);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const countries = await apiGetAllCountries();
        //  console.log(countries);
         setAllCountriesRaw(countries.listModelPais);
        setAllCountries(countries.listModelPais.map((country) => country.nombre));
      } catch (error) {
        console.error("Error fetching countries:", error);
      }
    }
    fetchCountries();
  }, []);

  useEffect(() => {
    // console.log(selectedCountry);
    // console.log(allCountriesRaw);

    if(selectedCountry) {
      const country = allCountriesRaw.find((c) => c.nombre === selectedCountry);
      if (country) {
        SetCharacters(country.caracteres);
      }
    }
  }, [selectedCountry, allCountriesRaw]);

  const handleBulkImport = () => {
    if (!file) return;

    setImporting(true);
    setTimeout(() => {
      setImportSummary({
        total: 12,
        created: 9,
        updated: 2,
        failed: 1,
        errors: [{ row: 8, message: "CURP duplicado en el archivo." }],
      });
      setImporting(false);
    }, 400);
  };

  const downloadTemplate = () => {
    const csvContent =
      "data:text/csv;charset=utf-8,Nombre Completo,CURP,Celular,Correo\n";
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "evaluados_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const fetchTemplates = async () => {
      setTemplatesLoading(true);
      try {
        const res = await getAllTemplates();
        const template = res[0];
        setTemplates(res);
        setSelectedLevels(normalizeLevels(template.levels));
        setSelectedErc(toErcIds(template.ercModules));
        setSelectedDpr(template.dprType || "Sin prueba DPR");
        //console.log(res);
      } catch (error) {
        console.error("Error fetching templates:", error);
      } finally {
        setTemplatesLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  useEffect(() => {}, []);

  const isFormReady = !areasLoading && !templatesLoading;

  const selectedTemplate =
    templates?.find((template) => String(template.id) === selectedTemplateId) ??
    templatesMock[0];
  const selectedAreaObj = areasCatalog.find(
    (area) => area.nombreArea === selectedArea,
  );
  const subareaOptions = selectedAreaObj?.subareas ?? [];

  const isFormValid = useMemo(() => {
    if (createTab === "single" && formData.fullName.trim() === "") {
      return false;
    }

    if (createTab === "bulk" && !file) {
      return false;
    }

    if (!selectedTemplateId) {
      return false;
    }

    if (selectedLevels.length === 0 && selectedErc.length === 0) {
      return false;
    }

    return true;
  }, [
    createTab,
    formData.fullName,
    file,
    selectedTemplateId,
    selectedLevels,
    selectedErc,
  ]);

  const toggleLevel = (levelId: string) => {
    //console.log(levelId);
    setSelectedLevels((current) =>
      current.includes(levelId)
        ? current.filter((item) => item !== levelId)
        : [...current, levelId],
    );
  };

  const updateLevelOption = (
    levelId: string,
    optionId: string,
    checked: boolean,
  ) => {
    setLevelConfig((current) => ({
      ...current,
      [levelId]: {
        ...current[levelId],
        [optionId]: checked,
      },
    }));
  };

  const toggleErc = (ercId: string) => {
    setSelectedErc((current) =>
      current.includes(ercId)
        ? current.filter((item) => item !== ercId)
        : [...current, ercId],
    );
  };

  const applyTemplate = (templateId: string) => {
    const template = templates?.find((item) => String(item.id) === templateId);
    setSelectedTemplateId(templateId);

    if (!template) return;

    setSelectedLevels(normalizeLevels(template.levels));
    setSelectedErc(toErcIds(template.ercModules));
    setSelectedDpr(template.dprType || "Sin prueba DPR");
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async () => {
    if (submittingRef.current) return;

    if (createTab === "single" && formData.fullName.trim() === "") {
      setFormError(
        "Selecciona al menos un sujeto antes de emitir el enrollment.",
      );
      return;
    }

    if (createTab === "bulk" && !file) {
      setFormError("Selecciona un archivo antes de emitir el enrollment.");
      return;
    }

    if (!selectedTemplateId) {
      setFormError("Selecciona una plantilla antes de emitir el proceso.");
      return;
    }

    if (selectedLevels.length === 0 && selectedErc.length === 0) {
      setFormError(
        "Selecciona al menos un nivel de identidad o una evaluación ERC.",
      );
      return;
    }

    setFormError(null);
    submittingRef.current = true;
    setSubmitting(true);

    // setBulkResult({
    //   created: selectedEvaluados
    //     .slice(0, Math.max(1, selectedEvaluados.length - 1))
    //     .map((evaluado) => evaluado.id),
    //   skipped:
    //     selectedEvaluados.length > 1
    //       ? [
    //           {
    //             id: selectedEvaluados[selectedEvaluados.length - 1].id,
    //             reason: "Enrollment duplicado detectado.",
    //           },
    //         ]
    //       : [],
    //   errors: [],
    // });

    //console.log(levelConfig);

    const filteredLevelConfig = Object.keys(levelConfig)
      .filter((levelId) => selectedLevels.includes(levelId))
      .map((levelId) => ({
        levelId,
        options: levelConfig[levelId],
      }));

    let fileAttachment: string | null = null;
    if (file) {
      try {
        fileAttachment = await fileToBase64(file);
      } catch (error) {
        console.error("Error leyendo el archivo:", error);
      }
    }

    const payload = {
      evaluados: selectedEvaluados.map((evaluado) => evaluado.id),
      area: selectedArea,
      sucursal: sucursalesCatalog,
      subarea: selectedSubarea,
      levelConfig: filteredLevelConfig,
      levels: selectedLevels,
      ercModules: selectedErc,
      dprType: selectedDpr,
      formData,
      file: fileAttachment,
    };

    // console.log("Payload to submit:", payload);

    const toastId = toast.loading("Guardando proceso...");

    apiInsertEnroll(payload)
      .then((response) => {
        // console.log("Respuesta del backend:", response);

        const isSuccess = response.status === 200;

        if (!isSuccess) {
          toast.update(toastId, {
            render:
              response.message || "Ocurrió un error al emitir el proceso.",
            type: "error",
            isLoading: false,
            autoClose: 4000,
          });
          // Solo reactivamos el botón si falló, para permitir reintentar
          submittingRef.current = false;
          setSubmitting(false);
          return;
        }

        toast.update(toastId, {
          render: "Proceso emitido correctamente.",
          type: "success",
          isLoading: false,
          autoClose: 3000,
          onClose: () => navigate("/enrollments"),
        });
        // Éxito: NO reactivamos el botón, se queda bloqueado
        // hasta que se complete la navegación a /enrollments
      })
      .catch((error) => {
        console.error("Error inserting enrollment:", error);

        toast.update(toastId, {
          render:
            error instanceof Error
              ? error.message
              : "Ocurrió un error al emitir el proceso.",
          type: "error",
          isLoading: false,
          autoClose: 4000,
        });
        // Reactivamos el botón para poder reintentar
        submittingRef.current = false;
        setSubmitting(false);
      });
  };

  if (!isFormReady) {
    return <NewEnrollmentSkeleton />;
  }

  

  // if (bulkResult) {
  //   return (
  //     <PageShell>
  //       <div className="mx-auto max-w-2xl pb-12">
  //         <div className="mb-6">
  //           <h1 className="font-display text-3xl font-bold text-foreground">
  //             Resumen de procesos
  //           </h1>
  //           <p className="mt-1 text-muted-foreground">
  //             Results for {selectedEvaluados.length} selected subject
  //             {selectedEvaluados.length !== 1 ? "s" : ""}.
  //           </p>
  //         </div>
  //         <ResultSummary
  //           result={bulkResult}
  //           selectedEvaluados={selectedEvaluados}
  //           onDone={() => navigate("/enrollments")}
  //         />
  //       </div>
  //     </PageShell>
  //   );
  // }

  return (
    <PageShell>
      <div className="mx-auto flex max-w-3xl flex-col gap-6 pb-12">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Nuevo proceso
          </h1>
          <p className="mt-1 text-muted-foreground">
            Busca y selecciona evaluados, luego configura los módulos de
            verificación.
          </p>
        </div>

        <div className="grid gap-6">
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <Tabs
                items={[
                  { value: "single", label: "Agregar usuario" },
                  { value: "bulk", label: "Carga de usuarios" },
                ]}
                onChange={(value) => {
                  setCreateTab(value);
                  setFileError(null);
                }}
                value={createTab}
              />
              <br />
              <CardTitle className="flex items-center gap-2 text-lg">
                <UserCheck className="h-5 w-5 text-primary" />
                Información del Proceso
              </CardTitle>
              <CardDescription>
                Registra la información básica del proceso de evaluación
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              {createTab === "single" ? (
                <div className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="evaluado-name">Nombre Completo</Label>
                    <Input
                      id="evaluado-name"
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          fullName: event.target.value,
                        }))
                      }
                      placeholder="ej. Juan Pérez"
                      value={formData.fullName}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="evaluado-country">País</Label>
                    <SearchableSelect
                      data-testid="select-country"
                      options={[
                        ...new Set(allCountries.map((country) => country)),
                      ].map((pais) => {
                        const code = getCountryIsoCode(pais);
                        return {
                          value: pais,
                          label: formatCountryLabel(pais),
                          icon: code ? (
                            <CountryFlagIcon code={code} countryName={pais} />
                          ) : undefined,
                        };
                      })}
                      value={selectedCountry}
                      onChange={(value) => {
                        setSelectedCountry(value);
                        setSelectedSubarea("");
                      }}
                      placeholder="Selecciona un país..."
                      searchPlaceholder="Buscar país..."
                      emptyMessage="No se encontraron países"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="evaluado-curp">
                      Identificación nacional (CURP/NIN)
                    </Label>
                    <Input
                      id="evaluado-curp"
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          ninOrCurp: event.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="ej. VAXJ850312HDFRNN09"
                      value={formData.ninOrCurp}
                      maxLength={Characters}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="evaluado-phone">Teléfono</Label>
                    <Input
                      id="evaluado-phone"
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                      placeholder="ej. 1 234 567 89 01"
                      value={formData.phone}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="evaluado-email">Email</Label>
                    <Input
                      id="evaluado-email"
                      onChange={(event) =>
                        setFormData((current) => ({
                          ...current,
                          email: event.target.value,
                        }))
                      }
                      placeholder="ej. juan@example.com"
                      type="email"
                      value={formData.email}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {!importSummary ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-slate-50/50 p-8">
                      <Upload className="mb-4 h-10 w-10 text-slate-400" />
                      <p className="text-center text-sm font-medium text-slate-600">
                        Carga tu archivo CSV o Excel
                      </p>
                      <p className="mb-6 mt-1 text-center text-xs text-slate-400">
                        El archivo debe incluir: Nombre Completo, CURP, Celular,
                        Correo
                      </p>
                      <input
                        accept=".csv,.xlsx,.xls"
                        className="hidden"
                        onChange={(event) => {
                          const selected = event.target.files?.[0] ?? null;

                          if (!selected) {
                            setFile(null);
                            return;
                          }

                          const allowedExtensions = [".csv", ".xlsx", ".xls"];
                          const fileName = selected.name.toLowerCase();
                          const isValidExtension = allowedExtensions.some(
                            (ext) => fileName.endsWith(ext),
                          );

                          if (!isValidExtension) {
                            setFileError(
                              "Solo se aceptan archivos CSV o Excel (.csv, .xlsx, .xls). Intenta con otro archivo.",
                            );
                            setFile(null);
                            event.target.value = "";
                            return;
                          }

                          setFileError(null);
                          setFile(selected);
                        }}
                        ref={fileInputRef}
                        type="file"
                      />
                      <div className="flex w-full flex-col gap-3">
                        <Button
                          onClick={() => fileInputRef.current?.click()}
                          type="button"
                          variant="secondary"
                        >
                          {file ? file.name : "Seleccionar archivo"}
                        </Button>

                        {fileError ? (
                          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{fileError}</span>
                          </div>
                        ) : null}

                        <Button
                          disabled={!file || importing}
                          onClick={handleBulkImport}
                          type="button"
                        >
                          {importing ? "Importando..." : "Iniciar importación"}
                        </Button>
                        <Button
                          className="text-primary"
                          onClick={downloadTemplate}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <FileDown className="mr-2 h-4 w-4" />
                          Descargar plantilla (CSV)
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg border border-border bg-slate-50 p-3">
                          <div className="text-xs text-muted-foreground">
                            Total de filas
                          </div>
                          <div className="text-xl font-bold">
                            {importSummary.total}
                          </div>
                        </div>
                        <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-emerald-700">
                          <div className="text-xs text-emerald-600">
                            Creados
                          </div>
                          <div className="text-xl font-bold">
                            {importSummary.created}
                          </div>
                        </div>
                        <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-blue-700">
                          <div className="text-xs text-blue-600">
                            Actualizados
                          </div>
                          <div className="text-xl font-bold">
                            {importSummary.updated}
                          </div>
                        </div>
                        <div className="rounded-lg border border-rose-100 bg-rose-50 p-3 text-rose-700">
                          <div className="text-xs text-rose-600">Fallidos</div>
                          <div className="text-xl font-bold">
                            {importSummary.failed}
                          </div>
                        </div>
                      </div>

                      {importSummary.errors.length > 0 ? (
                        <div className="max-h-[200px] space-y-2 overflow-y-auto rounded-lg border border-border p-3">
                          <p className="flex items-center text-sm font-semibold text-rose-600">
                            <AlertCircle className="mr-2 h-4 w-4" />
                            Errores de importación
                          </p>
                          {importSummary.errors.map((error, index) => (
                            <div
                              key={`${error.row}-${index}`}
                              className="border-b border-border/50 pb-1 text-xs text-slate-500"
                            >
                              Fila {error.row}: {error.message}
                            </div>
                          ))}
                        </div>
                      ) : null}

                      <Button
                        className="w-full"
                        onClick={() => setImportSummary(null)}
                        type="button"
                        variant="secondary"
                      >
                        Importar otro archivo
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {templates && templates.length > 0 ? (
            <Card className="border-border shadow-sm">
              <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Settings2 className="h-5 w-5 text-primary" />
                  Aplicar plantilla <span className="text-red-500">*</span>
                </CardTitle>
                <CardDescription>
                  Precarga niveles y evaluaciones ERC desde una plantilla
                  guardada.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <SearchableSelect
                  data-testid="select-template"
                  options={(templates ?? []).map((template) => ({
                    value: String(template.id),
                    label: template.name,
                  }))}
                  value={selectedTemplateId}
                  onChange={(value) => applyTemplate(value)}
                  placeholder="Selecciona una plantilla..."
                  searchPlaceholder="Buscar plantilla..."
                  emptyMessage="No se encontraron plantillas"
                />
              </CardContent>
            </Card>
          ) : null}

          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Empresa
              </CardTitle>
              <CardDescription>
                Por favor, elija la empresa para asignar procesos.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <SearchableSelect
                data-testid="select-area"
                options={[
                  ...new Set(
                    empresasCatalog.map((empresa) => empresa.nombreArea),
                  ),
                ].map((nombreArea) => ({
                  value: nombreArea,
                  label: nombreArea,
                }))}
                value={selectedArea}
                onChange={(value) => {
                  setSelectedArea(value);
                  setSelectedSubarea("");
                }}
                placeholder="Selecciona una empresa..."
                searchPlaceholder="Buscar empresa..."
                emptyMessage="No se encontraron empresas"
              />
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Sucursales
              </CardTitle>
              <CardDescription>
                Asigna el colaborador o colaboradores a un área para facilitar
                su segmentación posterior.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <SearchableSelect
                data-testid="select-sucursal"
                options={areasCatalog.map((area) => ({
                  value: area.nombreArea,
                  label: area.nombreArea,
                }))}
                value={sucursalesCatalog}
                onChange={(value) => {
                  setSucursalesCatalog(value);
                }}
                placeholder="Selecciona una sucursal..."
                searchPlaceholder="Buscar sucursal..."
              />
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm">
            <CardHeader className="border-b border-border/50 bg-slate-50/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Subárea
              </CardTitle>
              <CardDescription>
                Asigna una subárea vinculada al área seleccionada.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <SearchableSelect
                data-testid="select-subarea"
                options={subareaOptions.map((subarea: string) => ({
                  value: subarea,
                  label: subarea,
                }))}
                value={selectedSubarea}
                onChange={setSelectedSubarea}
                disabled={!selectedArea || subareaOptions.length === 0}
                placeholder={
                  selectedArea
                    ? "Selecciona una subárea..."
                    : "Selecciona un área primero"
                }
                searchPlaceholder="Buscar subárea..."
              />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Shield className="h-5 w-5 text-primary" />
              <h2 className="font-display text-xl font-bold">
                Configuración de niveles de identidad
              </h2>
            </div>

            {levelDefinitions.map((level) => {
              const isSelected = selectedLevels.includes(level.id);

              return (
                <Card
                  key={level.id}
                  className={`border-border shadow-sm transition-all ${
                    isSelected ? "ring-1 ring-primary/20" : ""
                  }`}
                >
                  <div className="flex items-center gap-4 p-4">
                    <input
                      checked={isSelected}
                      data-testid={`level-switch-${level.id}`}
                      onChange={() => toggleLevel(level.id)}
                      type="checkbox"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-slate-800">
                          {level.id} - {level.name}
                        </h3>
                        <button
                          aria-label={`¿Qué es ${level.id}?`}
                          data-testid={`help-btn-${level.id}`}
                          onClick={() => setHelpKey(level.id)}
                          type="button"
                        >
                          <HelpCircle className="h-4 w-4 text-slate-400 transition-colors hover:text-primary" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {level.desc}
                      </p>
                    </div>
                  </div>

                  {isSelected ? (
                    <div className="grid grid-cols-1 gap-4 border-t border-border/50 bg-slate-50/30 px-12 pb-4 pt-2 sm:grid-cols-2">
                      {level.options.map((option) => (
                        <div
                          key={option.id}
                          className="flex items-center justify-between gap-4"
                        >
                          <Label className="text-sm">{option.label}</Label>
                          <input
                            checked={levelConfig[level.id][option.id]}
                            onChange={(event) =>
                              updateLevelOption(
                                level.id,
                                option.id,
                                event.target.checked,
                              )
                            }
                            type="checkbox"
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}
                </Card>
              );
            })}
          </div>

          <div className="mt-4 space-y-5">
            <div className="flex items-center gap-3 px-2">
              <CheckCheck className="h-5 w-5 text-primary" />
              <h2 className="font-display text-xl font-bold">
                Evaluaciones ERC
              </h2>
            </div>

            <Card className="border-border shadow-sm rounded-xl">
              <CardContent className="!p-4">
                <div className="grid grid-cols-1 gap-y-5 gap-x-8 sm:grid-cols-2">
                  {ercCatalog.map((option) => (
                    <div
                      key={option.id}
                      className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">
                          {option.label}
                        </Label>

                        <button
                          onClick={() => setHelpKey(option.id)}
                          type="button"
                          className="flex items-center justify-center"
                        >
                          <HelpCircle className="h-4 w-4 text-slate-400 hover:text-primary" />
                        </button>
                      </div>

                      <input
                        type="checkbox"
                        checked={selectedErc.includes(option.id)}
                        onChange={() => toggleErc(option.id)}
                        className="h-4 w-4"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-2 space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Shield className="h-5 w-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-bold">Pruebas DPR</h2>
                <p className="text-xs text-muted-foreground">
                  Selecciona una sola prueba DPR (opcional).
                </p>
              </div>
            </div>

            <Card className="border-border shadow-sm">
              <CardContent className="pt-5">
                <SearchableSelect
                  data-testid="select-dpr-type"
                  options={dprOptions.map((option) => ({
                    value: option,
                    label: option,
                  }))}
                  value={selectedDpr}
                  onChange={setSelectedDpr}
                  placeholder="Selecciona un tipo de DPR..."
                  searchPlaceholder="Buscar tipo de DPR..."
                  emptyMessage="No se encontraron tipos de DPR"
                />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex-col">
              <CardTitle>Resumen</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5">
              {formError ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              ) : null}

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Plantilla
                </div>
                <div className="mt-2 text-sm font-semibold text-foreground">
                  {selectedTemplate?.name}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {selectedTemplate?.description}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Evaluados seleccionados
                </div>
                <div className="mt-2 text-sm font-semibold text-foreground">
                  {formData.fullName || "—"}
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Área / subárea
                </div>
                <div className="mt-2 text-sm font-semibold text-foreground">
                  {selectedArea || "—"} / {selectedSubarea || "—"}
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-semibold text-foreground">
                  Niveles
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedLevels.length > 0 ? (
                    selectedLevels.map((item) => (
                      <Badge key={item} tone="neutral">
                        {item}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-semibold text-foreground">
                  ERC
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedErc.length > 0 ? (
                    ercCatalog
                      .filter((option) => selectedErc.includes(option.id))
                      .map((option) => (
                        <Badge key={option.id} tone="brand">
                          {option.plainLabel}
                        </Badge>
                      ))
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-semibold text-foreground">
                  DPR
                </div>
                <Badge tone="neutral">{selectedDpr || "Sin prueba DPR"}</Badge>
              </div>

              {/* <Button onClick={handleSubmit} type="button">
                Generar nuevo proceso
              </Button> */}
              <Button
                disabled={submitting || !isFormValid}
                onClick={handleSubmit}
                type="button"
              >
                {submitting ? "Emitiendo..." : "Generar nuevo proceso"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ModalFrame
        description={helpKey ? moduleHelp[helpKey]?.text : undefined}
        maxWidthClassName="max-w-lg"
        onClose={() => setHelpKey(null)}
        open={!!helpKey}
        title={helpKey ? moduleHelp[helpKey]?.title || "" : ""}
      >
        <div className="text-sm text-muted-foreground">
          {helpKey ? moduleHelp[helpKey]?.text : ""}
        </div>
      </ModalFrame>
    </PageShell>
  );
}
