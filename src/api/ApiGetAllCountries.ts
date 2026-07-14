import { AllCountries } from "@/interfaces/AllCountries.interface";
import axios from "axios";

export const apiGetAllCountries = async () => {
    const baseUrl = "https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/";
    try {
        const response = await axios.post<AllCountries>(`${baseUrl}getPaisByIso`, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching countries:", error);
        return { status: 0, message: null, listModelPais: [] };
    }
}