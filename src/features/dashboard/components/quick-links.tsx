import { ChevronRight, ClipboardList, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { navigate } from "@/hooks/use-pathname";

const shortcuts = [
  {
    title: "Nuevo proceso",
    detail: "Iniciar verificación",
    path: "/enrollments/new",
    icon: Users,
    testId: "link-new-enrollment",
  },
  {
    title: "Ver Evaluados",
    detail: "Directorio de colaboradores",
    path: "/evaluados",
    icon: ClipboardList,
    testId: "link-view-evaluados",
  },
];

export function QuickLinks() {
  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader>
        <CardTitle className="font-display">Acciones Rápidas</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              className="group flex items-center gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary/30 hover:bg-primary/5"
              data-testid={item.testId}
              onClick={() => navigate(item.path)}
              type="button"
            >
              <div className="rounded-lg bg-primary/10 p-2 transition-colors group-hover:bg-primary">
                <Icon className="h-4 w-4 text-primary group-hover:text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium">{item.title}</div>
                <div className="text-xs text-muted-foreground">{item.detail}</div>
              </div>
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />
            </button>
          );
        })}
      </CardContent>
    </Card>
  );
}
