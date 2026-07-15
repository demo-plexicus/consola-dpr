
import axios from "axios";


export type ActivateAccountPayload = {
    curp: string;
    phone: string;
    password: string;
    confirmPassword: string;

}

export const activateAccount = async (token: string,payload: ActivateAccountPayload) => {
    try{
        if (!/^[a-zA-Z0-9_-]+$/.test(token)) {
            throw new Error("Invalid token format");
        }

        const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

        const response=await axios.post(`${baseUrl}onboarding/${token}/activate`,payload,{

                "Content-Type": "application/json",
            }
        })

        return response.data;


    }catch(error){
        throw error;
    }
}