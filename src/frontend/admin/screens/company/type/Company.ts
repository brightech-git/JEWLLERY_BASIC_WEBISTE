// ─── Request ─────────────────────────────────────────────────────────────────

export interface CompanyRequest {
    companyId:      string;
    companyName:    string;
    costId:         string;
    email:          string;
    phone:          string;
    website:        string;
    whatsappNumber: string;
    facebookUrl:    string;
    instagramUrl:   string;
    youtubeUrl:     string;
    twitterXUrl:    string;
    androidAppLink: string;
    iosAppLink:     string;
    addressLine1:   string;
    addressLine2:   string;
    addressLine3:   string;
    addressLine4:   string;
    state:          string;
    pincode:        string;
    gstNumber:      string;
    panNumber:      string;
}

// ─── Response ─────────────────────────────────────────────────────────────────

export interface CompanyResponse extends CompanyRequest {
    id:               number;
    companyLogoPath:  string;
}

// ─── Logo upload ──────────────────────────────────────────────────────────────

export interface CompanyLogoRequest {
    id:   number;
    file: File;
}
