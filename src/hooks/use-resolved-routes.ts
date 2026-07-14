
import { useEffect, useMemo, useState } from "react";
import { appRoutes } from "@/routes/route-config";
import { apiGetInforPerson } from "@/api/ApiGetInforPerson";

export function useResolvedRoutes() {
  const [roleInHierarchy, setRoleInHierarchy] = useState("");
  const [isLoadingRole, setIsLoadingRole] = useState(true);

  useEffect(() => {
    apiGetInforPerson(sessionStorage.getItem("token") || "").then((infoPerson) => {
      if (infoPerson) {
        //console.log(infoPerson);
        setRoleInHierarchy(infoPerson?.companies[0]?.roleInHierarchy || "");
      }
      setIsLoadingRole(false);
    });
  }, []);

  const isMaster = roleInHierarchy === "MASTER";
  const isArea = roleInHierarchy === "AREAS";
  const isSenior = roleInHierarchy === "SENIOR";

  const routes = useMemo(() =>
    appRoutes.map(route => ({
      ...route,
      navigationLabel:
        isMaster && route.masterNavigationLabel
          ? route.masterNavigationLabel
          : isArea && route.areaNavigationLabel
          ? route.areaNavigationLabel
          : isSenior && route.seniorNavigationLabel
          ? route.seniorNavigationLabel
          : route.navigationLabel,
      icon:
        isMaster && route.IconMaster ? route.IconMaster : isSenior && route.IconMaster ? route.IconMaster : route.icon,
      element:
        isMaster && route.elementMasterArea ? route.elementMasterArea : route.element,
    })),
    [isMaster,isArea,isSenior]
  );

  return { routes, isLoadingRole };
}