import axios from "axios";
import { apiGetInforPerson } from "./ApiGetInforPerson";

export const apiInsertEnroll = async (data: any) => {
  const InfoCompany = await apiGetInforPerson(
    sessionStorage.getItem("token") || "",
  );
  const baseUrl =
    "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/";
  const CopanyName = InfoCompany?.companies[0]?.legalName || "DPR";
  const companyObj = InfoCompany?.companies[0];

  const { file, ...dataWithoutFile } = data;

  const body = {
          data: dataWithoutFile,
          company_name: CopanyName,
          company: companyObj,
          file: file,
      };

      // console.log("=== Payload a enviar a insertNewProcessForm ===");
      // console.log("body completo:", body);
      // console.log("typeof body.file:", typeof body.file);
      // console.log("body.file (primeros 100 chars):", body.file ? String(body.file).slice(0, 100) : body.file);
      // console.log("body.file length:", body.file ? String(body.file).length : 0);

      // debugger;

  try {
    const response = await axios.post(`${baseUrl}insertNewProcessForm`, body, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    //console.log(response.data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Respuesta del backend:", error.response?.data);
      console.error("Status:", error.response?.status);
    }
    console.error("Error fetching areas:", error);
    return [];
  }
};
