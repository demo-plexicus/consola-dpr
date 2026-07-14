export type DashboardStats = {
  totalEvaluados: number;
  openProcesses: number;
  completedProcesses: number;
  flaggedEvaluados: number;
};

export type DashboardActivityEvent = {
  id: string;
  timestamp: string;
  type: "enrollment" | "evaluation" | "alert" | "credential" | "admin";
  title: string;
  subtitle: string;
  severity: "info" | "success" | "warning" | "error";
  collaboratorName: string;
  area?: string;
  subarea?: string;
  cpv?: string;
};

export type DashboardRecentActivity = {
  events: DashboardActivityEvent[];
  dailySummary: {
    evaluationsToday: number;
    alertsToday: number;
    enrollmentsToday: number;
    credentialsToday: number;
  };
  trend: Array<{
    date: string;
    evaluationsCompleted: number;
    enrollmentsCreated: number;
  }>;
  alertSummary: Array<{
    key: string;
    label: string;
    count: number;
  }>;
};

export type DashboardData = {
  stats: DashboardStats;
  recentActivity: DashboardRecentActivity;
};
