import axios from "axios";
import { LoginPerson } from "../components/shared/types/LoginPerson.type";


export const  apiLoginPerson= async (loginPerson: LoginPerson) =>{


    const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

    try{
        const response=await axios.post(`${baseUrl}dpr/login`, loginPerson)

        if(response.data.token){
            sessionStorage.setItem("token", response.data.token);
        }
        if(response.data.consoleUserId){
            sessionStorage.setItem("consoleUserId", response.data.consoleUserId);
        }

        return response.data;

    }catch(error){
        if(axios.isAxiosError(error)){
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("consoleUserId");
            return error.response?.data;
        }
    }

    
}



