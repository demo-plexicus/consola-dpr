import { GetAllSize, PersonEvalueted } from "@/interfaces/RequestEvalueted.interface";
import axios from "axios";
import { apiGetInforPerson } from "./ApiGetInforPerson";

export const apiRequestEvaluatedPersons= async ({limit, offset, search,business}: {limit: number, offset: number, search?: string, business?: string}):Promise<GetAllSize | undefined> =>{



    const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");

    
    let CopanyName="";

    if(business){
      CopanyName=business;
    }else{
       CopanyName=InfoCompany?.companies[0]?.legalName || "BUSINESS PREY S.A. DE C.V.";
    }
   
    const companyObj=InfoCompany?.companies[0];


   // console.log("aqui",CopanyName);

    const baseUrl="https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"
    try{
       const payload={
        page: offset,
        size: limit,
        company_name: CopanyName,
        company:companyObj,
        search: search || ""
        }

       // console.log(payload);

        const response=await axios.post<GetAllSize>(`${baseUrl}getAllUsersProfileSize`, payload, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    }catch(error){
  
        if(axios.isAxiosError(error)){
            
            return error.response?.data;
        }
    }

}