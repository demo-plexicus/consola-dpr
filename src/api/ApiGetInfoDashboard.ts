import { DashboardData } from "@/features/dashboard/types";
import axios from "axios";
import { apiGetInforPerson } from "./ApiGetInforPerson";


export const apiGetInfoDashboard= async (): Promise<DashboardData> =>{

    const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
    
    const CopanyName=InfoCompany?.companies[0]?.legalName || "BUSINESS PREY S.A. DE C.V.";
    const companyObj=InfoCompany?.companies[0];

    const baseUrl="https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

    try{

        const response=await axios.post<DashboardData>(`${baseUrl}getDashboardMock`,{
            company_name: CopanyName,
            company:companyObj
        }, {
        
            headers: {
                    "Content-Type": "application/json",
            }

        });
        return response.data;
    }catch(error){
        if(axios.isAxiosError(error)){
            console.error("Error fetching dashboard info:", error);
            return error.response?.data;
        }
        return {} as DashboardData;
    } 
}