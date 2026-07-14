import axios from "axios";
import { apiGetInforPerson } from "./ApiGetInforPerson";
import { AllTemplates } from "@/interfaces/AllTemplates.interface";


export const editTemplate = async (editingTemplate:AllTemplates) => {

    const baseUrl = "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

         const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
                
         const CopanyName=InfoCompany?.companies[0]?.legalName || "BUSINESS PREY S.A. DE C.V.";
         const companyObj=InfoCompany?.companies[0];

         const templateToEdit={
            ...editingTemplate,
            price: {}
         }

        //  console.log("informartion", {
        //     company_name: CopanyName,
        //     template: templateToEdit
        //  });

    try{
        const response =await axios.post(`${baseUrl}editTemplateByCompany`, { 
            company_name: CopanyName,
            company:companyObj,
            template: editingTemplate
          },{
            headers: {
                "Content-Type": "application/json"
            }
        });
     //   console.log("respuesta", response);
        return response.data;

    }
    catch(error){
        console.error("Error editing template:", error);
        throw error;
    }
}