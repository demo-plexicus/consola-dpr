import { InfoPerson } from "@/interfaces/InfoPerson.interface";
import axios from "axios";



export const apiGetInforPerson= async (token: string): Promise<InfoPerson | undefined> =>{
    const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

    try{

        const response=await axios.get<InfoPerson>(`${baseUrl}me`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
     //    console.log(response.data);
        return response.data;
    }catch(error){
        if(axios.isAxiosError(error)){
            console.error("Error fetching user info:", error);
            return error.response?.data;
        }

    }
}