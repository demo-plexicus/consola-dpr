import { CatsRecord } from "@/interfaces/GetAllCats.interface";
import axios from "axios";


export const GetAllCats = async ():Promise<CatsRecord> => {

    const baseUrl="https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/"

    const payload=
            {

        }

    try{
        const response=await axios.post<CatsRecord>(`${baseUrl}getcats`, payload,{
            headers: {
                "Content-Type": "application/json"
            }
        })

        return response.data;

    }catch(error){
        if(axios.isAxiosError(error)){
            return error.response?.data;
        }

        return {
            code: "999",
            message: "Error desconocido",
            ide: [],
            dpr: [],
            erc: []
        };
    }

}