import { apiGetInforPerson } from "@/api/ApiGetInforPerson";
import { useEffect, useState } from "react";

export function useIsMaster() {
  const [isMaster, setIsMaster] = useState<string>("");

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const token = sessionStorage.getItem("token") || "";

        const infoPerson = await apiGetInforPerson(token);
       // console.log(infoPerson);
        setIsMaster(
          infoPerson?.companies?.[0]?.roleInHierarchy || "STANDALONE"

        );
      } catch (error) {
        console.error(error);
       setIsMaster("NOT_MASTER");
      }
    };

    loadUserInfo();
  }, []);

  return {
    isMaster,
    isMasterLoading: isMaster === "",
  };
}