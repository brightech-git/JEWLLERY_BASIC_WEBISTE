"use client";
import { useState } from "react";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import { Building2, Mail, MapPin, FileText, Image, Pencil, Trash2, Plus, RotateCcw, Share2 } from "lucide-react";

import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { FileUploader } from "@/frontend/admin/components/ui/FileUploadInput";
import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useEnterNavigation } from "@/frontend/admin/components/form/useEnterNavigation";
import {
    useGetAllCompanies,
    useCreateCompany,
    useUpdateCompany,
    useDeleteCompany,
    useUploadCompanyLogo,
} from "../hook/";
import { CompanyResponse } from "../type/Company";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CompanyForm {
    COMPANYID:   string;
    COMPANYNAME: string;
    COSTID:      string;
    EMAIL:       string;
    PHONE:       string;
    WEBSITE:     string;
    ADDRESS1:    string;
    ADDRESS2:    string;
    ADDRESS3:    string;
    ADDRESS4:    string;
    STATE:       string;
    PINCODE:     string;
    GSTNUMBER:   string;
    PANNUMBER:   string;
    LOGO:        string;
    WHATSAPP:    string;
    FACEBOOK:    string;
    INSTAGRAM:   string;
    YOUTUBE:     string;
    TWITTER:     string;
    ANDROID_APP: string;
    IOS_APP:     string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EMPTY: CompanyForm = {
    COMPANYID: "", COMPANYNAME: "", COSTID: "",
    EMAIL: "", PHONE: "", WEBSITE: "",
    ADDRESS1: "", ADDRESS2: "", ADDRESS3: "", ADDRESS4: "",
    STATE: "", PINCODE: "",
    GSTNUMBER: "", PANNUMBER: "",
    LOGO: "",
    WHATSAPP: "", FACEBOOK: "", INSTAGRAM: "", YOUTUBE: "", TWITTER: "",
    ANDROID_APP: "", IOS_APP: "",
};

const FIELD_ORDER = [
    "COMPANYID", "COMPANYNAME", "COSTID",
    "EMAIL", "PHONE", "WEBSITE",
    "ADDRESS1", "ADDRESS2", "ADDRESS3", "ADDRESS4",
    "STATE", "PINCODE",
    "WHATSAPP", "FACEBOOK", "INSTAGRAM", "YOUTUBE", "TWITTER",
    "ANDROID_APP", "IOS_APP",
    "GSTNUMBER", "PANNUMBER",
    "LOGO",
] as const;

// ─── Mappers ──────────────────────────────────────────────────────────────────

const toForm = (r: CompanyResponse): CompanyForm => ({
    COMPANYID:   r.companyId,
    COMPANYNAME: r.companyName,
    COSTID:      r.costId,
    EMAIL:       r.email,
    PHONE:       r.phone,
    WEBSITE:     r.website,
    ADDRESS1:    r.addressLine1,
    ADDRESS2:    r.addressLine2,
    ADDRESS3:    r.addressLine3,
    ADDRESS4:    r.addressLine4,
    STATE:       r.state,
    PINCODE:     r.pincode,
    GSTNUMBER:   r.gstNumber,
    PANNUMBER:   r.panNumber,
    LOGO:        r.companyLogoPath ?? "",
    WHATSAPP:    r.whatsappNumber,
    FACEBOOK:    r.facebookUrl,
    INSTAGRAM:   r.instagramUrl,
    YOUTUBE:     r.youtubeUrl,
    TWITTER:     r.twitterXUrl,
    ANDROID_APP: r.androidAppLink,
    IOS_APP:     r.iosAppLink,
});

// ─── Section card wrapper ─────────────────────────────────────────────────────

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
    return (
        <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg" overflow="hidden" boxShadow="sm">
            <Flex align="center" gap={2} px={4} py="10px" bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                <Box color="text.brand" display="flex" alignItems="center">{icon}</Box>
                <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                    {title}
                </Text>
            </Flex>
            <Box p={4}>{children}</Box>
        </Box>
    );
}

// ─── Field label ──────────────────────────────────────────────────────────────

function FL({ children, required }: { children: string; required?: boolean }) {
    return (
        <Text fontSize="2xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider" mb={1}>
            {children}
            {required && <Text as="span" color="red.500" ml="2px">*</Text>}
        </Text>
    );
}

// ─── Table column definitions ─────────────────────────────────────────────────

function buildColumns(
    onEdit: (r: CompanyResponse) => void,
    onDelete: (id: number) => void,
): TableColumn<CompanyResponse>[] {
    return [
        {
            key: "index", label: "#", width: "48px",
            render: (_, i) => (
                <Flex w={6} h={6} borderRadius="full" bg="bg.brandSubtle" align="center" justify="center"
                    fontSize="2xs" fontWeight="bold" color="text.secondaryBrand">
                    {String(i + 1).padStart(2, "0")}
                </Flex>
            ),
        },
        {
            key: "companyId", label: "ID", width: "60px",
            render: row => (
                <Box display="inline-block" px={2} py="2px" bg="bg.brandSubtle" borderRadius="full"
                    border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand">{row.companyId}</Text>
                </Box>
            ),
        },
        {
            key: "companyName", label: "Company Name", sortable: true,
            render: row => (
                <Text fontSize="xs" fontWeight="semibold" color="text.primary">{row.companyName}</Text>
            ),
        },
        {
            key: "email", label: "Email", sortable: true,
            render: row => <Text fontSize="xs" color="text.secondary">{row.email}</Text>,
        },
        {
            key: "phone", label: "Phone",
            render: row => <Text fontSize="xs" color="text.secondary">{row.phone}</Text>,
        },
        {
            key: "state", label: "State",
            render: row => <Text fontSize="xs" color="text.secondary">{row.state}</Text>,
        },
        {
            key: "gstNumber", label: "GST",
            render: row => row.gstNumber
                ? <Text fontSize="2xs" fontWeight="semibold" color="text.secondary" letterSpacing="wide">{row.gstNumber}</Text>
                : <Text fontSize="xs" color="text.disabled">—</Text>,
        },
        {
            key: "actions", label: "Actions", align: "right",
            render: row => (
                <Flex gap={1.5} justify="flex-end">
                    <button onClick={() => onEdit(row)}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 999, border: "1px solid var(--chakra-colors-border-emphasis)", background: "transparent", color: "var(--chakra-colors-text-secondary)", fontSize: 10, fontWeight: 600, cursor: "pointer" }}>
                        <Pencil size={10} /> Edit
                    </button>
                    <button onClick={() => onDelete(row.id)}
                        style={{ display: "flex", alignItems: "center", padding: "3px 8px", borderRadius: 999, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 10, cursor: "pointer" }}>
                        <Trash2 size={10} />
                    </button>
                </Flex>
            ),
        },
    ];
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CompanyMaster() {
    const [formData, setFormData] = useState<CompanyForm>(EMPTY);
    const [editId,   setEditId]   = useState<number | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoMode, setLogoMode] = useState<"upload" | "url">("upload");

    const { data: apiData, isLoading } = useGetAllCompanies();
    const records = apiData?.data ?? [];

    const createMutation     = useCreateCompany();
    const updateMutation     = useUpdateCompany();
    const deleteMutation     = useDeleteCompany();
    const uploadLogoMutation = useUploadCompanyLogo();

    const set = (field: string | number, value: any) =>
        setFormData(prev => ({ ...prev, [field]: value }));

    const reset = () => { setFormData(EMPTY); setEditId(null); setLogoFile(null); };

    const { register, focusNext } = useEnterNavigation(
        [...FIELD_ORDER],
        () => handleSave(),
    );

    const buildPayload = (f: CompanyForm) => ({
        companyId:      f.COMPANYID,
        companyName:    f.COMPANYNAME,
        costId:         f.COSTID,
        email:          f.EMAIL,
        phone:          f.PHONE,
        website:        f.WEBSITE,
        whatsappNumber: f.WHATSAPP,
        facebookUrl:    f.FACEBOOK,
        instagramUrl:   f.INSTAGRAM,
        youtubeUrl:     f.YOUTUBE,
        twitterXUrl:    f.TWITTER,
        androidAppLink: f.ANDROID_APP,
        iosAppLink:     f.IOS_APP,
        addressLine1:   f.ADDRESS1,
        addressLine2:   f.ADDRESS2,
        addressLine3:   f.ADDRESS3,
        addressLine4:   f.ADDRESS4,
        state:          f.STATE,
        pincode:        f.PINCODE,
        gstNumber:      f.GSTNUMBER,
        panNumber:      f.PANNUMBER,
    });

    const handleSave = () => {
        if (!formData.COMPANYNAME.trim()) return;
        const payload = buildPayload(formData);

        if (editId !== null) {
            updateMutation.mutate(
                { id: editId, payload },
                { onSuccess: () => reset() },
            );
        } else {
            createMutation.mutate(payload, {
                onSuccess: res => {
                    if (logoFile && res.data?.id) {
                        uploadLogoMutation.mutate({ id: res.data.id, file: logoFile });
                    }
                    reset();
                },
            });
        }
    };

    const handleEdit   = (r: CompanyResponse) => { setFormData(toForm(r)); setEditId(r.id); };
    const handleDelete = (id: number) => deleteMutation.mutate(id);

    const columns = buildColumns(handleEdit, handleDelete);

    const isSaving = createMutation.isPending || updateMutation.isPending;

    const inp = (field: keyof CompanyForm, opts?: {
        isCapitalized?: boolean;
        type?: "text" | "number" | "image";
        inputModeType?: any;
        max?: number;
        maxSize?: number;
        maxWidth?: string;
        placeholder?: string;
    }) => ({
        field,
        value: formData[field],
        onChange: set,
        size: "sm" as const,
        inputRef: register(field),
        onEnter: () => focusNext(field),
        ...opts,
    });

    return (
        <Box bg="bg.surface" minH="100vh" p={5}>

            {/* ── Page Header ─────────────────────────────────────────── */}
            <Flex align="center" justify="space-between" mb={6}>
                <Flex align="center" gap={3}>
                    <Flex w={10} h={10} bg="bg.brand" borderRadius="md" align="center" justify="center" color="white" flexShrink={0}>
                        <Building2 size={18} />
                    </Flex>
                    <Box>
                        <Text fontSize="md" fontWeight="bold" color="text.primary" lineHeight="1.2">Company Master</Text>
                        <Text fontSize="2xs" color="text.muted">Manage your company information</Text>
                    </Box>
                </Flex>
                <Box px={3} py={1} bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand">{records.length} Companies</Text>
                </Box>
            </Flex>

            {/* ── Form Card ───────────────────────────────────────────── */}
            <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg" overflow="hidden" boxShadow="sm" mb={4}>
                {/* Strip header */}
                <Flex align="center" gap={2} px={4} py="10px" bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                    <Box color="text.brand" display="flex"><Building2 size={13} /></Box>
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                        {editId !== null ? "Edit Company" : "New Company"}
                    </Text>
                </Flex>

                <Box p={4} display="grid" gridTemplateColumns={{base:"1fr",lg:"1fr 1fr"}} gap={4}>

                    {/* ── Company Details ──────────────────────────────── */}
                    <Section icon={<Building2 size={13} />} title="Company Details">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                            <Box>
                                <FL required={!editId}>Company ID</FL>
                                {editId !== null ? (
                                    <Box display="inline-flex" alignItems="center" gap={2} px={3} py="6px"
                                        bg="bg.brandSubtle" borderRadius="md" border="1px solid" borderColor="border.focus">
                                        <Text fontSize="xs" fontWeight="bold" color="text.brand" letterSpacing="wide">
                                            {formData.COMPANYID}
                                        </Text>
                                        <Text fontSize="2xs" color="text.muted">(read-only)</Text>
                                    </Box>
                                ) : (
                                    <CapitalizedInput {...inp("COMPANYID", { max: 3, maxWidth: "100px", placeholder: "001", isCapitalized: true })} />
                                )}
                            </Box>
                            <Box>
                                <FL required>Company Name</FL>
                                <CapitalizedInput {...inp("COMPANYNAME", { isCapitalized: true, max: 100, placeholder: "Enter company name" })} />
                            </Box>
                            <Box>
                                <FL>Cost ID</FL>
                                <CapitalizedInput {...inp("COSTID", { maxWidth: "100px", placeholder: "C01", isCapitalized: true })} />
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Contact Information ──────────────────────────── */}
                    <Section icon={<Mail size={13} />} title="Contact Information">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                            <Box>
                                <FL required>Email</FL>
                                <CapitalizedInput {...inp("EMAIL", { inputModeType: "email", placeholder: "info@company.com", isCapitalized: false })} />
                            </Box>
                            <Box>
                                <FL required>Phone</FL>
                                <CapitalizedInput {...inp("PHONE", { type: "number", max: 9999999999, placeholder: "Enter phone number" })} />
                            </Box>
                            <Box gridColumn={{ md: "span 2" }}>
                                <FL>Website</FL>
                                <CapitalizedInput {...inp("WEBSITE", { placeholder: "www.company.com", isCapitalized: false })} />
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Social Media Links ────────────────────────────── */}
                    <Section icon={<Share2 size={13} />} title="Social Media Links">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                            <Box>
                                <FL>WhatsApp Number</FL>
                                <CapitalizedInput {...inp("WHATSAPP", { type: "number", placeholder: "+91 9876543210" })} />
                            </Box>
                            <Box>
                                <FL>Facebook</FL>
                                <CapitalizedInput {...inp("FACEBOOK", { isCapitalized: false, placeholder: "https://facebook.com/yourpage" })} />
                            </Box>
                            <Box>
                                <FL>Instagram</FL>
                                <CapitalizedInput {...inp("INSTAGRAM", { isCapitalized: false, placeholder: "https://instagram.com/yourpage" })} />
                            </Box>
                            <Box>
                                <FL>YouTube</FL>
                                <CapitalizedInput {...inp("YOUTUBE", { isCapitalized: false, placeholder: "https://youtube.com/@yourchannel" })} />
                            </Box>
                            <Box>
                                <FL>Twitter / X</FL>
                                <CapitalizedInput {...inp("TWITTER", { isCapitalized: false, placeholder: "https://x.com/yourhandle" })} />
                            </Box>
                            <Box>
                                <FL>Android App Link</FL>
                                <CapitalizedInput {...inp("ANDROID_APP", { isCapitalized: false, placeholder: "https://play.google.com/store/apps/..." })} />
                            </Box>
                            <Box>
                                <FL>iOS App Link</FL>
                                <CapitalizedInput {...inp("IOS_APP", { isCapitalized: false, placeholder: "https://apps.apple.com/app/..." })} />
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Address ──────────────────────────────────────── */}
                    <Section icon={<MapPin size={13} />} title="Address">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                            <Box gridColumn={{ md: "span 2" }}>
                                <FL required>Address Line 1</FL>
                                <CapitalizedInput {...inp("ADDRESS1", { isCapitalized: true, placeholder: "Street address" })} />
                            </Box>
                            <Box gridColumn={{ md: "span 2" }}>
                                <FL>Address Line 2</FL>
                                <CapitalizedInput {...inp("ADDRESS2", { isCapitalized: true, placeholder: "Apartment, suite, unit…" })} />
                            </Box>
                            <Box gridColumn={{ md: "span 2" }}>
                                <FL>Address Line 3</FL>
                                <CapitalizedInput {...inp("ADDRESS3", { isCapitalized: true, placeholder: "Area / locality" })} />
                            </Box>
                            <Box gridColumn={{ md: "span 2" }}>
                                <FL>Address Line 4</FL>
                                <CapitalizedInput {...inp("ADDRESS4", { isCapitalized: true, placeholder: "Landmark" })} />
                            </Box>
                            <Box>
                                <FL required>State</FL>
                                <CapitalizedInput {...inp("STATE", { isCapitalized: true, placeholder: "Enter state" })} />
                            </Box>
                            <Box>
                                <FL required>Pincode</FL>
                                <CapitalizedInput {...inp("PINCODE", { type: "number", inputModeType: "pincode", maxWidth: "150px", placeholder: "Enter pincode" })} />
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Branding ─────────────────────────────────────── */}
                    <Section icon={<Image size={13} />} title="Branding">
                        <Box maxW="420px">
                            <FL>Company Logo</FL>

                            {/* Mode toggle */}
                            <Flex gap={1} mb={3} bg="bg.subtle" borderRadius="lg" p={1} display="inline-flex">
                                {(["upload", "url"] as const).map(mode => (
                                    <button key={mode} onClick={() => setLogoMode(mode)}
                                        style={{
                                            padding: "4px 14px", borderRadius: 8, border: "none", cursor: "pointer",
                                            fontSize: 11, fontWeight: 700, transition: "all 0.15s",
                                            background: logoMode === mode ? "#7c3aed" : "transparent",
                                            color: logoMode === mode ? "#fff" : "var(--chakra-colors-text-muted)",
                                        }}>
                                        {mode === "upload" ? "Upload File" : "External URL"}
                                    </button>
                                ))}
                            </Flex>

                            {logoMode === "upload" ? (
                                <FileUploader
                                    mode="single"
                                    acceptTypes="image"
                                    maxSize={2}
                                    showPreview
                                    showDropzone={false}
                                    compact
                                    buttonText="Browse Logo"
                                    onFilesChange={files => {
                                        if (files.length > 0) {
                                            setLogoFile(files[0]);
                                            set("LOGO", URL.createObjectURL(files[0]));
                                        }
                                    }}
                                    onError={_ => { setLogoFile(null); set("LOGO", ""); }}
                                />
                            ) : (
                                <CapitalizedInput {...inp("LOGO", { isCapitalized: false, placeholder: "https://cdn.example.com/logo.png" })} />
                            )}

                            {/* Logo preview */}
                            {formData.LOGO && (
                                <Box mt={3} display="inline-flex" alignItems="center" gap={3}
                                    bg="bg.subtle" borderRadius="lg" p={2} border="1px solid" borderColor="border.card">
                                    <img src={formData.LOGO} alt="Logo preview"
                                        style={{ height: 48, maxWidth: 120, objectFit: "contain", borderRadius: 6 }} />
                                    <Box>
                                        <Text fontSize="2xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider">Preview</Text>
                                        <button onClick={() => { setLogoFile(null); set("LOGO", ""); }}
                                            style={{ fontSize: 10, color: "#dc2626", background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 2 }}>
                                            Remove
                                        </button>
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    </Section>

                    {/* ── Tax & Registration ───────────────────────────── */}
                    <Section icon={<FileText size={13} />} title="Tax & Registration">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3}>
                            <Box>
                                <FL>GST Number</FL>
                                <CapitalizedInput {...inp("GSTNUMBER", { inputModeType: "gst", isCapitalized: true, placeholder: "Enter GST number" })} />
                            </Box>
                            <Box>
                                <FL>PAN Number</FL>
                                <CapitalizedInput {...inp("PANNUMBER", { inputModeType: "pan", isCapitalized: true, placeholder: "Enter PAN number" })} />
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Action buttons ───────────────────────────────── */}
                    <Flex gap={2} justify="flex-end" flexWrap="wrap">
                        {editId !== null && (
                            <Button size="xs" borderRadius="full" variant="outline" onClick={reset}
                                fontSize="2xs" color="text.secondary" borderColor="border.emphasis">
                                Cancel
                            </Button>
                        )}
                        <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                            bg="transparent" color="text.secondary" borderWidth="1px" borderColor="border.emphasis"
                            gap={1.5} onClick={reset} _hover={{ bg: "bg.subtle" }}>
                            <RotateCcw size={11} /> Reset
                        </Button>
                        <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                            bg="bg.brand" color="white" gap={1.5} onClick={handleSave}
                            loading={isSaving}
                            _hover={{ bg: "bg.darkBrand" }}>
                            <Plus size={11} />
                            {editId !== null ? "Update Company" : "Save Company"}
                        </Button>
                    </Flex>
                </Box>
            </Box>

            {/* ── Records Table ────────────────────────────────────────── */}
            <DataTable<CompanyResponse>
                title="Saved Companies"
                columns={columns}
                data={records}
                rowKey={r => r.id}
                searchable
                searchPlaceholder="Search companies…"
                searchKeys={["companyId", "companyName", "email", "state"]}
                emptyText={isLoading ? "Loading…" : "No companies yet. Add one above."}
                pageSize={10}
                compact
            />
        </Box>
    );
}
