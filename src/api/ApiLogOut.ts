import axios from "axios";

export const logOut = async () => {

    const baseUrl='https://l7nmj58il3.execute-api.us-east-1.amazonaws.com/console-service/consola/'


    try{
        await axios.post(`${baseUrl}logout`,
        {},
        {
            headers: {
                Authorization: `Bearer ${sessionStorage.getItem("token")}`,
                "Content-Type": "application/json"
            }
        });

        return

    }catch(error){

        if (axios.isAxiosError(error)) {
            console.error("Error de Axios:", error.response?.data || error.message);
        }
    }


}