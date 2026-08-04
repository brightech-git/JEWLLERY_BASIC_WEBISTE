import { FormField } from "@/frontend/admin/types/form/form";

export const CompanyFields: FormField[] = [
    {
        name: 'COMPANYID',
        label: 'Company ID',
        type: 'text',
        // disabled: true,
        // placeholder: 'Auto generated',
        colSpan: 2,
        maxLength :3,
        isCapitalized :true,
        maxWidth: '100px'
    },
    {
        name: 'COMPANYNAME',
        label: 'Company Name',
        type: 'capitalized',
        required: true,
        maxLength: 100,
        isCapitalized: true,
        placeholder: 'Enter company name',
        colSpan: 2,
     
    },
    {
        name: 'COSTID',
        label: 'Cost ID',
        type: 'text',
        placeholder: 'Enter cost ID',
        colSpan: 2,
        maxWidth :'100px'
    },

    // ─── Contact ─────────────────────────────────────────────────
    {
        name: 'EMAIL',
        label: 'Email',
        type: 'text',
        inputModeType: 'email',
        required: true,
        placeholder: 'Enter email address',
        colSpan: 2,
        // maxWidth: '200px'
    },
    {
        name: 'PHONE',
        label: 'Phone',
        type: 'number',
        required: true,
        placeholder: 'Enter phone number',
        colSpan: 2,
        // maxWidth :'150px',
        maxLength: 9999999999


    },
    {
        name: 'WEBSITE',
        label: 'Website',
        type: 'text',
        placeholder: 'Enter website URL',
        colSpan: 2,
        // maxWidth: '200px'
    },

    // ─── Address ─────────────────────────────────────────────────
    {
        name: 'ADDRESS1',
        label: 'Address Line 1',
        type: 'capitalized',
        required: true,
        isCapitalized: true,
        placeholder: 'Street address',
        colSpan: 2,
    },
    {
        name: 'ADDRESS2',
        label: 'Address Line 2',
        type: 'capitalized',
        isCapitalized: true,
        placeholder: 'Apartment, suite, unit…',
        colSpan: 2,
    },
    {
        name: 'ADDRESS3',
        label: 'Address Line 3',
        type: 'capitalized',
        isCapitalized: true,
        placeholder: 'Area / locality',
        colSpan: 2,
    },
    {
        name: 'ADDRESS4',
        label: 'Address Line 4',
        type: 'capitalized',
        isCapitalized: true,
        placeholder: 'Landmark',
        colSpan: 2,
    },
    {
        name: 'STATE',
        label: 'State',
        type: 'capitalized',
        required: true,
        isCapitalized: true,
        placeholder: 'Enter state',
        colSpan :2
    },
  
    {
        name: 'PINCODE',
        label: 'Pincode',
        type: 'number',
        inputModeType:'pincode',
        required: true,
        placeholder: 'Enter pincode',
        colSpan: 2,
        maxWidth: '150px'
    },

    // ─── Tax ─────────────────────────────────────────────────────
    {
        name: 'GSTNUMBER',
        label: 'GST Number',
        type: 'gst',
        placeholder: 'Enter GST number',
        colSpan: 2,
        inputModeType:"gst"
    },
    {
        name: 'PANNUMBER',
        label: 'PAN Number',
        type: 'text',
        placeholder: 'Enter PAN number',
        colSpan: 2,
        inputModeType:"pan"
    },

    // ─── Branding ────────────────────────────────────────────────
    {
        name: 'LOGO',
        label: 'Company Logo',
        type: 'image',
        maxSize: 2 * 1024 * 1024,
        placeholder: 'Upload company logo',
        colSpan: 2,
    },
];
