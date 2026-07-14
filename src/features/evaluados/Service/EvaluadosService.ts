import { getAreas } from "@/api/ApiGetAreas";
import { apiRequestEvaluatedPersons } from "@/api/ApiRequestEvaluatedPersons";
import { GetAllSize, PersonEvalueted } from "@/interfaces/RequestEvalueted.interface";
import { EvaluadoProfileRecord, EvaluadoRecord } from "@/mock/console-data";
import React, { useEffect } from "react";






export let evaluadoProfilesMock: EvaluadoProfileRecord[] = [];


export const getAreasFetch = async () => {
  try {
    const response = await getAreas();
    return response;
  } catch (error) {
    console.error("Error fetching areas:", error);
    return [];
  }
};
    
 

const getUserBy = async ({limit, offset, search, business}: {limit: number; offset: number; search?: string; business?: string}):Promise<GetAllSize> => {
  try {
    const responseUsers = await apiRequestEvaluatedPersons({limit, offset, search, business});
    if (responseUsers) {
        return responseUsers;
    }
    return { total: 0, listUserProfile: [] };
  } catch (error) {
    console.error("Error fetching user:", error);
    return { total: 0, listUserProfile: [] };
  }
};



export const evaluadosMock = async ({limit, offset,size,search,business}: {limit: number; offset: number; size:React.Dispatch<React.SetStateAction<number>>; search?: string; business?: string}): Promise<EvaluadoRecord[]> => {
  const data = await getUserBy({limit, offset, search, business});
  if (data) {
    size(data.total);
    return data.listUserProfile.map((item) => {
      const { cpvHistory, birthDate, nationality, address, emergencyContact, occupation, ...record } = item as unknown as EvaluadoProfileRecord;
      return record as EvaluadoRecord;
    });
  }
  return [];
};