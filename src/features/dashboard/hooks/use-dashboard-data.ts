import { useMemo } from "react";
import { dashboardMock } from "@/features/dashboard/mock/dashboard.mock";

export function useDashboardData() {
  return useMemo(() => dashboardMock, []);
}
