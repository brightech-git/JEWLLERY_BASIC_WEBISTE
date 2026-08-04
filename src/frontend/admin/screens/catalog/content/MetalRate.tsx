"use client";

import { useState } from "react";
import { Box, Flex, Text, Button, Input } from "@chakra-ui/react";
import { Save } from "lucide-react";

import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useGetAllRates, useSaveRate } from "../hook";
import { RateMastRow, PURITY_PRESETS } from "../type/Catalog";

export default function MetalRatePage() {
    const { data, isLoading, refetch } = useGetAllRates();
    const { mutate: saveRate, isPending } = useSaveRate();

    const [metalId, setMetalId] = useState("G");
    const [purity, setPurity] = useState<number>(PURITY_PRESETS[0].value);
    const [rate, setRate] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const rows = data?.data ?? [];

    const handleSave = () => {
        setError("");
        setSuccess("");
        const rateNum = Number(rate);
        if (!rate || Number.isNaN(rateNum) || rateNum <= 0) {
            setError("Enter a valid rate per gram");
            return;
        }
        saveRate(
            { metalId, purity, rate: rateNum },
            {
                onSuccess: () => {
                    setSuccess(`Saved: ${metalId === "S" ? "Silver" : "Gold"} @ ${purity} → ₹${rateNum}/g`);
                    setRate("");
                    refetch();
                },
                onError: (e) => setError(e.message),
            }
        );
    };

    const purityLabel = (p: number) => PURITY_PRESETS.find((x) => Math.abs(x.value - p) < 0.001)?.label ?? p;

    const columns: TableColumn<RateMastRow>[] = [
        { key: "metalId", label: "Metal", render: (row) => (row.metalId === "S" ? "Silver" : "Gold") },
        { key: "purity", label: "Purity", render: (row) => purityLabel(row.purity) },
        { key: "rate", label: "Rate / gram", render: (row) => `₹${row.rate}` },
    ];

    return (
        <Box p={6}>
            <Text fontSize="xl" fontWeight={700} mb={4}>Metal Rate</Text>

            <Box bg="bg.card" border="1px solid" borderColor="border.default" borderRadius="lg" p={5} mb={6}>
                <Text fontWeight={600} mb={3}>Update today's rate</Text>
                <Flex gap={3} flexWrap="wrap" align="flex-end">
                    <Box>
                        <Text fontSize="sm" mb={1}>Metal</Text>
                        <select
                            value={metalId}
                            onChange={(e) => setMetalId(e.target.value)}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px" }}
                        >
                            <option value="G">Gold</option>
                            <option value="S">Silver</option>
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Purity</Text>
                        <select
                            value={purity}
                            onChange={(e) => setPurity(Number(e.target.value))}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px" }}
                        >
                            {PURITY_PRESETS.map((p) => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Rate per gram (₹)</Text>
                        <Input
                            type="number"
                            value={rate}
                            onChange={(e) => setRate(e.target.value)}
                            placeholder="e.g. 7250"
                            w="160px"
                        />
                    </Box>
                    <Button colorPalette="purple" onClick={handleSave} loading={isPending} gap={2}>
                        <Save size={14} />
                        Save rate
                    </Button>
                </Flex>
                {error && <Text color="state.error" fontSize="sm" mt={2}>{error}</Text>}
                {success && <Text color="state.success" fontSize="sm" mt={2}>{success}</Text>}
            </Box>

            <DataTable
                columns={columns}
                data={rows}
                loading={isLoading}
                rowKey={(row, i) => row.sno ?? i}
                title="Current Rates"
                emptyText="No rates configured yet — save one above."
            />
        </Box>
    );
}
