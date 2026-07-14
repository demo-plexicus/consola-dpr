import { Shield, Eye, EyeOff, Loader  } from "lucide-react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppState } from "@/app/app-state";
import { navigate } from "@/hooks/use-pathname";
import { LoginPerson } from "@/components/shared/types/LoginPerson.type";
import { HttpStatusCode } from "axios";

export function LoginPage() {
  
  const { signIn, CheckSession , session, signOut } = useAppState();
  const [curp, setCurp] = useState("");
  const [upin, setUpin] = useState("");
  const [showUpin, setShowUpin] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(false);


  useEffect(() => {
    const checkSessionToken = async () => {

      if (sessionStorage.getItem("token")) {
          setIsCheckingSession(true);
         const res= await CheckSession();

         if(res===HttpStatusCode.Ok){
            navigate(sessionStorage.getItem("lastPath")!);
            
         }if(res===HttpStatusCode.Unauthorized){
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("lastPath");
            navigate("/login");
         }

        

          setIsCheckingSession(false);
        
      }
    };

    checkSessionToken();
  }, [CheckSession]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (curp.trim().length !== 18) {
      setError("El CURP debe tener exactamente 18 caracteres.");
      return;
    }

    // if (upin.trim().length !== 6) {
    //   setError("El UPIN debe ser exactamente 14 dígitos alfanuméricos.");
    //   return;
    // }

    setIsSubmitting(true);

    try {

      const payload: LoginPerson = {
        curp: curp.trim().toUpperCase(),
        password: upin,
      };

      await signIn(payload);
      navigate("/");
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : "CURP o UPIN incorrecto");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
  
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      {isCheckingSession && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900">
          <Loader className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/20 shadow-lg">
            <Shield className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">DPR</h1>
          <p className="mt-1 text-sm text-slate-400">Plataforma de Verificación de Identidad</p>
        </div>

        <Card className="border-slate-700/50 bg-slate-800/60 shadow-2xl backdrop-blur">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-white">Iniciar sesión</CardTitle>
            <CardDescription className="text-slate-400">
              Ingresa tu CURP y UPIN para acceder.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300" htmlFor="curp">
                  CURP
                </Label>
                <Input
                  autoComplete="username"
                  className="border-slate-600 bg-slate-700/50 font-mono tracking-widest text-white placeholder:text-slate-500 focus-visible:ring-primary"
                  data-testid="input-curp"
                  id="curp"
                  maxLength={18}
                  onChange={(event) => setCurp(event.target.value.toUpperCase())}
                  placeholder="ej. VAXJ850312HDFRNN09"
                  type="text"
                  value={curp}
                />
                <p className="text-xs text-slate-500">{curp.length}/18 caracteres</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300" htmlFor="upin">
                  UPIN
                </Label>
                <div className="relative">
                  <Input
                    autoComplete="current-password"
                    className="border-slate-600 bg-slate-700/50 pr-12 font-mono tracking-widest text-white placeholder:text-slate-500 focus-visible:ring-primary"
                    id="upin"
                    maxLength={20}
                    onChange={(event) => setUpin(event.target.value)}
                    placeholder="Password"
                    type={showUpin ? "text" : "password"}
                    value={upin}
                  />
                  <button
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-200"
                    onClick={() => setShowUpin((current) => !current)}
                    tabIndex={-1}
                    type="button"
                  >
                    {showUpin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {/* <p className="text-xs text-slate-500">{upin.length}/6 dígitos</p> */}
              </div>

              {error ? (
                <div
                  className="rounded-lg border border-rose-800/40 bg-rose-950/40 px-3 py-2 text-sm text-rose-400"
                  data-testid="login-error"
                >
                  {error}
                </div>
              ) : null}

              <Button
                className="w-full bg-primary font-semibold text-white shadow-md hover:bg-primary/90"
                data-testid="button-login"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Verificando..." : "Iniciar Sesión"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-slate-600">
          DPR © {new Date().getFullYear()} - Acceso restringido
        </p>
      </div>
    </div>
    </>
  );
}
