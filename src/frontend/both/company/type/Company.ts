export interface CompanyRequest {
    id?:             number;
    companyId:       string;
    companyName:     string;
    costId:          string;
    email:           string;
    phone:           string;
    website:         string;
    whatsappNumber:  string;
    facebookUrl:     string;
    instagramUrl:    string;
    youtubeUrl:      string;
    twitterXUrl:     string;
    androidAppLink:  string;
    iosAppLink:      string;
    addressLine1:    string;
    addressLine2:    string;
    addressLine3:    string;
    addressLine4:    string;
    state:           string;
    pincode:         string;
    companyLogoPath: string | null;
    gstNumber:       string;
    panNumber:       string;
}
