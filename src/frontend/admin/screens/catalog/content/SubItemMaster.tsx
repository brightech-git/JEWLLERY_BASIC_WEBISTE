"use client";

import { useState } from "react";
import { Box, Flex, Text, Button, Input } from "@chakra-ui/react";
import { Plus } from "lucide-react";

import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useGetAllItems, useGetAllSubItems, useCreateSubItem, useUpdateSubItem } from "../hook";
import { SubItemMasterRow } from "../type/Catalog";

const EMPTY: Partial<SubItemMasterRow> = { subItemName: "", shortName: "", active: "Y" };

export default function SubItemMasterPage() {
    const { data: itemsData } = useGetAllItems();
    const items = itemsData?.data ?? [];

    const { data, isLoading, refetch } = useGetAllSubItems();
    const { mutate: createSubItem, isPending: creating } = useCreateSubItem();
    const { mutate: updateSubItem, isPending: updating } = useUpdateSubItem();

    const [form, setForm] = useState<Partial<SubItemMasterRow>>(EMPTY);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [error, setError] = useState("");

    const rows = data?.data ?? [];

    const resetForm = () => {
        setForm(EMPTY);
        setEditingId(null);
    };

    const handleEdit = (row: SubItemMasterRow) => {
        setEditingId(row.subItemId);
        setForm({ itemId: row.itemId, subItemName: row.subItemName, shortName: row.shortName ?? "", active: row.active ?? "Y" });
    };

    const handleSubmit = () => {
        setError("");
        if (!form.itemId) {
            setError("Choose the parent item first");
            return;
        }
        if (!form.subItemName?.trim()) {
            setError("Subitem name is required");
            return;
        }

        if (editingId != null) {
            updateSubItem(
                { subItemId: editingId, payload: form },
                { onSuccess: () => { resetForm(); refetch(); }, onError: (e) => setError(e.message) }
            );
        } else {
            createSubItem(
                form,
                { onSuccess: () => { resetForm(); refetch(); }, onError: (e) => setError(e.message) }
            );
        }
    };

    const itemNameFor = (itemId: number) =>
        items.find((i) => i.itemId === itemId)?.itemName ?? itemId;

    const columns: TableColumn<SubItemMasterRow>[] = [
        { key: "subItemId", label: "ID", width: "70px" },
        { key: "subItemName", label: "SubItem Name" },
        { key: "itemId", label: "Item", render: (row) => itemNameFor(row.itemId) },
        { key: "shortName", label: "Short Name" },
        { key: "active", label: "Active", render: (row) => (row.active === "N" ? "No" : "Yes") },
        {
            key: "actions", label: "", width: "90px",
            render: (row) => (
                <Button size="xs" variant="outline" onClick={() => handleEdit(row)}>Edit</Button>
            ),
        },
    ];

    return (
        <Box p={6}>
            <Flex justify="space-between" align="center" mb={4}>
                <Text fontSize="xl" fontWeight={700}>SubItem Master</Text>
            </Flex>

            <Box bg="bg.card" border="1px solid" borderColor="border.default" borderRadius="lg" p={5} mb={6}>
                <Text fontWeight={600} mb={3}>{editingId != null ? `Edit subitem #${editingId}` : "New subitem"}</Text>
                <Flex gap={3} flexWrap="wrap" align="flex-end">
                    <Box>
                        <Text fontSize="sm" mb={1}>Item</Text>
                        <select
                            value={form.itemId ?? ""}
                            onChange={(e) => setForm((f) => ({ ...f, itemId: Number(e.target.value) }))}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px", minWidth: 160 }}
                        >
                            <option value="">Choose item…</option>
                            {items.map((it) => (
                                <option key={it.itemId} value={it.itemId}>{it.itemName}</option>
                            ))}
                        </select>
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>SubItem name</Text>
                        <Input
                            value={form.subItemName ?? ""}
                            onChange={(e) => setForm((f) => ({ ...f, subItemName: e.target.value }))}
                            placeholder="e.g. Casting Ring"
                            w="220px"
                        />
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Short name</Text>
                        <Input
                            value={form.shortName ?? ""}
                            onChange={(e) => setForm((f) => ({ ...f, shortName: e.target.value }))}
                            placeholder="e.g. CR"
                            w="160px"
                        />
                    </Box>
                    <Box>
                        <Text fontSize="sm" mb={1}>Active</Text>
                        <select
                            value={form.active ?? "Y"}
                            onChange={(e) => setForm((f) => ({ ...f, active: e.target.value }))}
                            style={{ height: 36, borderRadius: 6, border: "1px solid var(--chakra-colors-border-default)", padding: "0 8px" }}
                        >
                            <option value="Y">Yes</option>
                            <option value="N">No</option>
                        </select>
                    </Box>
                    <Button colorPalette="purple" onClick={handleSubmit} loading={creating || updating} gap={2}>
                        <Plus size={14} />
                        {editingId != null ? "Save changes" : "Create subitem"}
                    </Button>
                    {editingId != null && <Button variant="ghost" onClick={resetForm}>Cancel</Button>}
                </Flex>
                {error && <Text color="state.error" fontSize="sm" mt={2}>{error}</Text>}
            </Box>

            <DataTable
                columns={columns}
                data={rows}
                loading={isLoading}
                rowKey={(row) => row.subItemId}
                searchable
                searchKeys={["subItemName", "shortName"]}
                title="SubItems"
            />
        </Box>
    );
}
