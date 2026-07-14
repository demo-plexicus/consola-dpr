import { UserInvites } from "@/interfaces/GetAllUserInvites.interface";
import axios from "axios";

export const getAllUsersInvite = async (userId:string):Promise<UserInvites[]> => {

    const baseUrl='https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/';

    try {
        const response =await axios.get(`${baseUrl}users/created-by/${userId}`,
            {
                headers: {
                    Authorization: `Bearer ${sessionStorage.getItem("token")}`,
                },
                
            }
        );

        if(response.data?.items){
            return response.data.items as UserInvites[];
        }

        return [];
    }catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Error fetching users invite:", error.response?.data || error.message);
        }
        return [];
    }
}