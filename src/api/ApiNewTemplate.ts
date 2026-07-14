import axios from "axios";
import { AllTemplates } from "../interfaces/AllTemplates.interface";
import { apiGetInforPerson } from "./ApiGetInforPerson";

export const NewTemplate = async (editingTemplate:AllTemplates):Promise<any> => {

    const baseUrl="https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

     const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
        
      const CopanyName=InfoCompany?.companies[0]?.legalName || "BUSINESS PREY S.A. DE C.V.";
      const companyObj=InfoCompany?.companies[0];

    try {
        const response=await axios.post<any>(`${baseUrl}addTemplateByCompany`,{
            company_name: CopanyName,
            company:companyObj,
            template: editingTemplate
        },{
            headers: {
                'Content-Type': 'application/json'
            }
        })

        //  console.log("informartion", {
        //     company_name: CopanyName,
        //     template: editingTemplate,
        //     company:companyObj
        //  }
        //  );

        return response.data;
       
    }catch (error) {
        console.error("Error fetching templates:", error);
        return [];
    }
}