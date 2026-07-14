import { navigate, usePathname } from "@/hooks/use-pathname";
import { Tabs } from "@/components/ui/tabs";

const analyticsItems = [
  { value: "/analytics/general", label: "Analítica General" },
  { value: "/analytics/dpr", label: "Analítica DPR" },
  { value: "/analytics/erc", label: "Analítica ERC" },
];

export function AnalyticsNav() {
  const pathname = usePathname();
  const active = analyticsItems.find((item) => pathname.startsWith(item.value))?.value ?? "/analytics/general";

  return <Tabs items={analyticsItems} value={active} onChange={navigate} />;
}
