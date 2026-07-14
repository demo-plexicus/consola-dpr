import axios from "axios";
import { rolePresets, type ModulePermissions } from "@/mock/console-data";
import { SendInvite } from "@/interfaces/SendInvite.interface";

type InviteFormState = {
  email: string;
  firstName: string;
  lastName: string;
  maternalLastName: string;
  curp: string;
  phone: string;
  role: keyof typeof rolePresets;
  permissions: ModulePermissions;
};

export const sendInvite = async (inviteForm: InviteFormState):Promise<SendInvite | void> => {
    try{
        const baseUrl="https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/"

        const response =await axios.post<SendInvite>(`${baseUrl}users/invitations`, inviteForm,{
            headers: {
                "Content-Type": "application/json",
                authorization: `Bearer ${sessionStorage.getItem("token")}`,
            },
        });
        //console.log(response.data);
        return response.data;

    }catch(error){
        if(axios.isAxiosError(error)){
            //console.error("Error sending invite:", error.response?.data || error.message);
            return error.response?.data || error.message;
        }

    }
}