export interface DataStats {
    id:             string;
    areas:          Area[];
    overview:       Overview;
    trend:          Trend[];
    classification: Classification[];
    reliability:    Reliability[];
}

export interface Area {
    name:     string;
    subareas: any[];
}

export interface Classification {
    label:     string;
    generated: number;
    completed: number;
}

export interface Overview {
    totalCpvGenerados:  number;
    totalColaboradores: number;
}

export interface Reliability {
    label:      string;
    count:      number;
    percentage: number;
    color:      string;
}

export interface Trend {
    label: string;
    count: number;
}
