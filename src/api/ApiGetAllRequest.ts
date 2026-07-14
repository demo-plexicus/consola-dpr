import { GetAllRequest } from "@/interfaces/GetAllRequest.interface";
import { apiGetInforPerson } from './ApiGetInforPerson';
import axios from "axios";


export const getAllRequests = async ({limit, offset,size }: {limit: number; offset: number; size:React.Dispatch<React.SetStateAction<number>> }):Promise<GetAllRequest> => {

    const baseUrl="https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"
    const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
    const CopanyName=InfoCompany?.companies[0]?.legalName || "DPR";
    const companyObj=InfoCompany?.companies[0];

    // console.log({
    //     companyObj,
    //     CopanyName,
    //     limit,
    //     offset
    // });

    try{

        const response =await axios.post<GetAllRequest>(`${baseUrl}getAllRequest`,{
            company_name: CopanyName,
            company:companyObj,
            limit,
            offset
        },{
            headers: {
                'Content-Type': 'application/json'
            }

        })

        // console.log(response.data);
        return response.data as GetAllRequest;


    }catch (error) {
        console.error("Error fetching requests:", error);
        return {} as GetAllRequest;
    }

}