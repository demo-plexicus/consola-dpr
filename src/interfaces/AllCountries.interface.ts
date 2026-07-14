export interface AllCountries {
    status:        number;
    message:       null;
    listModelPais: ListModelPai[];
}

export interface ListModelPai {
    id:                null;
    nombre:            string;
    claveIso2:         string;
    claveIso3:         string;
    ruta:              string;
    numeroNacionalTxt: NumeroNacionalTxt;
    caracteres:        number;
}

export enum NumeroNacionalTxt {
    Curp = "CURP",
    Cédula = "CÉDULA",
    Dni = "DNI",
    Nuip = "NUIP",
}
