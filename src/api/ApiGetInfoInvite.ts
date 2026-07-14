import { OnboardingInvite } from "@/mock/console-data";
import axios from "axios";

export const getInfoInvite = async (token: string):Promise<OnboardingInvite> => {
    try{
        const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

        const response=await axios.get<OnboardingInvite>(`${baseUrl}onboarding/${token}`,{
            headers: {
                "Content-Type": "application/json",
            }
        })

        return response.data;


    }catch(error){
        throw error;
    }
}