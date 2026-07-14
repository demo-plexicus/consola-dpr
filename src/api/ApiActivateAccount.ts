
import axios from "axios";


export type ActivateAccountPayload = {
    curp: string;
    phone: string;
    password: string;
    confirmPassword: string;

}

export const activateAccount = async (token: string,payload: ActivateAccountPayload) => {
    try{
        const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

        const response=await axios.post(`${baseUrl}onboarding/${token}/activate`,payload,{
            headers: {
                "Content-Type": "application/json",
            }
        })

        return response.data;


    }catch(error){
        throw error;
    }
}