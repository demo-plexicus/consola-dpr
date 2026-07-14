import axios from 'axios';
import { apiGetInforPerson } from './ApiGetInforPerson';



export const getAreasByName = async (companyName: string) => {
    const baseUrl = "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

    const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");        
    const CopanyName=InfoCompany?.companies[0]?.legalName || "DPR";
    const companyObj=InfoCompany?.companies[0];

    try{
        const response = await axios.post(`${baseUrl}getTemplateAreaByCompany`, {
            company_name: CopanyName,
            company:companyObj
        },{
            headers: {
                'Content-Type': 'application/json'
            }
        });
        //console.log(response.data);
        return response.data;
    }catch (error) {
        console.error("Error fetching areas:", error);
        return [];
    }

}