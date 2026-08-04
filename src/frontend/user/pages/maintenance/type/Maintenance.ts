export interface MaintenanceHighlight {
    id: string;
    label: string;
}

export interface MaintenanceContent {
    title: string;
    tagline: string;
    message: string;
    contactEmail: string;
    contactPhone: string;
    highlights: MaintenanceHighlight[];
}

export interface MaintenanceCountdown {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isComplete: boolean;
}

export interface SoftControl {
    AUTOGENERATOR: string | null;
    COLID: number;
    COSTID: number | null;
    CTLID: string;
    CTLMODULE: string | null;
    CTLNAME: string;
    CTLTEXT: "Y" | "N" | string;
    CTLTYPE: string | null;
    CTLUPD: string | null;
    UPDATED: string | null;
    UPTIME: string | null;
    USERID: string | null;
}
