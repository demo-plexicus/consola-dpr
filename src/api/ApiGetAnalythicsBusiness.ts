import axios from "axios";
import { apiGetInforPerson } from "./ApiGetInforPerson";
import { GeneralAnalytics } from "@/interfaces/GeneralAnalytics.interface";

export const apiGetAnalythicsBusiness = async (
  companyName: string,
  startDate: string | null,
  endDate: string | null,
): Promise<GeneralAnalytics> => {
  const InfoCompany = await apiGetInforPerson(
    sessionStorage.getItem("token") || "",
  );
  const companyObj = InfoCompany?.companies[0];

  const baseUrl =
    "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/";

  const payload = {
    company_name: companyName,
    company: companyObj,
    fechaInicio: startDate,
    fechaFin: endDate,
  };

  try {
    const response = await axios.post<GeneralAnalytics>(
      `${baseUrl}getAnalyticsResponse`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );


    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("[apiGetAnalythicsBusiness] error de axios:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      return error.response?.data;
    }
    return [] as unknown as GeneralAnalytics;
  }
};