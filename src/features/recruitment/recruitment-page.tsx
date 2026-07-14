import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  Map,
  MapPin,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs } from "@/components/ui/tabs";
import { ModalFrame } from "@/features/users/components/modal-frame";
import { workLocationsMock } from "@/mock/console-data";

type SourceFilter = "best" | "n1b" | "n2b";
type MapTab = "heatmap" | "proximity";

type WorkLocationRecord = {
  id: number;
  name: string;
  address: string;
  region: string;
  occupancy: number;
  lat: number;
  lng: number;
  notes?: string;
};

type RecruitmentPoint = {
  evaluadoId: number;
  fullName: string;
  curpOrNin: string;
  postalCode: string;
  addressFull: string;
  lat: number;
  lng: number;
  source: "BEST" | "N1B" | "N2B";
};

type ProximityResult = {
  evaluadoId: number;
  fullName: string;
  curpOrNin: string;
  postalCode: string;
  addressFull: string;
  distanceKm: number;
  etaMinutes: number;
  location: { lat: number; lng: number };
  source: string;
  travelTimes: {
    drivingMinutes: number;
    transitMinutes: number;
    walkingMinutes: number;
    cyclingMinutes: number;
  };
};

type ClosestLocationResult = {
  evaluado: RecruitmentPoint;
  closest: WorkLocationRecord & { distanceKm: number };
  ranked: Array<{ workLocationId: number; name: string; distanceKm: number }>;
};

type GeoSuggestion = {
  displayName: string;
  address: string;
  lat: number;
  lng: number;
};

type HeatPoint = {
  lat: number;
  lng: number;
  count: number;
  postalCode: string;
};

const tabs = [
  { value: "heatmap", label: "Mapa de Calor" },
  { value: "proximity", label: "Análisis de Proximidad" },
];

const sourceOptions = [
  { value: "best", label: "Mejor (N2B→N1B)" },
  { value: "n2b", label: "Solo N2B" },
  { value: "n1b", label: "Solo N1B" },
] as const;

const MEXICO_CENTER: [number, number] = [23.6345, -102.5528];
const DEFAULT_ZOOM = 5;

const geoSuggestions: GeoSuggestion[] = [
  { displayName: "Paseo de la Reforma 215, CDMX", address: "Paseo de la Reforma 215, Ciudad de México", lat: 19.4282, lng: -99.1676 },
  { displayName: "Carretera 57 km 198, Querétaro", address: "Carretera 57 km 198, Querétaro", lat: 20.6415, lng: -100.4058 },
  { displayName: "Av. Vallarta 8890, Guadalajara", address: "Av. Vallarta 8890, Guadalajara, Jalisco", lat: 20.6736, lng: -103.4378 },
  { displayName: "Circuito Interior Industrial 3, Altamira", address: "Circuito Interior Industrial 3, Altamira, Tamaulipas", lat: 22.3922, lng: -97.9358 },
];

const recruitmentPoints: RecruitmentPoint[] = [
  {
    evaluadoId: 101,
    fullName: "Carlos Rivera",
    curpOrNin: "RICC920305HDFVRS09",
    postalCode: "01219",
    addressFull: "Santa Fe, Álvaro Obregón, CDMX",
    lat: 19.3612,
    lng: -99.2732,
    source: "N2B",
  },
  {
    evaluadoId: 102,
    fullName: "Mónica Trujillo",
    curpOrNin: "TRUM910710MDFLNC02",
    postalCode: "76120",
    addressFull: "Juriquilla, Querétaro",
    lat: 20.7041,
    lng: -100.4471,
    source: "BEST",
  },
  {
    evaluadoId: 103,
    fullName: "Sandra León",
    curpOrNin: "LESA950218MDFNNS03",
    postalCode: "11529",
    addressFull: "Polanco, Miguel Hidalgo, CDMX",
    lat: 19.4337,
    lng: -99.1966,
    source: "N1B",
  },
  {
    evaluadoId: 104,
    fullName: "Dalia Moreno",
    curpOrNin: "MODA900922MJCNRL05",
    postalCode: "44100",
    addressFull: "Centro, Guadalajara, Jalisco",
    lat: 20.6762,
    lng: -103.3477,
    source: "BEST",
  },
  {
    evaluadoId: 105,
    fullName: "Iván Sotelo",
    curpOrNin: "SOII930115HDFTTV08",
    postalCode: "89603",
    addressFull: "Altamira, Tamaulipas",
    lat: 22.4036,
    lng: -97.9386,
    source: "N2B",
  },
  {
    evaluadoId: 106,
    fullName: "Verónica Castañeda",
    curpOrNin: "CAVV940603MDFSRN04",
    postalCode: "64000",
    addressFull: "Centro, Monterrey, Nuevo León",
    lat: 25.6691,
    lng: -100.3092,
    source: "N1B",
  },
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function fmtMins(minutes: number | null | undefined) {
  if (minutes == null) return "—";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

function sourceMatches(pointSource: RecruitmentPoint["source"], filter: SourceFilter) {
  if (filter === "best") return true;
  return filter === "n1b" ? pointSource === "N1B" : pointSource === "N2B";
}

function RecenterMap({
  center,
  zoom,
}: {
  center: [number, number];
  zoom: number;
}) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

function useDebounce<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [delay, value]);

  return debounced;
}

function EvaluadoSearch({
  onSelect,
}: {
  onSelect: (point: RecruitmentPoint) => void;
}) {
  const [query, setQuery] = useState("");
  const [showList, setShowList] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setShowList(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const results = useMemo(
    () =>
      recruitmentPoints.filter((point) => {
        const normalized = query.trim().toLowerCase();
        if (normalized.length < 2) return false;
        return point.fullName.toLowerCase().includes(normalized) || point.curpOrNin.toLowerCase().includes(normalized);
      }),
    [query],
  );

  return (
    <div className="relative" ref={ref}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-9 pl-8 text-xs"
          data-testid="input-evaluado-search"
          onChange={(event) => {
            setQuery(event.target.value);
            setShowList(true);
          }}
          onFocus={() => results.length > 0 && setShowList(true)}
          placeholder=""
          value={query}
        />
      </div>

      {showList && results.length > 0 ? (
        <div className="absolute top-full z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-md border bg-popover shadow-lg">
          {results.map((point) => (
            <button
              key={point.evaluadoId}
              className="w-full border-b px-3 py-2 text-left text-xs transition-colors hover:bg-accent last:border-0"
              data-testid={`evaluado-search-result-${point.evaluadoId}`}
              onMouseDown={() => {
                onSelect(point);
                setQuery(point.fullName);
                setShowList(false);
              }}
              type="button"
            >
              <div className="font-medium">{point.fullName}</div>
              <div className="font-mono text-muted-foreground">{point.curpOrNin}</div>
            </button>
          ))}
        </div>
      ) : null}

      {showList && query.length >= 2 && results.length === 0 ? (
        <div className="absolute top-full z-50 mt-1 w-full rounded-md border bg-popover px-3 py-2 text-xs text-muted-foreground shadow-md">Sin resultados</div>
      ) : null}
    </div>
  );
}

function AddWorkLocationModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (location: WorkLocationRecord) => void;
}) {
  const [name, setName] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [notes, setNotes] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const suggestions = useMemo(
    () =>
      geoSuggestions.filter((item) =>
        addressInput.trim().length >= 3 ? item.displayName.toLowerCase().includes(addressInput.toLowerCase()) : false,
      ),
    [addressInput],
  );

  const reset = () => {
    setName("");
    setAddressInput("");
    setLat("");
    setLng("");
    setNotes("");
    setShowSuggestions(false);
  };

  return (
    <ModalFrame
      description="Agrega un nuevo lugar de trabajo para rankear colaboradores por cercanía."
      maxWidthClassName="max-w-md"
      onClose={() => {
        reset();
        onClose();
      }}
      open={open}
      title="Agregar lugar de trabajo"
    >
      <div className="space-y-4 py-2">
        <div className="space-y-1.5">
          <Label className="text-xs">Nombre *</Label>
          <Input className="h-9" data-testid="input-location-name" onChange={(event) => setName(event.target.value)} placeholder="Ej. Oficina CDMX - Reforma" value={name} />
        </div>

        <div className="relative space-y-1.5" ref={ref}>
          <Label className="text-xs">Dirección *</Label>
          <Input
            className="h-9"
            data-testid="input-location-address"
            onChange={(event) => {
              setAddressInput(event.target.value);
              setLat("");
              setLng("");
              setShowSuggestions(true);
            }}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Escribe una dirección para buscar..."
            value={addressInput}
          />

          {showSuggestions && suggestions.length > 0 ? (
            <div className="absolute top-full z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-md border bg-popover shadow-lg">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="w-full border-b px-3 py-2 text-left text-xs transition-colors hover:bg-accent last:border-0"
                  data-testid={`geocode-suggestion-${index}`}
                  onMouseDown={() => {
                    setAddressInput(suggestion.displayName);
                    setLat(suggestion.lat.toFixed(6));
                    setLng(suggestion.lng.toFixed(6));
                    setShowSuggestions(false);
                  }}
                  type="button"
                >
                  <div className="truncate font-medium">{suggestion.displayName}</div>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Latitud</Label>
            <Input className="h-9 font-mono text-xs" data-testid="input-location-lat" onChange={(event) => setLat(event.target.value)} placeholder="19.4326" value={lat} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Longitud</Label>
            <Input className="h-9 font-mono text-xs" data-testid="input-location-lng" onChange={(event) => setLng(event.target.value)} placeholder="-99.1332" value={lng} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Notas (opcional)</Label>
          <Textarea className="h-16 resize-none text-xs" data-testid="input-location-notes" onChange={(event) => setNotes(event.target.value)} placeholder="Información adicional..." value={notes} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button onClick={() => { reset(); onClose(); }} size="sm" type="button" variant="secondary">
            Cancelar
          </Button>
          <Button
            data-testid="button-save-location"
            onClick={() => {
              const parsedLat = Number(lat);
              const parsedLng = Number(lng);
              if (!name.trim() || !addressInput.trim() || Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) return;
              onCreated({
                id: Date.now(),
                name: name.trim(),
                address: addressInput.trim(),
                region: "Nueva",
                occupancy: 50,
                lat: parsedLat,
                lng: parsedLng,
                notes: notes.trim(),
              });
              reset();
            }}
            size="sm"
            type="button"
          >
            Guardar lugar
          </Button>
        </div>
      </div>
    </ModalFrame>
  );
}

export function RecruitmentPage() {
  const [source, setSource] = useState<SourceFilter>("best");
  const [mapTab, setMapTab] = useState<MapTab>("heatmap");
  const [highlightedPostal, setHighlightedPostal] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState("Datos sincronizados con la base");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedWorkLocId, setSelectedWorkLocId] = useState<string>("");
  const [rankingSearch, setRankingSearch] = useState("");
  const [selectedEvaluado, setSelectedEvaluado] = useState<RecruitmentPoint | null>(null);
  const [closestResult, setClosestResult] = useState<ClosestLocationResult | null>(null);
  const [closestError, setClosestError] = useState<string | null>(null);
  const [proximityResults, setProximityResults] = useState<ProximityResult[]>([]);
  const [workLocations, setWorkLocations] = useState<WorkLocationRecord[]>(
    workLocationsMock.map((location, index) => ({
      ...location,
      lat: [19.4282, 20.6415, 22.3922, 20.6736][index] ?? 19.4326,
      lng: [-99.1676, -100.4058, -97.9358, -103.3477][index] ?? -99.1332,
      notes: index === 0 ? "Punto corporativo con alta concentración de vacantes." : "",
    })),
  );
  const debouncedRankingSearch = useDebounce(rankingSearch, 250);

  const filteredPoints = useMemo(
    () => recruitmentPoints.filter((point) => sourceMatches(point.source, source)),
    [source],
  );

  const postalSummary = useMemo(() => {
    const grouped = filteredPoints.reduce<Record<string, number>>((accumulator, point) => {
      accumulator[point.postalCode] = (accumulator[point.postalCode] ?? 0) + 1;
      return accumulator;
    }, {});

    return Object.entries(grouped)
      .map(([postalCode, count]) => ({ postalCode, count }))
      .sort((left, right) => right.count - left.count);
  }, [filteredPoints]);

  const heatmapPoints = useMemo<HeatPoint[]>(() => {
    const grouped = filteredPoints.reduce<Record<string, { count: number; latSum: number; lngSum: number }>>((accumulator, point) => {
      const bucket = accumulator[point.postalCode] ?? { count: 0, latSum: 0, lngSum: 0 };
      bucket.count += 1;
      bucket.latSum += point.lat;
      bucket.lngSum += point.lng;
      accumulator[point.postalCode] = bucket;
      return accumulator;
    }, {});

    return Object.entries(grouped).map(([postalCode, value]) => ({
      postalCode,
      count: value.count,
      lat: value.latSum / value.count,
      lng: value.lngSum / value.count,
    }));
  }, [filteredPoints]);

  const selectedWorkLoc = workLocations.find((location) => String(location.id) === selectedWorkLocId) ?? null;
  const workMarkerPos: [number, number] = selectedWorkLoc ? [selectedWorkLoc.lat, selectedWorkLoc.lng] : [19.4326, -99.1332];
  const maxCount = Math.max(1, ...heatmapPoints.map((point) => point.count));

  const baseProximityResults = useMemo<ProximityResult[]>(() => {
    const anchor = selectedWorkLoc ?? workLocations[0];
    if (!anchor) return [];
    return filteredPoints
      .map((point) => {
        const distanceKm = haversineKm(anchor.lat, anchor.lng, point.lat, point.lng);
        const roundedDistance = Number(distanceKm.toFixed(1));
        const drivingMinutes = Math.max(8, Math.round(distanceKm * 4));
        return {
          evaluadoId: point.evaluadoId,
          fullName: point.fullName,
          curpOrNin: point.curpOrNin,
          postalCode: point.postalCode,
          addressFull: point.addressFull,
          distanceKm: roundedDistance,
          etaMinutes: drivingMinutes,
          location: { lat: point.lat, lng: point.lng },
          source: point.source,
          travelTimes: {
            drivingMinutes,
            transitMinutes: drivingMinutes + 18,
            walkingMinutes: drivingMinutes * 4,
            cyclingMinutes: drivingMinutes * 2,
          },
        };
      })
      .sort((left, right) => left.distanceKm - right.distanceKm);
  }, [filteredPoints, selectedWorkLoc, workLocations]);

  const filteredRanking = useMemo(() => {
    const normalized = debouncedRankingSearch.trim().toLowerCase();
    if (!normalized) return proximityResults;
    return proximityResults.filter(
      (result) => result.fullName.toLowerCase().includes(normalized) || result.curpOrNin.toLowerCase().includes(normalized),
    );
  }, [debouncedRankingSearch, proximityResults]);

  const handleSync = () => {
    setSyncNotice(`Sincronización completada · ${filteredPoints.length} colaboradores con ubicación detectada.`);
  };

  const handleFindClosest = () => {
    if (!selectedEvaluado) return;

    const ranked = workLocations
      .map((location) => ({
        workLocationId: location.id,
        name: location.name,
        distanceKm: Number(haversineKm(location.lat, location.lng, selectedEvaluado.lat, selectedEvaluado.lng).toFixed(1)),
      }))
      .sort((left, right) => left.distanceKm - right.distanceKm);

    const closestLocation = workLocations.find((location) => location.id === ranked[0]?.workLocationId);
    if (!closestLocation) {
      setClosestError("No se encontró un lugar de trabajo cercano.");
      setClosestResult(null);
      return;
    }

    setClosestError(null);
    setClosestResult({
      evaluado: selectedEvaluado,
      closest: { ...closestLocation, distanceKm: ranked[0].distanceKm },
      ranked,
    });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-screen-2xl space-y-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 font-display text-3xl font-bold tracking-tight">
              <Map className="h-7 w-7 text-primary" />
              Reclutamiento Inteligente
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Análisis geoespacial de personas validadas (N1B/N2B)</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Label className="whitespace-nowrap text-xs text-muted-foreground">Fuente</Label>
              <select
                className="h-8 w-36 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                data-testid="select-source"
                onChange={(event) => setSource(event.target.value as SourceFilter)}
                value={source}
              >
                {sourceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <Button className="h-8 gap-1.5" data-testid="button-sync" onClick={handleSync} size="sm" type="button" variant="secondary">
              <RefreshCw className="h-3.5 w-3.5" />
              Sincronizar
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">{syncNotice}</div>

        <Tabs items={tabs} onChange={(value) => setMapTab(value as MapTab)} value={mapTab} />

        {mapTab === "heatmap" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
            <Card className="flex max-h-[600px] flex-col">
              <CardHeader className="px-4 pb-2 pt-4">
                <CardTitle className="flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="h-4 w-4 text-primary" />
                  Top ubicaciones por CP
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto px-0 pb-0">
                {!postalSummary.length ? (
                  <div className="px-4 py-8 text-center text-xs text-muted-foreground">Sin datos. Haz clic en "Sincronizar" para extraer ubicaciones.</div>
                ) : (
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="px-4 py-2 text-left font-medium text-muted-foreground">C.P.</th>
                        <th className="px-4 py-2 text-right font-medium text-muted-foreground">Colaboradores</th>
                      </tr>
                    </thead>
                    <tbody>
                      {postalSummary.map((row) => (
                        <tr
                          key={row.postalCode}
                          className={`cursor-pointer border-b transition-colors last:border-0 ${highlightedPostal === row.postalCode ? "bg-primary/10 text-primary" : "hover:bg-muted/50"}`}
                          data-testid={`postal-row-${row.postalCode}`}
                          onClick={() => setHighlightedPostal((current) => (current === row.postalCode ? null : row.postalCode))}
                        >
                          <td className="px-4 py-2 font-mono">{row.postalCode}</td>
                          <td className="px-4 py-2 text-right">
                            <Badge className="text-xs" tone="neutral">
                              {row.count}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div data-testid="map-heatmap" style={{ height: 580, isolation: "isolate" }}>
                  <MapContainer center={MEXICO_CENTER} style={{ height: "100%", width: "100%" }} zoom={DEFAULT_ZOOM}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {heatmapPoints.map((point) => {
                      const highlighted = highlightedPostal === point.postalCode;
                      const radius = Math.max(10, Math.min(40, (point.count / maxCount) * 40));
                      return (
                        <CircleMarker
                          key={point.postalCode}
                          center={[point.lat, point.lng]}
                          pathOptions={{
                            color: highlighted ? "#f59e0b" : "#ef4444",
                            fillColor: highlighted ? "#fbbf24" : "#f87171",
                            fillOpacity: 0.65,
                            weight: highlighted ? 2 : 1,
                          }}
                          radius={radius}
                        >
                          <Popup>
                            <div className="text-xs">
                              <div className="font-semibold">CP: {point.postalCode || "Desconocido"}</div>
                              <div>
                                {point.count} colaborador{point.count !== 1 ? "es" : ""}
                              </div>
                              <div className="text-muted-foreground">
                                {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                              </div>
                            </div>
                          </Popup>
                        </CircleMarker>
                      );
                    })}
                  </MapContainer>
                </div>
                <div className="flex items-center gap-3 border-t px-4 py-2 text-xs text-muted-foreground">
                  <span>Densidad:</span>
                  <div className="flex items-center gap-1">
                    <div className="h-2 w-2 rounded-full bg-red-300" />
                    <span>Baja</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-3 w-3 rounded-full bg-red-400" />
                    <span>Media</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-4 w-4 rounded-full bg-red-500" />
                    <span>Alta</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-1.5 text-sm font-semibold">
                      <Building2 className="h-4 w-4 text-primary" />
                      Lugar de trabajo
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Selecciona un lugar guardado para rankear colaboradores por distancia.</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {!workLocations.length ? (
                      <div className="rounded-md border border-dashed py-3 text-center text-xs text-muted-foreground">
                        No hay lugares guardados.
                        <button className="mt-1 block w-full text-primary underline" onClick={() => setShowAddModal(true)} type="button">
                          Agrega una ubicación
                        </button>
                      </div>
                    ) : (
                      <select
                        className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground"
                        data-testid="select-work-location"
                        onChange={(event) => setSelectedWorkLocId(event.target.value)}
                        value={selectedWorkLocId}
                      >
                        <option value="">Seleccionar lugar de trabajo...</option>
                        {workLocations.map((location) => (
                          <option key={location.id} value={String(location.id)}>
                            {location.name}
                          </option>
                        ))}
                      </select>
                    )}

                    {selectedWorkLoc ? (
                      <div className="space-y-1 rounded-md border bg-muted/30 p-2.5">
                        <div className="text-xs font-medium">{selectedWorkLoc.name}</div>
                        <div className="text-xs text-muted-foreground">{selectedWorkLoc.address}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {selectedWorkLoc.lat.toFixed(5)}, {selectedWorkLoc.lng.toFixed(5)}
                        </div>
                        {selectedWorkLoc.notes ? <div className="text-xs italic text-muted-foreground">{selectedWorkLoc.notes}</div> : null}
                        <Button
                          className="h-6 px-1.5 text-xs text-destructive hover:text-destructive"
                          data-testid="button-delete-location"
                          onClick={() => {
                            setWorkLocations((current) => current.filter((location) => location.id !== selectedWorkLoc.id));
                            setSelectedWorkLocId("");
                            setProximityResults([]);
                          }}
                          size="sm"
                          type="button"
                          variant="ghost"
                        >
                          <Trash2 className="mr-1 h-3 w-3" />
                          Eliminar
                        </Button>
                      </div>
                    ) : null}

                    <Button className="h-8 w-full gap-1.5 text-xs" data-testid="button-add-location" onClick={() => setShowAddModal(true)} size="sm" type="button" variant="secondary">
                      <Plus className="h-3.5 w-3.5" />
                      Agregar nueva ubicación
                    </Button>

                    <Button
                      className="w-full"
                      data-testid="button-calc-proximity"
                      disabled={!workLocations.length}
                      onClick={() => {
                        setProximityResults(baseProximityResults);
                        setSyncNotice(`Proximidad recalculada para ${selectedWorkLoc?.name || workLocations[0]?.name}.`);
                      }}
                      size="sm"
                      type="button"
                    >
                      Calcular cercanía
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-1.5 text-sm font-semibold">
                      <Users className="h-4 w-4 text-primary" />
                      Lugar más cercano a un colaborador
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">Busca un colaborador y encuentra su lugar de trabajo más cercano.</p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <EvaluadoSearch
                      onSelect={(point) => {
                        setSelectedEvaluado(point);
                        setClosestResult(null);
                        setClosestError(null);
                      }}
                    />

                    {selectedEvaluado ? (
                      <Button className="h-8 w-full gap-1.5 text-xs" data-testid="button-find-closest" onClick={handleFindClosest} size="sm" type="button" variant="secondary">
                        <Navigation className="h-3.5 w-3.5" />
                        Encontrar lugar más cercano
                      </Button>
                    ) : null}

                    {closestError ? <div className="rounded-md border border-dashed bg-muted/30 px-3 py-2 text-center text-xs text-muted-foreground">{closestError}</div> : null}

                    {closestResult ? (
                      <div className="space-y-2">
                        <div className="space-y-1.5 rounded-md border border-green-200 bg-green-50 p-3">
                          <div className="text-xs font-semibold text-green-800">Lugar más cercano</div>
                          <div className="text-sm font-bold">{closestResult.closest.name}</div>
                          <div className="text-xs text-muted-foreground">{closestResult.closest.address}</div>
                          <div className="flex items-center gap-2 text-xs">
                            <Badge className="text-xs" tone="success">
                              {closestResult.closest.distanceKm} km
                            </Badge>
                            <span className="text-muted-foreground">Fuente: {closestResult.evaluado.source}</span>
                          </div>
                        </div>

                        {closestResult.ranked.length > 1 ? (
                          <div className="space-y-1">
                            <div className="text-xs font-medium text-muted-foreground">Top {Math.min(5, closestResult.ranked.length)} más cercanos:</div>
                            {closestResult.ranked.slice(0, 5).map((item, index) => (
                              <div key={item.workLocationId} className="flex items-center justify-between border-b py-1 text-xs last:border-0" data-testid={`closest-ranked-${index}`}>
                                <span className={index === 0 ? "font-semibold" : ""}>
                                  {index + 1}. {item.name}
                                </span>
                                <Badge className="text-xs" tone={index === 0 ? "success" : "neutral"}>
                                  {item.distanceKm} km
                                </Badge>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>

                {proximityResults.length > 0 ? (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-1.5 text-sm font-semibold">
                        <Users className="h-4 w-4 text-primary" />
                        {proximityResults.length} colaborador{proximityResults.length !== 1 ? "es" : ""} rankeados
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="max-h-72 overflow-y-auto p-0">
                      <table className="w-full text-xs">
                        <thead className="sticky top-0 bg-card">
                          <tr className="border-b">
                            <th className="px-3 py-2 text-left font-medium text-muted-foreground">Nombre</th>
                            <th className="px-3 py-2 text-right font-medium text-muted-foreground">km</th>
                          </tr>
                        </thead>
                        <tbody>
                          {proximityResults.map((result, index) => (
                            <tr key={result.evaluadoId} className="border-b transition-colors hover:bg-muted/30 last:border-0" data-testid={`proximity-row-${result.evaluadoId}`}>
                              <td className="px-3 py-2">
                                <div className="max-w-[150px] truncate font-medium">{result.fullName}</div>
                                <div className="font-mono text-muted-foreground">{result.postalCode}</div>
                              </td>
                              <td className="px-3 py-2 text-right font-mono">
                                <Badge className="text-xs" tone={index < 3 ? "brand" : "neutral"}>
                                  {result.distanceKm} km
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                ) : null}
              </div>

              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <div data-testid="map-proximity" style={{ height: 580, isolation: "isolate" }}>
                    <MapContainer center={workMarkerPos} style={{ height: "100%", width: "100%" }} zoom={10}>
                      <RecenterMap center={workMarkerPos} zoom={10} />
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      {selectedWorkLoc ? (
                        <CircleMarker
                          center={[selectedWorkLoc.lat, selectedWorkLoc.lng]}
                          pathOptions={{ color: "#7c3aed", fillColor: "#8b5cf6", fillOpacity: 0.9, weight: 2 }}
                          radius={14}
                        >
                          <Popup>
                            <div className="text-xs font-semibold">
                              {selectedWorkLoc.name}
                              <br />
                              <span className="font-normal text-muted-foreground">{selectedWorkLoc.address}</span>
                            </div>
                          </Popup>
                        </CircleMarker>
                      ) : null}

                      {closestResult ? (
                        <>
                          <CircleMarker
                            center={[closestResult.evaluado.lat, closestResult.evaluado.lng]}
                            pathOptions={{ color: "#0ea5e9", fillColor: "#38bdf8", fillOpacity: 0.9, weight: 2 }}
                            radius={10}
                          >
                            <Popup>
                              <div className="text-xs font-semibold">
                                {closestResult.evaluado.fullName}
                                <br />
                                <span className="font-normal">CP: {closestResult.evaluado.postalCode}</span>
                              </div>
                            </Popup>
                          </CircleMarker>
                          <CircleMarker
                            center={[closestResult.closest.lat, closestResult.closest.lng]}
                            pathOptions={{ color: "#16a34a", fillColor: "#4ade80", fillOpacity: 0.9, weight: 2 }}
                            radius={14}
                          >
                            <Popup>
                              <div className="text-xs font-semibold">
                                {closestResult.closest.name}
                                <br />
                                <span className="font-normal">{closestResult.closest.distanceKm} km</span>
                              </div>
                            </Popup>
                          </CircleMarker>
                          <Polyline
                            pathOptions={{ color: "#16a34a", opacity: 0.6, weight: 2, dashArray: "6 4" }}
                            positions={[
                              [closestResult.evaluado.lat, closestResult.evaluado.lng],
                              [closestResult.closest.lat, closestResult.closest.lng],
                            ]}
                          />
                        </>
                      ) : null}

                      {proximityResults.map((result, index) => (
                        <CircleMarker
                          key={result.evaluadoId}
                          center={[result.location.lat, result.location.lng]}
                          pathOptions={{
                            color: index < 3 ? "#0ea5e9" : "#64748b",
                            fillColor: index < 3 ? "#38bdf8" : "#94a3b8",
                            fillOpacity: 0.8,
                            weight: 1.5,
                          }}
                          radius={8}
                        >
                          <Popup>
                            <div className="space-y-0.5 text-xs">
                              <div className="font-semibold">{result.fullName}</div>
                              <div className="text-muted-foreground">{result.curpOrNin}</div>
                              <div>CP: {result.postalCode}</div>
                              <div className="font-medium">{result.distanceKm} km</div>
                              <div className="text-muted-foreground">Fuente: {result.source}</div>
                            </div>
                          </Popup>
                        </CircleMarker>
                      ))}

                      {selectedWorkLoc
                        ? proximityResults.slice(0, 5).map((result) => (
                            <Polyline
                              key={`line-${result.evaluadoId}`}
                              pathOptions={{ color: "#0ea5e9", opacity: 0.4, weight: 1.5, dashArray: "4 4" }}
                              positions={[
                                [selectedWorkLoc.lat, selectedWorkLoc.lng],
                                [result.location.lat, result.location.lng],
                              ]}
                            />
                          ))
                        : null}
                    </MapContainer>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-full bg-violet-500" /> Lugar de trabajo
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-full bg-sky-400" /> Top 3 más cercanos
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-3 w-3 rounded-full bg-slate-400" /> Otros
                    </span>
                    {closestResult ? (
                      <span className="flex items-center gap-1.5">
                        <span className="inline-block h-3 w-3 rounded-full bg-green-500" /> Colaborador/lugar encontrado
                      </span>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            </div>

            {proximityResults.length > 0 ? (
              <div className="mt-4 space-y-2">
                <div className="space-y-1">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      className="h-9 pl-9 pr-9 text-sm"
                      data-testid="input-ranking-search"
                      onChange={(event) => setRankingSearch(event.target.value)}
                      placeholder=""
                      value={rankingSearch}
                    />
                    {rankingSearch ? (
                      <button
                        aria-label="Limpiar búsqueda"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                        data-testid="button-clear-ranking-search"
                        onClick={() => setRankingSearch("")}
                        type="button"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                  <p className="pl-1 text-xs text-muted-foreground">
                    Filtra resultados del ranking en tiempo real.
                    {rankingSearch.trim() ? (
                      <span className="ml-2 font-medium text-primary">
                        {filteredRanking.length} de {proximityResults.length} resultado{filteredRanking.length !== 1 ? "s" : ""}
                      </span>
                    ) : null}
                  </p>
                </div>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold">Ranking completo</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-muted/30">
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">#</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Nombre</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">CURP</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">CP</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Dirección</th>
                            <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">Distancia</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Tiempos</th>
                            <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">Fuente</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRanking.length === 0 ? (
                            <tr>
                              <td className="px-4 py-12 text-center" colSpan={8}>
                                <p className="text-sm font-medium text-foreground">Sin resultados</p>
                                <p className="mt-1 text-xs text-muted-foreground">No se encontró ningún colaborador con ese nombre o CURP.</p>
                              </td>
                            </tr>
                          ) : (
                            filteredRanking.map((result, index) => (
                              <tr key={result.evaluadoId} className="border-b transition-colors hover:bg-muted/20 last:border-0" data-testid={`row-ranking-${result.evaluadoId}`}>
                                <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{index + 1}</td>
                                <td className="px-4 py-2.5 font-medium">{result.fullName}</td>
                                <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{result.curpOrNin}</td>
                                <td className="px-4 py-2.5 font-mono text-xs">{result.postalCode}</td>
                                <td className="max-w-xs truncate px-4 py-2.5 text-xs text-muted-foreground">{result.addressFull || "—"}</td>
                                <td className="px-4 py-2.5 text-right font-mono text-xs">
                                  <Badge tone={index < 3 ? "brand" : "neutral"}>{result.distanceKm} km</Badge>
                                </td>
                                <td className="px-4 py-2.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-xs">🚗 {fmtMins(result.travelTimes.drivingMinutes)}</span>
                                    <span className="whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-xs">🚌 {fmtMins(result.travelTimes.transitMinutes)}</span>
                                    <span className="whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-xs">🚶 {fmtMins(result.travelTimes.walkingMinutes)}</span>
                                    <span className="whitespace-nowrap rounded bg-muted px-1.5 py-0.5 text-xs">🚴 {fmtMins(result.travelTimes.cyclingMinutes)}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-2.5">
                                  <Badge className="text-xs" tone="neutral">
                                    {result.source}
                                  </Badge>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </>
        )}
      </div>

      <AddWorkLocationModal
        onClose={() => setShowAddModal(false)}
        onCreated={(location) => {
          setWorkLocations((current) => [...current, location]);
          setSelectedWorkLocId(String(location.id));
          setShowAddModal(false);
        }}
        open={showAddModal}
      />
    </PageShell>
  );
}
