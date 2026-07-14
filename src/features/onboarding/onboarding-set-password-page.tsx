import { CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { navigate } from "@/hooks/use-pathname";
import { findOnboardingInviteByToken } from "@/mock/console-data";
import { getInfoInvite } from "@/api/ApiGetInfoInvite";
import { activateAccount } from "@/api/ApiActivateAccount";

export function OnboardingSetPasswordPage({ params }: { params: Record<string, string> }) {
  const [invite, setInvite] = useState<any>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  
  useEffect(() => {
    //console.log(params.token)

    const fetchData =async () => {
      const data = await getInfoInvite(params.token);
      setInvite(data);
    }
    fetchData()
  }, [params.token]);
  


  if (!invite) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <Card className="max-w-md">
          <CardHeader className="flex-col">
            <CardTitle>Enlace inválido</CardTitle>
            <CardDescription>La invitación ya no está disponible.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
        <Card className="w-full max-w-lg">
          <CardHeader className="flex-col gap-4">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <CardTitle>Cuenta activada</CardTitle>
              <CardDescription>La cuenta de {invite.email} quedó lista para iniciar sesión.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate("/login")}>Ir al login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }


    const dataFetch = async () => {
      try {
        const response=await activateAccount(params.token,{
          curp: invite.curp,
          phone: invite.phone,
          password: password,
          confirmPassword: confirm
        });
        if(response){
          return true;
        }
      } catch (error) {
        setError("Error al activar la cuenta.");
        return false;
      }
    }

    const success = await dataFetch();

    if (success) {
      setDone(true);
    } else {
      setError("Error al activar la cuenta.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader className="flex-col gap-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <CardTitle>Crear contraseña</CardTitle>
            <CardDescription>Identidad verificada. Define una contraseña inicial para {invite.firstName}.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Nueva contraseña</label>
              <div className="relative">
                <Input className="pr-12" onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} value={password} />
                <button className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPassword((current) => !current)} type="button">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Confirmar contraseña</label>
              <div className="relative">
                <Input className="pr-12" onChange={(event) => setConfirm(event.target.value)} type={showConfirm ? "text" : "password"} value={confirm} />
                <button className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowConfirm((current) => !current)} type="button">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
            <Button type="submit">Activar cuenta</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
