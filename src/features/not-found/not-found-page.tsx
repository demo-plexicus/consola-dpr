import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { navigate } from "@/hooks/use-pathname";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <Card className="max-w-lg">
        <CardHeader className="flex-col">
          <CardTitle>Página no encontrada</CardTitle>
          <CardDescription>La ruta solicitada no forma parte de la consola actual.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => navigate("/")}>Volver al dashboard</Button>
        </CardContent>
      </Card>
    </div>
  );
}
