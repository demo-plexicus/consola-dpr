import axios from 'axios';
import { apiGetInforPerson } from './ApiGetInforPerson';



type BillingPeriodLocal = {
  id: number;
  periodLabel: string;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  status: "PAGADO" | "PENDIENTE" | "VENCIDO";
  lines: BillingLine[];
  totalAmount: number;
  completedCount: number;
  emittedCount: number;
};
type BillingLine = {
  key: string;
  label: string;
  category: string;
  emitted: number;
  completed: number;
  unitPrice: number;
  total: number;
};

export const  BuildHistoryItem  = async ({companyName}: {companyName: string}): Promise<BillingPeriodLocal[]> => {

    const baseUrl = 'https://w86gjslmc8.execute-api.us-east-1.amazonaws.com/onboarding/';
    const InfoCompany=await apiGetInforPerson(sessionStorage.getItem("token") || "");
    // const CopanyName=InfoCompany?.companies[0]?.legalName || "DPR";
    const companyObj=InfoCompany?.companies[0];
    // console.log({
    //     companyName,
    //     companyObj
    // });
    try{
        const response = await axios.post<BillingPeriodLocal[]>(`${baseUrl}getBuildMockHistory`,{
            company_name: companyName,
            company:companyObj
        }, {
            headers: {
                "Content-Type": "application/json",
            }
        });
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching build history:", error);
        throw error;
    }

}