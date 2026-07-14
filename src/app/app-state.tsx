import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { findUserByCredentials, getUserById, usersMock, type ModulePermissions } from "@/mock/console-data";
import { LoginPerson } from "@/components/shared/types/LoginPerson.type";
import { apiGetInforPerson } from "@/api/ApiGetInforPerson";
import { navigate } from "@/hooks/use-pathname";
import { HttpStatusCode } from "axios";
import { usePathname } from "@/hooks/use-pathname";
import { logOut } from "@/api/ApiLogOut";

type Session = {
  isAuthenticated: boolean;
  userId: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  area?: string;
  permissions: ModulePermissions;
};

type AppStateContextValue = {
  session: Session;
  signOut: () => void;
  signIn: (loginPerson: LoginPerson) => Promise<void>;
  CheckSession: () => Promise<HttpStatusCode>;
};

const defaultUser = usersMock[0];

const defaultSession: Session = {
  isAuthenticated: false,
  userId: `${+defaultUser.id}`,
  name: defaultUser.fullName,
  email: defaultUser.email,
  role: defaultUser.role,
  organization: defaultUser.organization,
  permissions: defaultUser.permissions,
};

const AppStateContext = createContext<AppStateContextValue | null>(null);



export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(defaultSession);
  const pathname = usePathname();


useEffect(() => {
  
  const ignoredPaths = ["/login", "/", "/logout"];

    if (session.isAuthenticated && !ignoredPaths.includes(pathname)) {
      sessionStorage.setItem("lastPath", pathname);
    }
}, [pathname,session.isAuthenticated]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      session,
      signOut:async () => {
        await logOut();
        const fallbackUser = getUserById(Number(session.userId)) ?? defaultUser;
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("lastPath");
        setSession({
          isAuthenticated: false,
          userId: `${+fallbackUser.id}`,
          name: fallbackUser.fullName,
          email: fallbackUser.email,
          role: fallbackUser.role,
          organization: fallbackUser.organization,
          permissions: fallbackUser.permissions,
        });
      },
      signIn: async (loginPerson: LoginPerson) => {
        const user = await findUserByCredentials(loginPerson);
        if (user.status===401) {
          throw new Error("CURP o UPIN inválidos.");
        }

        let legalName="DPR";

        const authUserInfo=await apiGetInforPerson(user.token);

        if(!authUserInfo || authUserInfo.status===401){
          throw new Error("No se pudo obtener la información del usuario autenticado.");
        }

        if(authUserInfo.companies?.length!==0){
          legalName= authUserInfo.companies?.[0].legalName || "DPR";
        }

        setSession({
          isAuthenticated: true,
          userId: authUserInfo.personId,
          name: `${authUserInfo.firstName} ${authUserInfo.lastName1}`,
          email: authUserInfo.email,
          role: authUserInfo.roleName,
          organization: legalName,
          permissions: authUserInfo.permissions,
        });
      },
      CheckSession: async () => {
        const token=sessionStorage.getItem("token");

        if(!token){
          throw new Error("No se encontró un token de sesión válido.");
        }

        const checkSessionResponse=await apiGetInforPerson(token);

        // console.log("checkSessionResponse", checkSessionResponse);

        if(!checkSessionResponse || checkSessionResponse.status===401){
          return HttpStatusCode.Unauthorized;
        }
        
        let legalName="DPR";

          if(checkSessionResponse.companies?.length!==0){
          legalName= checkSessionResponse.companies?.[0].legalName || "DPR";
        }

        setSession({
          isAuthenticated: true,
          userId: checkSessionResponse.personId,
          name: `${checkSessionResponse.firstName} ${checkSessionResponse.lastName1}`,
          email: checkSessionResponse.email,
          role: checkSessionResponse.roleName,
          organization: legalName,
          area: checkSessionResponse.companies?.[0]?.assignment?.areaName || "",
          permissions: checkSessionResponse.permissions,
        })

        return HttpStatusCode.Ok;
      },
    }),
    [session, setSession],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error("useAppState must be used inside AppProvider");
  }

  return context;
}
