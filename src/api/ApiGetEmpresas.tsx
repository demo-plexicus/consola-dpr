import axios from 'axios';
import { apiGetInforPerson } from './ApiGetInforPerson';



export const getEmpresas = async () => {
    const baseUrl = "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

     const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
     const companyObj=InfoCompany?.companies[0];

    try{
        const response = await axios.post(`${baseUrl}getTemplateEmpresaByCompany`, {
            company_name: InfoCompany?.companies[0]?.legalName || "DPR",
            company:companyObj
        },{
            headers: {
                'Content-Type': 'application/json'
            }
        });
        //console.log(response.data);
        return response.data;
    }catch (error) {
        console.error("Error fetching empresas:", error);
        return [];
    }

}