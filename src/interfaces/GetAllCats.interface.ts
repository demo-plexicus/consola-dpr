export interface CatsRecord {
    code:    string;
    message: string;
    ide:     Dpr[];
    dpr:     Dpr[];
    erc:     Erc[];
}

export interface Dpr {
    id:      string;
    name:    string;
    enabled: boolean;
}

export interface Erc {
    id:      number | string;
    name:    string;
    enabled: boolean;
}
