"use client";

import { useMemo, useState } from "react";
import { Box, Flex, Text, Button, Input, Badge } from "@chakra-ui/react";
import { Save, CheckCircle2 } from "lucide-react";

import { useGetAllItems, useGetAllSubItems, useCreateTag } from "../hook";
import {
    MetalType,
    RateMode,
    WastageMode,
    McMode,
    PURITY_PRESETS,
    ItemTagPricingResult,
    TagPricingRequest,
} from "../type/Catalog";

const selectStyle: React.CSSProperties = {
    height: 36,
    borderRadius: 6,
    border: "1px solid var(--chakra-colors-border-default)",
    padding: "0 8px",
    minWidth: 150,
};

function formatINR(amount: number) {
    if (Number.isNaN(amount)) return "₹0";
    return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export default function TagPricingPage() {
    const { data: itemsData } = useGetAllItems();
    const items = itemsData?.data ?? [];

    const [itemId, setItemId] = useState<number | "">("");
    const { data: subItemsData } = useGetAllSubItems(itemId === "" ? undefined : itemId);
    const subItems = subItemsData?.data ?? [];

    const [subItemId, setSubItemId] = useState<number | "">("");
    const [weight, setWeight] = useState("");

    const [rateMode, setRateMode] = useState<RateMode>("METAL");
    const [metalType, setMetalType] = useState<MetalType>("GOLD");
    const [purity, setPurity] = useState<number>(PURITY_PRESETS[0].value);
    const [fixedRate, setFixedRate] = useState("");

    const [wastageMode, setWastageMode] = useState<WastageMode>("PERCENT");
    const [wastageValue, setWastageValue] = useState("");

    const [mcMode, setMcMode] = useState<McMode>("PERCENT");
    const [mcValue, setMcValue] = useState("");

    const [error, setError] = useState("");
    const [result, setResult] = useState<ItemTagPricingResult | null>(null);

    const { mutate: createTag, isPending } = useCreateTag();

    // Client-side preview so the admin sees the amount update live, before saving.
    // Mirrors TagPriceCalculator on the backend exactly.
    const preview = useMemo(() => {
        const w = Number(weight) || 0;
        const wastageVal = Number(wastageValue) || 0;
        const mcVal = Number(mcValue) || 0;
        const rate = rateMode === "FIXED" ? Number(fixedRate) || 0 : null; // METAL mode rate is unknown client-side

        if (rateMode === "FIXED") {
            const wastageWeight = wastageMode === "GRAM" ? wastageVal : (w * wastageVal) / 100;
            const metalValue = (w + wastageWeight) * (rate ?? 0);
            const mcAmount = mcMode === "AMOUNT" ? mcVal : (metalValue * mcVal) / 100;
            return metalValue + mcAmount;
        }
        return null; // METAL mode: server looks up the live rate, can't preview without it
    }, [weight, wastageMode, wastageValue, mcMode, mcValue, rateMode, fixedRate]);

    const resetResult = () => setResult(null);

    const handleSubmit = () => {
        setError("");
        setResult(null);

        if (itemId === "" || subItemId === "") {
            setError("Choose both item and subitem");
            return;
        }
        if (!weight || Number(weight) <= 0) {
            setError("Enter a valid weight");
            return;
        }
        if (rateMode === "FIXED" && (!fixedRate || Number(fixedRate) <= 0)) {
            setError("Enter the fixed rate per gram");
            return;
        }

        const payload: TagPricingRequest = {
            itemId: Number(itemId),
            subItemId: Number(subItemId),
            weight: Number(weight),
            rateMode,
            wastageMode,
            wastageValue: Number(wastageValue) || 0,
            mcMode,
            mcValue: Number(mcValue) || 0,
        };
        if (rateMode === "FIXED") {
            payload.fixedRate = Number(fixedRate);
        } else {
            payload.metalType = metalType;
            payload.purity = purity;
        }

        createTag(payload, {
            onSuccess: (res) => setResult(res.data),
            onError: (e) => setError(e.message),
        });
    };

    return (
        <Box p={6}>
            <Text fontSize="xl" fontWeight={700} mb={1}>Create Tag / Rate Entry</Text>
            <Text fontSize="sm" color="text.muted" mb={5}>
                Pick an existing item and subitem, set the metal/weight/wastage/making-charge, and the final
                showcase price is computed automatically — no stored-procedure rate involved.
            </Text>

            <Box bg="bg.card" border="1px solid" borderColor="border.default" borderRadius="lg" p={5} maxW="820px">
                {/* Item / SubItem */}
                <Flex gap={3} flexWrap="wrap" mb={4}>
                    <Box>
                        <Text fontSize="sm" mb={1}>Item</Text>
                        <select
                            value={itemId}
                            onChange={(e) => { setItemId(e.target.value ? Number(e.target.value) : ""); setSubItemId(""); resetResult(); }}
                            style={selectStyle}
                        >
                            <option value="">Choose item…</option>
                            {items.map((it) => (
                                <option key={it.itemId} value={it.itemId}>{it.itemName}</option>
                            ))}
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>SubItem</Text>
                        <select
                            value={subItemId}
                            onChange={(e) => { setSubItemId(e.target.value ? Number(e.target.value) : ""); resetResult(); }}
                            style={selectStyle}
                            disabled={itemId === ""}
                        >
                            <option value="">Choose subitem…</option>
                            {subItems.map((s) => (
                                <option key={s.subItemId} value={s.subItemId}>{s.subItemName}</option>
                            ))}
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Weight (grams)</Text>
                        <Input
                            type="number"
                            value={weight}
                            onChange={(e) => { setWeight(e.target.value); resetResult(); }}
                            placeholder="e.g. 8.5"
                            w="140px"
                        />
                    </Box>
                </Flex>

                {/* Rate mode */}
                <Box mb={4} p={3} borderRadius="md" bg="bg.subtle">
                    <Text fontSize="sm" fontWeight={600} mb={2}>Rate</Text>
                    <Flex gap={3} flexWrap="wrap" align="flex-end">
                        <Box>
                            <Text fontSize="xs" mb={1}>Mode</Text>
                            <select
                                value={rateMode}
                                onChange={(e) => { setRateMode(e.target.value as RateMode); resetResult(); }}
                                style={selectStyle}
                            >
                                <option value="METAL">Metal Rate (live)</option>
                                <option value="FIXED">Fixed Rate</option>
                            </select>
                        </Box>

                        {rateMode === "FIXED" ? (
                            <Box>
                                <Text fontSize="xs" mb={1}>Rate per gram (₹)</Text>
                                <Input
                                    type="number"
                                    value={fixedRate}
                                    onChange={(e) => { setFixedRate(e.target.value); resetResult(); }}
                                    placeholder="e.g. 7250"
                                    w="140px"
                                />
                            </Box>
                        ) : (
                            <>
                                <Box>
                                    <Text fontSize="xs" mb={1}>Metal</Text>
                                    <select
                                        value={metalType}
                                        onChange={(e) => { setMetalType(e.target.value as MetalType); resetResult(); }}
                                        style={selectStyle}
                                    >
                                        <option value="GOLD">Gold</option>
                                        <option value="SILVER">Silver</option>
                                    </select>
                                </Box>
                                <Box>
                                    <Text fontSize="xs" mb={1}>Purity</Text>
                                    <select
                                        value={purity}
                                        onChange={(e) => { setPurity(Number(e.target.value)); resetResult(); }}
                                        style={selectStyle}
                                    >
                                        {PURITY_PRESETS.map((p) => (
                                            <option key={p.value} value={p.value}>{p.label}</option>
                                        ))}
                                    </select>
                                </Box>
                                <Text fontSize="xs" color="text.muted" maxW="220px">
                                    Uses whatever's saved on the Metal Rate screen for this metal + purity.
                                </Text>
                            </>
                        )}
                    </Flex>
                </Box>

                {/* Wastage */}
                <Box mb={4} p={3} borderRadius="md" bg="bg.subtle">
                    <Text fontSize="sm" fontWeight={600} mb={2}>Wastage</Text>
                    <Flex gap={3} flexWrap="wrap" align="flex-end">
                        <Box>
                            <Text fontSize="xs" mb={1}>Mode</Text>
                            <select
                                value={wastageMode}
                                onChange={(e) => { setWastageMode(e.target.value as WastageMode); resetResult(); }}
                                style={selectStyle}
                            >
                                <option value="PERCENT">Percentage (%)</option>
                                <option value="GRAM">Grams</option>
                            </select>
                        </Box>
                        <Box>
                            <Text fontSize="xs" mb={1}>{wastageMode === "GRAM" ? "Grams" : "Percent"}</Text>
                            <Input
                                type="number"
                                value={wastageValue}
                                onChange={(e) => { setWastageValue(e.target.value); resetResult(); }}
                                placeholder={wastageMode === "GRAM" ? "e.g. 0.5" : "e.g. 8"}
                                w="140px"
                            />
                        </Box>
                    </Flex>
                </Box>

                {/* Making Charge */}
                <Box mb={5} p={3} borderRadius="md" bg="bg.subtle">
                    <Text fontSize="sm" fontWeight={600} mb={2}>Making Charge (MC)</Text>
                    <Flex gap={3} flexWrap="wrap" align="flex-end">
                        <Box>
                            <Text fontSize="xs" mb={1}>Mode</Text>
                            <select
                                value={mcMode}
                                onChange={(e) => { setMcMode(e.target.value as McMode); resetResult(); }}
                                style={selectStyle}
                            >
                                <option value="PERCENT">Percentage (%)</option>
                                <option value="AMOUNT">Flat amount (₹)</option>
                            </select>
                        </Box>
                        <Box>
                            <Text fontSize="xs" mb={1}>{mcMode === "AMOUNT" ? "Amount (₹)" : "Percent"}</Text>
                            <Input
                                type="number"
                                value={mcValue}
                                onChange={(e) => { setMcValue(e.target.value); resetResult(); }}
                                placeholder={mcMode === "AMOUNT" ? "e.g. 1500" : "e.g. 12"}
                                w="140px"
                            />
                        </Box>
                    </Flex>
                </Box>

                {preview != null && (
                    <Text fontSize="sm" color="text.muted" mb={3}>
                        Live preview (fixed rate): <b>{formatINR(preview)}</b>
                    </Text>
                )}

                <Button colorPalette="purple" onClick={handleSubmit} loading={isPending} gap={2}>
                    <Save size={14} />
                    Create Tag
                </Button>

                {error && <Text color="state.error" fontSize="sm" mt={3}>{error}</Text>}

                {result && (
                    <Flex mt={4} p={4} borderRadius="md" bg="bg.brandSubtle" align="center" gap={3}>
                        <CheckCircle2 color="var(--chakra-colors-state-success)" size={20} />
                        <Box>
                            <Text fontWeight={700}>
                                Tag #{result.tagNo} created — Final Amount {formatINR(result.finalAmount)}
                            </Text>
                            <Text fontSize="xs" color="text.muted">
                                {result.itemName} · {result.subItemName} · SKU {result.sku}
                            </Text>
                        </Box>
                        <Badge ml="auto" colorPalette="green">Saved</Badge>
                    </Flex>
                )}
            </Box>
        </Box>
    );
}
