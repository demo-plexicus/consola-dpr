import { AlertCircle, Clock, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { navigate } from "@/hooks/use-pathname";
import { findOnboardingInviteByToken, OnboardingInvite, verifyOnboardingIdentity } from "@/mock/console-data";
import { getInfoInvite } from "@/api/ApiGetInfoInvite";

export function OnboardingVerifyPage({ params }: { params: Record<string, string> }) {
  const [invite, setInvite] = useState<OnboardingInvite | null>(null);
  const [curp, setCurp] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    //console.log(params.token)

    const fetchData =async () => {
      const data = await getInfoInvite(params.token);
      setInvite(data);
    }
    fetchData()
  }, [params.token]);




  if (invite === null) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <Card className="max-w-md">
          <CardHeader className="flex-col">
            <CardTitle className="flex items-center gap-2"><AlertCircle className="h-5 w-5 text-rose-600" /> Enlace inválido</CardTitle>
            <CardDescription>El token de onboarding no existe o ya no está disponible.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    // if (!verifyOnboardingIdentity(invite.token, curp.trim().toUpperCase(), phone.trim())) {
    //   setError("Los datos no coinciden con la invitación registrada.");
    //   return;
    // }

    if(invite.curp !== curp.trim().toUpperCase() || invite.phone !== phone.trim()){
      setError("Los datos no coinciden con la invitación registrada.");
      return;
    }

    if (invite) {
      navigate(`/onboarding/${invite.token}/password`);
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
            <CardTitle>Bienvenido a DPR</CardTitle>
            <CardDescription>
              Hola, {invite.firstName} {invite.lastName}. Verifica tu identidad para activar tu cuenta.
            </CardDescription>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            Expira el {new Date(invite.expiresAt).toLocaleDateString("es-MX")}
          </div>
        </CardHeader>
        <CardContent>
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">CURP</label>
              <Input maxLength={18} onChange={(event) => setCurp(event.target.value.toUpperCase())} placeholder="TUSO940918MDFLRF03" value={curp} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Teléfono</label>
              <Input onChange={(event) => setPhone(event.target.value)} placeholder="5551022003" value={phone} />
            </div>
            {error ? <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
            <Button type="submit">Verificar identidad</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
