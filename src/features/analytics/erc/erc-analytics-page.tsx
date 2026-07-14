import { useState } from "react";
import type { ErcTabKey } from "@/features/analytics/types";
import { PageShell } from "@/components/layout/page-shell";
import { AnalyticsGlobalFilters, AnalyticsHeader } from "@/features/analytics/shared/analytics-controls";
import { AnalyticsNav } from "@/features/analytics/shared/analytics-nav";
import { Tabs } from "@/components/ui/tabs";
import { ercAnalyticsMock } from "@/features/analytics/erc/mock/erc.mock";
import { SocioeconomicoTab } from "@/features/analytics/erc/components/socioeconomico-tab";
import { PsicometricoTab } from "@/features/analytics/erc/components/psicometrico-tab";
import { SolvenciaTab } from "@/features/analytics/erc/components/solvencia-tab";
import { RiesgoTab } from "@/features/analytics/erc/components/riesgo-tab";
import { AutotransporteTab } from "@/features/analytics/erc/components/autotransporte-tab";

const tabItems: Array<{ value: ErcTabKey; label: string }> = [
  { value: "socioeconomico", label: "ERC - Socioeconómico" },
  { value: "psicometrico", label: "ERC - Psicométrico" },
  { value: "solvencia", label: "ERC - Solvencia" },
  { value: "riesgo", label: "ERC - Riesgo" },
  { value: "autotransporte", label: "ERC - Autotransporte" },
];

export function ErcAnalyticsPage() {
  const [area, setArea] = useState("Todas");
  const [subarea, setSubarea] = useState("Todas");
  const [activeTab, setActiveTab] = useState<ErcTabKey>("socioeconomico");

  return (
    <PageShell>
      <AnalyticsHeader
        title="Analítica"
        description="Panel de indicadores de verificacion y cumplimiento de procesos"
      />
      <AnalyticsNav />
      <AnalyticsGlobalFilters
        showDateRange={false}
        preset="30 días"
        onChangePreset={() => undefined}
        startDate=""
        onChangeStartDate={() => undefined}
        endDate=""
        onChangeEndDate={() => undefined}
        area={area}
        onChangeArea={(value) => {
          setArea(value);
          setSubarea("Todas");
        }}
        subarea={subarea}
        onChangeSubarea={setSubarea}
        areas={ercAnalyticsMock.areas}
      />

      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <Tabs items={tabItems} value={activeTab} onChange={(value) => setActiveTab(value as ErcTabKey)} />
      </div>

      {activeTab === "socioeconomico" ? <SocioeconomicoTab area={area} subarea={subarea} /> : null}
      {activeTab === "psicometrico" ? <PsicometricoTab area={area} subarea={subarea} /> : null}
      {activeTab === "solvencia" ? <SolvenciaTab area={area} subarea={subarea} /> : null}
      {activeTab === "riesgo" ? <RiesgoTab area={area} subarea={subarea} /> : null}
      {activeTab === "autotransporte" ? <AutotransporteTab area={area} subarea={subarea} /> : null}
    </PageShell>
  );
}
